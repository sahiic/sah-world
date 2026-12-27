"use client";
import { ArrowRight, BookOpenCheck, Check, RotateCcw, Sparkles, Sprout } from "lucide-react";
import MotivationQuote from "@/app/focus/components/MotivationQuote";
import styles from "@/app/focus/focus.module.css";

type Props = {
  duration: number;
  autoStartBreak: boolean;
  autoStartIn: number;
  earnedCoins: number;
  coins: number;
  note: string;
  setNote: (note: string) => void;
  logToDailyJournal?: boolean;
  setLogToDailyJournal?: (value: boolean) => void;
  quoteSeed: number;
  onBreak: () => void;
  onNewSession: () => void;
  onFinish: () => void;
};

export default function FocusCompletionScreen({
  duration,
  autoStartBreak,
  autoStartIn,
  earnedCoins,
  coins,
  note,
  setNote,
  logToDailyJournal = false,
  setLogToDailyJournal,
  quoteSeed,
  onBreak,
  onNewSession,
  onFinish,
}: Props) {
  return (
    <div
      className={styles.completeBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-title"
    >
      <section className={styles.completeCard}>
        <div className={styles.geometricParticles} aria-hidden>
          {Array.from({ length: 9 }, (_, index) => (
            <i key={index} />
          ))}
        </div>
        <span className={styles.completeIcon}>
          <Check aria-hidden />
        </span>
        <span className={styles.cardKicker}>
          <Sparkles aria-hidden /> Odak tamamlandı
        </span>
        <h2 id="complete-title">
          Mâşâallah! <strong>{duration} dakika</strong> odaklandın.
        </h2>
        <p>
          Gayretin Fidanını suladı ve gelişim raporuna işlendi.
          {autoStartBreak && ` Mola ${autoStartIn} saniye içinde başlayacak.`}
        </p>
        <div className={styles.coinReward}>
          <Sprout aria-hidden />
          <span>
            <strong>+{earnedCoins} XH kazanıldı</strong>
            <small>Toplam XH birikimin: {coins} XH</small>
          </span>
        </div>
        <label className={styles.shukurField}>
          <span>
            Oturum &amp; Şükür Notu <small>isteğe bağlı</small>
          </span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value.slice(0, 200))}
            maxLength={200}
            placeholder="Bu oturumda ne çalıştın, sende hangi iz kaldı?"
            rows={2}
          />
          <small>{note.length}/200</small>
        </label>
        {setLogToDailyJournal && (
          <label className={styles.journalBridgeToggle}>
            <input
              type="checkbox"
              checked={logToDailyJournal}
              onChange={(e) => setLogToDailyJournal(e.target.checked)}
            />
            <BookOpenCheck aria-hidden />
            <span>Bugünkü Günlük sayfama da odak izi olarak ekle</span>
          </label>
        )}
        <MotivationQuote seed={quoteSeed} />
        <div className={styles.completeActions}>
          <button
            type="button"
            className={styles.completePrimary}
            onClick={onBreak}
          >
            <span>Molaya Geç</span>
            <ArrowRight aria-hidden />
          </button>
          <button type="button" onClick={onNewSession}>
            <RotateCcw aria-hidden /> Yeni Oturum
          </button>
          <button
            type="button"
            className={styles.completeGhost}
            onClick={onFinish}
          >
            Bitir
          </button>
        </div>
      </section>
    </div>
  );
}
