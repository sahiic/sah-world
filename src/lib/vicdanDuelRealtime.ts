import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import {
  DUEL_QUICK_MATCH_WAIT_MS,
  generateDuelSeed,
  generateRoomCode,
  normalizeRoomCode,
} from "@/lib/vicdanDuel";

export type DuelParticipant = {
  playerId: string;
  displayName: string;
  rankLabel: string;
};

export type DuelAnswerBroadcast = {
  playerId: string;
  questionIndex: number;
  correct: boolean;
  points: number;
  totalScore: number;
};

export type DuelFinishBroadcast = {
  playerId: string;
  totalScore: number;
  correctCount: number;
};

export type DuelRoomStartPayload = {
  roomCode: string;
  seed: number;
  startAt: number;
  host: DuelParticipant;
  guest: DuelParticipant;
};

export type DuelRoomCallbacks = {
  onStatusChange?: (status: "connecting" | "waiting" | "matched" | "error", detail?: string) => void;
  onMatchStart: (payload: DuelRoomStartPayload) => void;
  onOpponentAnswer: (payload: DuelAnswerBroadcast) => void;
  onOpponentFinish: (payload: DuelFinishBroadcast) => void;
  onOpponentLeft: () => void;
  onRematchRequested?: (newSeed: number) => void;
};

export type DuelRoomHandle = {
  roomCode: string;
  sendAnswer: (payload: Omit<DuelAnswerBroadcast, "playerId">) => Promise<void>;
  sendFinish: (payload: Omit<DuelFinishBroadcast, "playerId">) => Promise<void>;
  requestRematch: () => Promise<number>;
  disconnect: () => void;
};

const LOBBY_CHANNEL = "vicdan-duel:lobby:v1";

/**
 * Her sekme / oturum için benzersiz geçici oyuncu ID'si üretir.
 * Aynı hesapla açılmış 2 test sekmesinin bile birbirine rakip olabilmesini sağlar.
 */
export function createEphemeralPlayerId(userId?: string | null): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const prefix = userId ? userId.slice(0, 8) : "misafir";
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function safeRemoveChannel(channel: RealtimeChannel | null) {
  if (!channel) return;
  try {
    void supabase.removeChannel(channel);
  } catch {
    // Cleanup hatalarını sessizce yut
  }
}

/**
 * Özel veya eşleşmiş bir 1v1 düello odasına bağlanır (Host veya Guest).
 */
