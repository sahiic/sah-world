"use client";

import CommunityEmpty from "./CommunityEmpty";
import { CreateGroupForm, JoinGroupForm } from "./CommunityGroupForms";
import Roster from "./CommunityRoster";
import GroupChat from "./CommunityGroupChat";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ownedRealtimeChannel } from "@/lib/ownedRealtimeChannel";
import { useAuthStore } from "@/store/useAuthStore";
import {
  buildWhatsAppInviteUrl,
  computeCircleProgress,
  extractQuietLibrarySeats,
  formatFocusMinutesElapsed,
  formatNudgeMessage,
  friendlyCommunityError,
  normalizeGroupCode,
  QUIET_LIBRARY_SESSION_KEY,
  type CommunityTemplate,
  type QuietLibrarySeat,
} from "@/lib/communityHub";
import { useFocusStore } from "@/stores/focusStore";
import { ATLAS_TERRITORIES, getAtlasSummary, loadAtlasProgress } from "@/lib/vicdanAtlasData";
import { fetchGroupAtlasProgress, type GroupAtlasProgress } from "@/lib/vicdanSync";
import type { ChatMessageRow, GroupRow } from "@/types/database";
import { AppIcon } from "@/components/ui/AppIcon";
import styles from "./CommunityHub.module.css";

export type RosterMember = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  xp: number;
  streak_current: number;
  badges: string[];
  role: "owner" | "member";
  joined_at: string;
};

export type GroupPreview = Pick<
  GroupRow,
  "id" | "name" | "description" | "group_code" | "member_count"
>;

type DialogMode = "create" | "join" | null;
type BusyAction =
  | "create"
  | "preview"
  | "join"
  | "leave"
  | "delete"
  | "rotate"
  | "send"
  | null;

