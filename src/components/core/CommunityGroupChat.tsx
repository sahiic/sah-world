"use client";

import EmptyState from "@/components/ui/EmptyState";
import AvatarImage from "@/components/ui/AvatarImage";
import { QUICK_NUDGES } from "@/lib/communityHub";
import type { ChatMessageRow } from "@/types/database";
import type { RosterMember } from "./CommunityView";
import styles from "./CommunityHub.module.css";

export default function GroupChat({
  messages,
  roster,
  userId,
  onSend,
  onQuickNudge,
  onLoadOlder,
  hasOlder,
  sending,
  endRef,
}: {
  messages: ChatMessageRow[];
  roster: RosterMember[];
  userId: string;
  onSend: (event: React.FormEvent<HTMLFormElement>) => void;
  onQuickNudge: (messageText: string) => void;
  onLoadOlder: () => void;
  hasOlder: boolean;
  sending: boolean;
  endRef: React.RefObject<HTMLDivElement | null>;
}) {
  const byId = new Map(roster.map((member) => [member.user_id, member]));

  return (
    <div className="chat-shell">
      <div className="message-list" aria-live="polite">
        {hasOlder && (
          <button className="older-messages" onClick={onLoadOlder}>
            Daha eski mesajları yükle
          </button>
        )}
        {!messages.length ? (
          <EmptyState
            icon="◌"
            title="Sohbet henüz sessiz"
            description="Aşağıdaki hızlı teşvik butonlarından birine dokunarak ilk selamı bırak."
          />
        ) : (
          messages.map((message) => {
            const own = message.sender_id === userId;
            const member = byId.get(message.sender_id);
            return (
              <article className={own ? "own" : ""} key={message.id}>
                {!own && (
                  <AvatarImage
                    src={
                      member?.avatar_url ||
                      `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(member?.display_name || "SAHİ")}`
                    }
                    size={32}
                  />
                )}
                <div>
                  <small>
                    {own ? "Sen" : member?.display_name || "Üye"} ·{" "}
                    {new Intl.DateTimeFormat("tr-TR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(message.created_at))}
                  </small>
                  <p>{message.content}</p>
                </div>
              </article>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <div className={styles.nudgeStrip} aria-label="Hızlı teşvik mesajları">
        {QUICK_NUDGES.map((nudge) => (
          <button
            key={nudge.id}
            type="button"
            className={styles.nudgeChip}
            disabled={sending}
            onClick={() => onQuickNudge(nudge.message)}
          >
            {nudge.emoji} {nudge.label}
          </button>
        ))}
      </div>

      <form className="message-form" onSubmit={onSend}>
        <label className="sr-only" htmlFor="group-message">
          Topluluk mesajı
        </label>
        <input
          id="group-message"
          name="message"
          maxLength={2000}
          autoComplete="off"
          placeholder="Topluluğa destekleyici bir mesaj yaz…"
        />
        <button type="submit" disabled={sending}>
          {sending ? "Gönderiliyor…" : "Gönder"}
        </button>
      </form>
    </div>
  );
}