export function connectDuelRoom(options: {
  roomCode: string;
  role: "host" | "guest";
  me: DuelParticipant;
  initialSeed?: number;
  knownOpponent?: DuelParticipant;
  callbacks: DuelRoomCallbacks;
}): DuelRoomHandle {
  const code = normalizeRoomCode(options.roomCode);
  const { role, me, callbacks } = options;
  const seed = options.initialSeed ?? generateDuelSeed();

  let disposed = false;
  let matchStarted = false;
  let opponentId: string | null = options.knownOpponent?.playerId ?? null;

  callbacks.onStatusChange?.("connecting");

  const channel = supabase.channel(`vicdan-duel:room:${code}`, {
    config: {
      broadcast: { self: false },
      presence: { key: me.playerId },
    },
  });

  const emitStartAsHost = (guest: DuelParticipant) => {
    if (disposed || matchStarted || role !== "host") return;
    matchStarted = true;
    opponentId = guest.playerId;
    const payload: DuelRoomStartPayload = {
      roomCode: code,
      seed,
      startAt: Date.now() + 2400,
      host: me,
      guest,
    };
    void channel.send({ type: "broadcast", event: "match_start", payload });
    callbacks.onStatusChange?.("matched");
    callbacks.onMatchStart(payload);
  };

  channel
    .on("broadcast", { event: "guest_joined" }, ({ payload }) => {
      if (disposed || role !== "host") return;
      const guest = payload as DuelParticipant | undefined;
      if (!guest?.playerId || guest.playerId === me.playerId) return;
      emitStartAsHost(guest);
    })
    .on("broadcast", { event: "match_start" }, ({ payload }) => {
      if (disposed || matchStarted) return;
      const startPayload = payload as DuelRoomStartPayload | undefined;
      if (!startPayload?.seed) return;
      matchStarted = true;
      opponentId =
        startPayload.host.playerId === me.playerId
          ? startPayload.guest.playerId
          : startPayload.host.playerId;
      callbacks.onStatusChange?.("matched");
      callbacks.onMatchStart(startPayload);
    })
    .on("broadcast", { event: "player_answer" }, ({ payload }) => {
      if (disposed) return;
      const ans = payload as DuelAnswerBroadcast | undefined;
      if (!ans || ans.playerId === me.playerId) return;
      callbacks.onOpponentAnswer(ans);
    })
    .on("broadcast", { event: "player_finish" }, ({ payload }) => {
      if (disposed) return;
      const fin = payload as DuelFinishBroadcast | undefined;
      if (!fin || fin.playerId === me.playerId) return;
      callbacks.onOpponentFinish(fin);
    })
    .on("broadcast", { event: "rematch_request" }, ({ payload }) => {
      if (disposed) return;
      const data = payload as { playerId?: string; newSeed?: number } | undefined;
      if (!data || data.playerId === me.playerId || !data.newSeed) return;
      callbacks.onRematchRequested?.(data.newSeed);
    })
    .on("presence", { event: "sync" }, () => {
      if (disposed) return;
      const state = channel.presenceState<DuelParticipant & { role?: string }>();
      const others = Object.values(state)
        .flat()
        .filter((p) => p.playerId && p.playerId !== me.playerId);

      if (role === "host" && !matchStarted && others.length > 0) {
        const guest = others[0];
        emitStartAsHost({
          playerId: guest.playerId,
          displayName: guest.displayName || "Rakip",
          rankLabel: guest.rankLabel || "Tohum",
        });
      }
    })
    .on("presence", { event: "leave" }, ({ leftPresences }) => {
      if (disposed || !matchStarted) return;
      const leftList = leftPresences as unknown as Array<{ playerId?: string }>;
      if (opponentId && leftList.some((p) => p.playerId === opponentId)) {
        callbacks.onOpponentLeft();
      }
    })
    .subscribe((status) => {
      if (disposed) return;
      if (status === "SUBSCRIBED") {
        void channel.track({ ...me, role });
        callbacks.onStatusChange?.("waiting");
        if (role === "guest") {
          void channel.send({ type: "broadcast", event: "guest_joined", payload: me });
          // Host henüz abone olmadıysa 700ms sonra 1 kez daha ping at
          window.setTimeout(() => {
            if (!disposed && !matchStarted) {
              void channel.send({ type: "broadcast", event: "guest_joined", payload: me });
            }
          }, 700);
        } else if (role === "host" && options.knownOpponent) {
          // Hızlı eşleşmeden geldiyse konuğun odaya girmesi için kısa gecikmeyle başlat
          window.setTimeout(() => {
            if (!disposed && !matchStarted && options.knownOpponent) {
              emitStartAsHost(options.knownOpponent);
            }
          }, 650);
        }
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        callbacks.onStatusChange?.("error", "Canlı bağlantı kurulamadı.");
      }
    });

  return {
    roomCode: code,
    sendAnswer: async (payload) => {
      if (disposed) return;
      await channel.send({
        type: "broadcast",
        event: "player_answer",
        payload: { ...payload, playerId: me.playerId },
      });
    },
    sendFinish: async (payload) => {
      if (disposed) return;
      await channel.send({
        type: "broadcast",
        event: "player_finish",
        payload: { ...payload, playerId: me.playerId },
      });
    },
    requestRematch: async () => {
      const newSeed = generateDuelSeed();
      if (!disposed) {
        await channel.send({
          type: "broadcast",
          event: "rematch_request",
          payload: { playerId: me.playerId, newSeed },
        });
      }
      return newSeed;
    },
    disconnect: () => {
      if (disposed) return;
      disposed = true;
      safeRemoveChannel(channel);
    },
  };
}

