"use client";

import { AppIcon } from "@/components/ui/AppIcon";
import { COMMUNITY_TEMPLATES, type CommunityTemplate } from "@/lib/communityHub";
import styles from "./CommunityHub.module.css";

export default function CommunityEmpty({
  onCreate,
  onJoin,
  onPickTemplate,
}: {
  onCreate: () => void;
  onJoin: () => void;
  onPickTemplate: (template: CommunityTemplate) => void;
}) {
  return (
    <section className={styles.emptyCard}>
      <div className={styles.emptyHero}>
        <span className={styles.emptyIcon} aria-hidden="true">
          <AppIcon name="users-group" />
        </span>
        <span className={styles.kicker}>BİRLİKTE İSTİKRAR ÇEMBERİ</span>
        <h2>İyi alışkanlıklar, iyi bir çevreyle güçlenir.</h2>
        <p>
          Yakın arkadaşlarınla ortak haftalık hedef belirle, canlı olarak kimin
          odaklandığını gör ve tek dokunuşla birbirine teşvik gönder. Günlük ve
          kişisel notların daima gizli kalır.
        </p>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnPrimary} onClick={onCreate}>
            <AppIcon name="plus" /> Kendi çemberini kur
          </button>
          <button type="button" className={styles.btnGhost} onClick={onJoin}>
            <AppIcon name="key" /> 6 haneli kodla katıl
          </button>
        </div>
      </div>

      <div className={styles.templateGrid} aria-label="Hazır topluluk şablonları">
        {COMMUNITY_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            className={styles.templateCard}
            onClick={() => onPickTemplate(tpl)}
          >
            <div className={styles.templateTop}>
              <span className={styles.templateIcon}>
                <AppIcon name={tpl.icon} />
              </span>
              <span className={styles.templateTag}>{tpl.tag}</span>
            </div>
            <strong>{tpl.name}</strong>
            <small>{tpl.description}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