const DEMO_GROUP: GroupRow = {
  id: "demo-circle-1",
  name: "Odak & İstikrar Çemberi",
  description: "Günde en az 1 odak seansı ve akşam kısa notuyla birlikte büyüyoruz.",
  group_code: "CMR202",
  owner_id: "guest-user-123",
  member_count: 3,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const DEMO_ROSTER: RosterMember[] = [
  {
    user_id: "guest-user-123",
    display_name: "Geliştirme Misafiri",
    avatar_url: null,
    xp: 240,
    streak_current: 3,
    badges: ["first_step"],
    role: "owner",
    joined_at: new Date().toISOString(),
  },
  {
    user_id: "demo-member-2",
    display_name: "Yusuf",
    avatar_url: null,
    xp: 480,
    streak_current: 6,
    badges: ["first_step"],
    role: "member",
    joined_at: new Date().toISOString(),
  },
  {
    user_id: "demo-member-3",
    display_name: "Zeynep",
    avatar_url: null,
    xp: 365,
    streak_current: 4,
    badges: ["first_step"],
    role: "member",
    joined_at: new Date().toISOString(),
  },
];

const DEMO_MESSAGES: ChatMessageRow[] = [
  {
    id: "demo-msg-1",
    group_id: "demo-circle-1",
    sender_id: "demo-member-2",
    receiver_id: null,
    context_id: null,
    content: "🎯 25 dakikalık Attention seansına başlıyorum, katılmak isteyen var mı?",
    is_read: true,
    edited_at: null,
    deleted_at: null,
    created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: "demo-msg-2",
    group_id: "demo-circle-1",
    sender_id: "demo-member-3",
    receiver_id: null,
    context_id: null,
    content: "🌿 Ben de katıldım, akşam günlüğünü yazıp seriyi koruyalım!",
    is_read: true,
    edited_at: null,
    deleted_at: null,
    created_at: new Date(Date.now() - 1000 * 60 * 9).toISOString(),
  },
];

export default function CommunityView({
  onNavigate,
}: {
  onNavigate?: (view: string) => void;
} = {}) {
  const { user, session, profile } = useAuthStore();
  const isDevGuest = session?.access_token === "mock-token";
  const focusRunning = useFocusStore((s) => s.isRunning && s.mode === "focus");
  const focusNiyet = useFocusStore((s) => s.currentNiyet);
  const focusTag = useFocusStore((s) => s.currentTag);
  const focusStartedAt = useFocusStore((s) => s.sessionStartTime);

  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [activeId, setActiveId] = useState("");
  const [roster, setRoster] = useState<RosterMember[]>([]);
  const [messages, setMessages] = useState<ChatMessageRow[]>([]);
  const [onlineIds, setOnlineIds] = useState<Set<string>>(new Set());
  const [quietSeats, setQuietSeats] = useState<QuietLibrarySeat[]>([]);
  const [groupAtlas, setGroupAtlas] = useState<GroupAtlasProgress | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [hasOlder, setHasOlder] = useState(false);
  const [mode, setMode] = useState<"members" | "chat">("members");
  const [dialog, setDialog] = useState<DialogMode>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<CommunityTemplate | null>(null);
  const [joinPreview, setJoinPreview] = useState<GroupPreview | null>(null);
  const [busy, setBusy] = useState<BusyAction>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const dialogTitleId = useId();

  const active = groups.find((group) => group.id === activeId) ?? groups[0];
  const circleProgress = useMemo(() => computeCircleProgress(roster), [roster]);

  const flash = useCallback((text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(""), 3000);
  }, []);

  const fail = useCallback((candidate: unknown) => {
    setError(friendlyCommunityError(candidate));
  }, []);

  const loadGroups = useCallback(async () => {
    setLoading(true);
    setError("");
    if (isDevGuest) {
      setGroups([DEMO_GROUP]);
      setActiveId(DEMO_GROUP.id);
      setRoster(DEMO_ROSTER);
      setMessages(DEMO_MESSAGES);
      setOnlineIds(new Set(["guest-user-123", "demo-member-2", "demo-member-3"]));
      setQuietSeats([
        {
          user_id: "demo-member-2",
          name: "Yusuf",
          subject: "Ders Çalışma · Veri Yapıları",
          started_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
        },
        {
          user_id: "demo-member-3",
          name: "Zeynep",
          subject: "Derin Okuma",
          started_at: new Date(Date.now() - 1000 * 60 * 9).toISOString(),
        },
      ]);
      setLoading(false);
      return;
    }
    try {
      const { data, error: requestError } = await supabase.rpc("get_my_groups");
      if (requestError) throw requestError;

      const next = (data ?? []) as GroupRow[];
      setGroups(next);
      setActiveId((id) =>
        next.some((group) => group.id === id) ? id : (next[0]?.id ?? ""),
      );
    } catch (candidate) {
      fail(candidate);
      setGroups([]);
      setActiveId("");
    } finally {
      setLoading(false);
    }
  }, [fail, isDevGuest]);

  const loadGroupData = useCallback(
    async (id: string) => {
      if (!id || isDevGuest) return;
      setError("");
      try {
        const [rosterResult, messageResult] = await Promise.all([
          supabase.rpc("get_group_roster", { target_group_id: id }),
          supabase
            .from("chat_messages")
            .select("*")
            .eq("group_id", id)
            .order("created_at", { ascending: false })
            .limit(50),
        ]);
        if (rosterResult.error) throw rosterResult.error;
        if (messageResult.error) throw messageResult.error;

        setRoster((rosterResult.data ?? []) as RosterMember[]);
        const page = (messageResult.data ?? []) as ChatMessageRow[];
        setMessages([...page].reverse());
        setHasOlder(page.length === 50);
      } catch (candidate) {
        fail(candidate);
        setRoster([]);
        setMessages([]);
        setHasOlder(false);
      }
    },
    [fail, isDevGuest],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => void loadGroups(), 0);
    return () => window.clearTimeout(timer);
  }, [loadGroups]);

  useEffect(() => {
    if (!active?.id) return;
    if (isDevGuest) {
      const local = getAtlasSummary(loadAtlasProgress());
      const timer = window.setTimeout(() => {
        setGroupAtlas({
          illuminatedTerritories: Math.max(local.illuminated, 4),
          totalStars: Math.max(local.totalStars, 9),
          contributors: Math.max(roster.length, 3),
        });
      }, 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      void loadGroupData(active.id);
      void fetchGroupAtlasProgress(active.id).then((res) => {
        if (res && res.illuminatedTerritories > 0) {
          setGroupAtlas(res);
        } else {
          const local = getAtlasSummary(loadAtlasProgress());
          setGroupAtlas({
            illuminatedTerritories: local.illuminated,
            totalStars: local.totalStars,
            contributors: local.illuminated > 0 ? 1 : 0,
          });
        }
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [active?.id, isDevGuest, loadGroupData, roster.length]);

  // Realtime group chat + Live Presence (shared presence room per group)
  useEffect(() => {
    if (!active?.id || isDevGuest) return;
    const chatChannel = ownedRealtimeChannel(supabase, `group-chat:${active.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `group_id=eq.${active.id}`,
        },
        (payload) => {
          const row = payload.new as ChatMessageRow;
          setMessages((current) =>
            current.some((item) => item.id === row.id) ? current : [...current, row],
          );
        },
      )
      .subscribe();

    const presenceChannel = supabase
      .channel(`group-presence:${active.id}`, {
        config: { presence: { key: user?.id ?? "anon" } },
      })
      .on("presence", { event: "sync" }, () => {
        const state = presenceChannel.presenceState() as Record<
          string,
          Array<Record<string, unknown>>
        >;
        setOnlineIds(new Set(Object.keys(state)));
        setQuietSeats(extractQuietLibrarySeats(state));
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED" && user?.id) {
          await presenceChannel.track({
            user_id: user.id,
            name: profile?.display_name || "Üye",
            online_at: new Date().toISOString(),
            focusing: focusRunning,
            focus_subject: focusNiyet || focusTag || "Sessiz odak",
            focus_started_at: focusStartedAt ?? new Date().toISOString(),
          });
        }
      });

    return () => {
      void supabase.removeChannel(chatChannel);
      void supabase.removeChannel(presenceChannel);
    };
  }, [
    active?.id,
    focusNiyet,
    focusRunning,
    focusStartedAt,
    focusTag,
    isDevGuest,
    profile?.display_name,
    user?.id,
  ]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (mode === "chat") endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, mode]);

  const closeDialog = () => {
    if (busy) return;
    setDialog(null);
    setJoinPreview(null);
    setSelectedTemplate(null);
    setError("");
  };

  const openDialog = (next: Exclude<DialogMode, null>, template?: CommunityTemplate) => {
    setError("");
    setJoinPreview(null);
    setSelectedTemplate(template ?? null);
    setDialog(next);
  };

  const create = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    if (isDevGuest) {
      const created: GroupRow = {
        ...DEMO_GROUP,
        id: `demo-${Date.now()}`,
        name,
        description,
        group_code: normalizeGroupCode(`CMR${Math.floor(100 + Math.random() * 899)}`),
        member_count: 1,
      };
      setGroups((cur) => [created, ...cur]);
      setActiveId(created.id);
      setDialog(null);
      setSelectedTemplate(null);
      flash("Önizleme topluluğu oluşturuldu");
      return;
    }
    setBusy("create");
    setError("");
    const { error: requestError } = await supabase.rpc("create_group", {
      group_name: name,
      group_description: description,
    });
    setBusy(null);
    if (requestError) return fail(requestError);
    setDialog(null);
    setSelectedTemplate(null);
    flash("Topluluk güvenle oluşturuldu");
    await loadGroups();
  };

  const previewOrJoin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const code = normalizeGroupCode(
      String(new FormData(event.currentTarget).get("code") ?? ""),
    );
    setError("");
    if (code.length !== 6) {
      setJoinPreview(null);
      return setError("Davet kodu 6 karakter olmalı.");
    }
    if (isDevGuest) {
      flash("Gerçek hesapla giriş yaptığında 6 haneli kodla anında katılabilirsin.");
      setDialog(null);
      return;
    }

    if (!joinPreview || joinPreview.group_code !== code) {
      setBusy("preview");
      const { data, error: requestError } = await supabase.rpc(
        "preview_group_by_code",
        { lookup_code: code },
      );
      setBusy(null);
      if (requestError) return fail(requestError);
      const preview = (data?.[0] ?? null) as GroupPreview | null;
      if (!preview) return setError("Bu kodla eşleşen bir topluluk bulunamadı.");
      setJoinPreview(preview);
      return;
    }

    setBusy("join");
    const { error: requestError } = await supabase.rpc("join_group_by_code", {
      join_code: code,
    });
    setBusy(null);
    if (requestError) return fail(requestError);
    setDialog(null);
    setJoinPreview(null);
    flash(`${joinPreview.name} topluluğuna katıldın`);
    await loadGroups();
  };

  const sendMessageText = async (content: string) => {
    const clean = content.trim();
    if (!active || !user || !clean || busy) return;
    if (isDevGuest) {
      const localRow: ChatMessageRow = {
        id: `demo-msg-${Date.now()}`,
        group_id: active.id,
        sender_id: user.id,
        receiver_id: null,
        context_id: null,
        content: clean,
        is_read: true,
        edited_at: null,
        deleted_at: null,
        created_at: new Date().toISOString(),
      };
      setMessages((cur) => [...cur, localRow]);
      flash("Mesaj çembere gönderildi");
      return;
    }
    setBusy("send");
    const { data, error: requestError } = await supabase.rpc("send_group_message", {
      target_group_id: active.id,
      message_content: clean,
    });
    setBusy(null);
    if (requestError) return fail(requestError);
    const row = data as ChatMessageRow;
    setMessages((current) =>
      current.some((item) => item.id === row.id) ? current : [...current, row],
    );
  };

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const content = String(new FormData(form).get("message") ?? "").trim();
    if (!content) return;
    await sendMessageText(content);
    form.reset();
  };

  const handleNudgeMember = async (member: RosterMember) => {
    const text = formatNudgeMessage(
      member.display_name,
      "🌿 Harika gidiyorsun, bugün de birlikte devam!",
    );
    await sendMessageText(text);
    setMode("chat");
    flash(`${member.display_name} için teşvik gönderildi`);
  };

  const leave = async () => {
    if (!active || busy || !window.confirm("Bu topluluktan ayrılmak istiyor musun?"))
      return;
    if (isDevGuest) {
      setGroups((cur) => cur.filter((g) => g.id !== active.id));
      return;
    }
    setBusy("leave");
    const { error: requestError } = await supabase.rpc("leave_group", {
      target_group_id: active.id,
    });
    setBusy(null);
    if (requestError) return fail(requestError);
    flash("Topluluktan ayrıldın");
    await loadGroups();
  };

  const remove = async () => {
    if (
      !active ||
      busy ||
      !window.confirm("Topluluk ve grup mesajları kalıcı olarak silinecek. Devam edilsin mi?")
    )
      return;
    if (isDevGuest) {
      setGroups((cur) => cur.filter((g) => g.id !== active.id));
      return;
    }
    setBusy("delete");
    const { error: requestError } = await supabase.rpc("delete_group", {
      target_group_id: active.id,
    });
    setBusy(null);
    if (requestError) return fail(requestError);
    flash("Topluluk silindi");
    await loadGroups();
  };

  const rotateCode = async () => {
    if (
      !active ||
      busy ||
      !window.confirm("Eski davet kodu hemen geçersiz olacak. Yeni kod oluşturulsun mu?")
    )
      return;
    if (isDevGuest) {
      const nextCode = normalizeGroupCode(`CMR${Math.floor(100 + Math.random() * 899)}`);
      setGroups((cur) =>
        cur.map((g) => (g.id === active.id ? { ...g, group_code: nextCode } : g)),
      );
      flash("Yeni davet kodu oluşturuldu");
      return;
    }
    setBusy("rotate");
    const { data, error: requestError } = await supabase.rpc("rotate_group_code", {
      target_group_id: active.id,
    });
    setBusy(null);
    if (requestError) return fail(requestError);
    setGroups((current) =>
      current.map((group) =>
        group.id === active.id ? { ...group, group_code: String(data) } : group,
      ),
    );
    flash("Yeni davet kodu oluşturuldu");
  };

  const copyCode = async () => {
    if (!active) return;
    try {
      await navigator.clipboard.writeText(active.group_code);
      flash("Grup kodu kopyalandı");
    } catch {
      setError("Kod kopyalanamadı. Kodu seçip elle kopyalayabilirsin.");
    }
  };

  const loadOlder = async () => {
    if (!active || !messages[0] || isDevGuest) return;
    const { data, error: requestError } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("group_id", active.id)
      .lt("created_at", messages[0].created_at)
      .order("created_at", { ascending: false })
      .limit(50);
    if (requestError) return fail(requestError);
    const page = (data ?? []) as ChatMessageRow[];
    setMessages((current) => [...page].reverse().concat(current));
    setHasOlder(page.length === 50);
  };

  const displayedSeats = useMemo(() => {
    if (!focusRunning || !user?.id) return quietSeats;
    if (quietSeats.some((s) => s.user_id === user.id)) return quietSeats;
    return [
      {
        user_id: user.id,
        name: profile?.display_name || "Sen",
        subject: focusNiyet || focusTag || "Sessiz odak",
        started_at: focusStartedAt ?? new Date().toISOString(),
      },
      ...quietSeats,
    ];
  }, [focusNiyet, focusRunning, focusStartedAt, focusTag, profile?.display_name, quietSeats, user?.id]);

  const focusingIds = useMemo(
    () => new Set(displayedSeats.map((seat) => seat.user_id)),
    [displayedSeats],
  );

  const joinQuietLibrary = () => {
    if (!active) return;
    const matesCount = displayedSeats.filter((s) => s.user_id !== user?.id).length;
    try {
      window.sessionStorage.setItem(
        QUIET_LIBRARY_SESSION_KEY,
        JSON.stringify({
          groupId: active.id,
          groupName: active.name,
          matesCount,
        }),
      );
    } catch {
      /* ignore restricted storage */
    }
    const focusStore = useFocusStore.getState();
    if (!focusStore.sessionStartTime) {
      if (!focusStore.currentTag) focusStore.setTag("Ders Çalışma");
      if (!focusStore.currentNiyet) {
        focusStore.setNiyet(`${active.name} · Sessiz Kütüphane`);
      }
    }
    if (onNavigate) {
      onNavigate("focus");
    } else if (typeof window !== "undefined") {
      window.location.assign("/?view=focus");
    }
  };

  if (loading)
    return (
      <div className="loading-panel">
        <span />
        <p>Toplulukların hazırlanıyor…</p>
      </div>
    );

  const onlineCount = Math.max(
    user?.id && active ? 1 : 0,
    roster.filter((m) => onlineIds.has(m.user_id)).length,
  );
  const waHref = active
    ? buildWhatsAppInviteUrl(
        active.name,
        active.group_code,
        typeof window !== "undefined" ? window.location.origin : "https://sahi.btugecerken.com",
      )
    : "#";

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.kicker}>BİRLİKTE İSTİKRAR ÇEMBERİ</span>
          <h1 className={styles.title}>Topluluklar</h1>
          <p className={styles.subtitle}>
            Arkadaşlarınla haftalık ortak hedef kur, tek dokunuşla teşvik gönder. Kişisel günlüklerin daima sana özel kalır.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnGhost} onClick={() => openDialog("join")}>
            <AppIcon name="key" /> Kodla katıl
          </button>
          <button type="button" className={styles.btnPrimary} onClick={() => openDialog("create")}>
            <AppIcon name="plus" /> Grup oluştur
          </button>
        </div>
      </header>

      {isDevGuest && (
        <div className={styles.demoBanner} role="status">
          <AppIcon name="info-circle" />
          <span>
            Geliştirme misafiri önizleme çemberindesin — gerçek hesabınla girdiğinde tüm gruplar ve canlı sohbet Supabase ile anlık senkronize olur.
          </span>
        </div>
      )}

      {(error || notice) && (
        <div
          role="status"
          className={error ? "inline-alert error" : "inline-alert success"}
        >
          <span>{error ? "!" : "✓"}</span>
          <p>{error || notice}</p>
          {error && (
            <button className="alert-retry" onClick={() => void loadGroups()}>
              Yeniden dene
            </button>
          )}
          <button
            aria-label="Bildirimi kapat"
            onClick={() => {
              setError("");
              setNotice("");
            }}
          >
            ×
          </button>
        </div>
      )}

      {!groups.length ? (
        <CommunityEmpty
          onCreate={() => openDialog("create")}
          onJoin={() => openDialog("join")}
          onPickTemplate={(tpl) => openDialog("create", tpl)}
        />
      ) : (
        <div className={styles.layout}>
          <aside className={styles.sidebarCard}>
            <div className={styles.sidebarHead}>
              <h2>Çemberlerim ({groups.length})</h2>
            </div>
            <div className={styles.groupList}>
              {groups.map((group) => (
                <button
                  type="button"
                  className={`${styles.groupBtn} ${group.id === active?.id ? styles.groupBtnActive : ""}`}
                  key={group.id}
                  onClick={() => setActiveId(group.id)}
                >
                  <span className={styles.groupInitial}>
                    {group.name.slice(0, 1).toLocaleUpperCase("tr-TR")}
                  </span>
                  <div className={styles.groupBtnText}>
                    <strong>{group.name}</strong>
                    <small>{group.member_count} üye</small>
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              className={styles.btnGhost}
              onClick={() => openDialog("join")}
            >
              <AppIcon name="plus" /> Başka gruba katıl
            </button>
          </aside>

          {active && (
            <section className={styles.mainCard} aria-label={active.name}>
              <header className={styles.hero}>
                <div className={styles.heroTop}>
                  <div className={styles.heroIdentity}>
                    <div className={styles.heroAvatar}>
                      {active.name.slice(0, 2).toLocaleUpperCase("tr-TR")}
                    </div>
                    <div>
                      <h2 className={styles.heroTitle}>{active.name}</h2>
                      <p className={styles.heroDesc}>
                        {active.description || "Birlikte istikrar için sakin bir alan."}
                      </p>
                    </div>
                  </div>
                  <span className={styles.livePill}>
                    <i className={styles.liveDot} aria-hidden="true" />
                    {onlineCount} aktif üye
                  </span>
                </div>

                <div className={styles.coopBox}>
                  <div className={styles.coopHead}>
                    <strong>
                      Ortak Hedef · {circleProgress.circleRank}
                    </strong>
                    <span>
                      {circleProgress.totalXp.toLocaleString("tr-TR")} /{" "}
                      {circleProgress.targetXp.toLocaleString("tr-TR")} XH (%
                      {circleProgress.percent})
                    </span>
                  </div>
                  <div
                    className={styles.coopTrack}
                    role="progressbar"
                    aria-valuenow={circleProgress.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={styles.coopFill}
                      style={{ width: `${circleProgress.percent}%` }}
                    />
                  </div>
                  <div className={styles.coopStats}>
                    <span>🔥 Toplam {circleProgress.totalStreakDays} seri günü</span>
                    <span>
                      ✓ {circleProgress.activeStreakMembers}/{roster.length} üye seride
                    </span>
                    {circleProgress.nextRank && (
                      <span>Sonraki: {circleProgress.nextRank}</span>
                    )}
                  </div>
                </div>

                <div className={styles.inviteRow}>
                  <button
                    type="button"
                    className={styles.codeBtn}
                    aria-label="Grup kodunu kopyala"
                    onClick={copyCode}
                  >
                    <span>{active.group_code}</span>
                    <AppIcon name="copy" />
                  </button>
                  <a
                    className={styles.waInviteBtn}
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <AppIcon name="brand-whatsapp" /> WhatsApp ile davet et
                  </a>
                  {active.owner_id === user?.id && (
                    <button
                      type="button"
                      className={styles.iconActionBtn}
                      aria-label="Davet kodunu yenile"
                      disabled={busy === "rotate"}
                      onClick={rotateCode}
                    >
                      <AppIcon name="refresh" />
                    </button>
                  )}
                </div>
              </header>

              {/* 🕯️ SESSİZ KÜTÜPHANE MASASI (Topluluklar × Attention) */}
              <section
                className={styles.libraryDesk}
                aria-label="Sessiz Kütüphane Masası"
              >
                <div className={styles.libraryHead}>
                  <div className={styles.libraryTitleWrap}>
                    <span className={styles.libraryEmblem} aria-hidden="true">
                      🕯️
                    </span>
                    <div>
                      <h3>Sessiz Kütüphane Masası</h3>
                      <p>
                        {displayedSeats.length > 0
                          ? `Şu an ${displayedSeats.length} arkadaşın kamerasız ve sessizce odaklanıyor.`
                          : "İlk mumu sen yak — arkadaşların da sessizce masana katılabilir."}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.libraryJoinBtn}
                    onClick={joinQuietLibrary}
                  >
                    <AppIcon name={focusRunning ? "clock-play" : "target-arrow"} />
                    <span>
                      {focusRunning ? "Masadasın · Sayaca Dön" : "Sessizce Katıl"}
                    </span>
                  </button>
                </div>

                {displayedSeats.length > 0 && (
                  <div className={styles.librarySeats} role="list">
                    {displayedSeats.slice(0, 6).map((seat) => {
                      const isSelf = seat.user_id === user?.id;
                      return (
                        <div
                          key={seat.user_id}
                          className={`${styles.librarySeatPill} ${isSelf ? styles.librarySeatSelf : ""}`}
                          role="listitem"
                        >
                          <span className={styles.seatCandle} aria-hidden="true" />
                          <strong>{isSelf ? "Sen" : seat.name.split(/\s+/)[0]}</strong>
                          <span className={styles.seatSubject}>{seat.subject}</span>
                          <small>{formatFocusMinutesElapsed(seat.started_at, nowTick)}</small>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 🗺️ ÇEMBER ORTAK HAFIZA ATLASI (Topluluklar × Mazlum Coğrafyalar) */}
              {groupAtlas && (
                <section
                  className={styles.atlasStrip}
                  aria-label="Çember Ortak Hafıza Atlası"
                >
                  <div className={styles.atlasStripHead}>
                    <div className={styles.libraryTitleWrap}>
                      <span className={styles.atlasEmblem} aria-hidden="true">
                        🗺️
                      </span>
                      <div>
                        <h3>Çember Hafıza Atlası</h3>
                        <p>
                          Birlikte{" "}
                          <strong>
                            {groupAtlas.illuminatedTerritories}/{ATLAS_TERRITORIES.length}
                          </strong>{" "}
                          şehir aydınlatıldı ({groupAtlas.totalStars} ★ ·{" "}
                          {groupAtlas.contributors} katkı)
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.atlasStripBtn}
                      onClick={() => onNavigate?.("awareness")}
                    >
                      <AppIcon name="map-2" />
                      <span>Atlas’ı Aydınlat</span>
                    </button>
                  </div>
                  <div
                    className={styles.atlasProgressTrack}
                    role="progressbar"
                    aria-valuenow={Math.round(
                      (groupAtlas.illuminatedTerritories / ATLAS_TERRITORIES.length) * 100,
                    )}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={styles.atlasProgressFill}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (groupAtlas.illuminatedTerritories / ATLAS_TERRITORIES.length) * 100,
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                </section>
              )}

              <div className={styles.subTabs} role="tablist">
                <div className={styles.subTabGroup}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "members"}
                    className={`${styles.subTabBtn} ${mode === "members" ? styles.subTabBtnActive : ""}`}
                    onClick={() => setMode("members")}
                  >
                    <AppIcon name="users" /> Üyeler ({roster.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "chat"}
                    className={`${styles.subTabBtn} ${mode === "chat" ? styles.subTabBtnActive : ""}`}
                    onClick={() => setMode("chat")}
                  >
                    <AppIcon name="message-circle" /> Çember Sohbeti
                  </button>
                </div>

                <button
                  type="button"
                  disabled={busy === "leave" || busy === "delete"}
                  className={styles.dangerBtn}
                  onClick={active.owner_id === user?.id ? remove : leave}
                >
                  {active.owner_id === user?.id ? "Grubu sil" : "Ayrıl"}
                </button>
              </div>

              {mode === "members" ? (
                <Roster
                  members={roster}
                  currentUserId={user?.id ?? ""}
                  onlineIds={onlineIds}
                  focusingIds={focusingIds}
                  onNudgeMember={(m) => void handleNudgeMember(m)}
                  sendingNudge={busy === "send"}
                />
              ) : (
                <GroupChat
                  messages={messages}
                  roster={roster}
                  userId={user?.id ?? ""}
                  onSend={send}
                  onQuickNudge={(txt) => void sendMessageText(txt)}
                  onLoadOlder={loadOlder}
                  hasOlder={hasOlder}
                  sending={busy === "send"}
                  endRef={endRef}
                />
              )}
            </section>
          )}
        </div>
      )}

      {dialog && (
        <div
          className="dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <section
            className="dialog-card community-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
          >
            <button
              className="dialog-close"
              aria-label="Pencereyi kapat"
              onClick={closeDialog}
            >
              ×
            </button>
            <span className="eyebrow">
              {dialog === "create" ? "YENİ ÇEMBER" : "GÜVENLİ DAVET"}
            </span>
            <h2 id={dialogTitleId}>
              {dialog === "create"
                ? "Birlikte gelişmek için alan aç"
                : "Topluluğu doğrula ve katıl"}
            </h2>
            <p>
              {dialog === "create"
                ? "Adı ve amacı anlaşılır, sıcak ve özel bir topluluk oluştur."
                : "Önce davet kodunu doğrular, katılmadan önce topluluk bilgilerini gösteririz."}
            </p>
            {dialog === "create" ? (
              <CreateGroupForm
                busy={busy === "create"}
                initialName={selectedTemplate?.name ?? ""}
                initialDescription={selectedTemplate?.description ?? ""}
                onSubmit={create}
              />
            ) : (
              <JoinGroupForm
                busy={busy === "preview" || busy === "join"}
                preview={joinPreview}
                onCodeChange={() => setJoinPreview(null)}
                onSubmit={previewOrJoin}
              />
            )}
          </section>
        </div>
      )}
    </div>
  );
}