export type QuickMatchResult = {
  roomCode: string;
  role: "host" | "guest";
  seed: number;
  opponent: DuelParticipant;
};

/**
 * Hızlı Canlı Eşleşme Lobisi (Presence):
 * - 8 saniye içinde başka bir oyuncu lobideyse deterministik olarak eşleştirir.
 * - Kimse gelmezse `onFallbackGhost(seed)` tetiklenir (boş oda beklemesi sıfır).
 */
export function startQuickMatchmaking(options: {
  me: DuelParticipant;
  waitMs?: number;
  onMatched: (match: QuickMatchResult) => void;
  onFallbackGhost: (seed: number) => void;
}): () => void {
  const { me, onMatched, onFallbackGhost } = options;
  const waitMs = options.waitMs ?? DUEL_QUICK_MATCH_WAIT_MS;
  const joinedAt = Date.now();

  let settled = false;
  let fallbackTimer: number | null = null;

  const channel = supabase.channel(LOBBY_CHANNEL, {
    config: {
      broadcast: { self: false },
      presence: { key: me.playerId },
    },
  });

  const cleanup = () => {
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    safeRemoveChannel(channel);
  };

  type LobbyPresence = DuelParticipant & { joinedAt: number };

  channel
    .on("broadcast", { event: "match_found" }, ({ payload }) => {
      if (settled) return;
      const msg = payload as {
        host: DuelParticipant;
        guest: DuelParticipant;
        roomCode: string;
        seed: number;
      };
      if (!msg?.roomCode || msg.guest?.playerId !== me.playerId) return;
      settled = true;
      cleanup();
      onMatched({
        roomCode: msg.roomCode,
        role: "guest",
        seed: msg.seed,
        opponent: msg.host,
      });
    })
    .on("presence", { event: "sync" }, () => {
      if (settled) return;
      const raw = channel.presenceState<LobbyPresence>();
      const players = Object.values(raw)
        .flat()
        .filter((p) => Boolean(p?.playerId))
        .sort((a, b) =>
          a.joinedAt !== b.joinedAt
            ? a.joinedAt - b.joinedAt
            : a.playerId.localeCompare(b.playerId),
        );

      if (players.length < 2) return;
      // Deterministik seçim: En erken gelen oyuncu Host olur ve 2. oyuncuyu eşler
      const host = players[0];
      const guest = players.find((p) => p.playerId !== host.playerId);
      if (!guest || host.playerId !== me.playerId) return;

      settled = true;
      const roomCode = generateRoomCode();
      const seed = generateDuelSeed();
      void channel.send({
        type: "broadcast",
        event: "match_found",
        payload: {
          roomCode,
          seed,
          host: me,
          guest: {
            playerId: guest.playerId,
            displayName: guest.displayName || "Rakip",
            rankLabel: guest.rankLabel || "Tohum",
          },
        },
      });

      // Broadcast paketinin ulaşması için kısa gecikmeyle lobiden ayrıl
      window.setTimeout(() => {
        cleanup();
        onMatched({
          roomCode,
          role: "host",
          seed,
          opponent: {
            playerId: guest.playerId,
            displayName: guest.displayName || "Rakip",
            rankLabel: guest.rankLabel || "Tohum",
          },
        });
      }, 150);
    })
    .subscribe((status) => {
      if (settled) return;
      if (status === "SUBSCRIBED") {
        void channel.track({ ...me, joinedAt });
        fallbackTimer = window.setTimeout(() => {
          if (settled) return;
          settled = true;
          cleanup();
          onFallbackGhost(generateDuelSeed());
        }, waitMs);
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        settled = true;
        cleanup();
        onFallbackGhost(generateDuelSeed());
      }
    });

  return () => {
    if (settled) return;
    settled = true;
    cleanup();
  };
}
