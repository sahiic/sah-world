"use client";

import EmptyState from "@/components/ui/EmptyState";
import AvatarImage from "@/components/ui/AvatarImage";
import { AppIcon } from "@/components/ui/AppIcon";
import { getLevelForXP } from "@/lib/constants";
import type { RosterMember } from "./CommunityView";
import styles from "./CommunityHub.module.css";

export default function Roster({
  members,
  currentUserId,
  onlineIds,
  focusingIds,
  onNudgeMember,
  sendingNudge,
}: {
  members: RosterMember[];
  currentUserId: string;
  onlineIds: Set<string>;
  focusingIds?: Set<string>;
  onNudgeMember: (member: RosterMember) => void;
  sendingNudge: boolean;
}) {
  if (!members.length)
    return (
      <EmptyState
        icon="◎"
        title="Henüz başka üye yok"
        description="Davet kodunu veya WhatsApp linkini arkadaşlarınla paylaşarak çemberini büyütebilirsin."
      />
    );

  return (
    <div className={styles.rosterList}>
      {members.map((member, index) => {
        const { level } = getLevelForXP(member.xp);
        const isOnline = onlineIds.has(member.user_id);
        const isFocusing = focusingIds?.has(member.user_id) ?? false;
        const isSelf = member.user_id === currentUserId;
        return (
          <article className={styles.memberCard} key={member.user_id}>
            <div className={styles.memberLeft}>
              <span className={styles.rankBadge}>
                {index < 3 ? ["Ⅰ", "Ⅱ", "Ⅲ"][index] : index + 1}
              </span>
              <div className={styles.avatarWrap}>
                <AvatarImage
                  src={
                    member.avatar_url ||
                    `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(member.display_name)}`
                  }
                  size={42}
                />
                {isOnline && (
                  <span
                    className={styles.onlineRing}
                    title="Şu an çevrimiçi"
                    aria-label="Çevrimiçi"
                  />
                )}
              </div>
              <div className={styles.memberInfo}>
                <strong>
                  {member.display_name}
                  {isSelf ? " (Sen)" : ""}
                  {isFocusing && (
                    <span className={styles.focusBadge}>🕯️ Odakta</span>
                  )}
                </strong>
                <small>
                  {level.icon} {level.name} · 🔥 {member.streak_current} gün seri
                  {member.role === "owner" ? " · Kurucu" : ""}
                </small>
              </div>
            </div>

            <div className={styles.memberRight}>
              <span className={styles.memberXp}>
                {member.xp.toLocaleString("tr-TR")} XH
              </span>
              {!isSelf && (
                <button
                  type="button"
                  className={styles.nudgeBtn}
                  disabled={sendingNudge}
                  onClick={() => onNudgeMember(member)}
                >
                  <AppIcon name="sparkles" /> Teşvik et
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
