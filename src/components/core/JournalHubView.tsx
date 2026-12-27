'use client';

import { useSearchParams } from 'next/navigation';
import { openAppView, selectedValue } from '@/lib/appLocation';
import { dayKey } from '@/lib/activity';
import { journalRitual, validJournalDate } from '@/lib/journalPresentation';
import { useJournalArchive } from '@/hooks/useJournalArchive';
import { useAuthStore } from '@/store/useAuthStore';
import { AppIcon } from '@/components/ui/AppIcon';
import JournalNotebook from './JournalNotebook';
import JournalHistory from './JournalHistory';
import type { JournalEntry } from '@/types';

export type JournalHubTab = 'journal' | 'matrix' | 'sukur' | 'lessons';

export default function JournalHubView({ onNavigate }: { onNavigate: (view: string) => void }) {
  const owner = useAuthStore(state => state.user?.id ?? state.session?.user.id ?? 'local');
  return <JournalWorkspace key={owner} onNavigate={onNavigate} />;
}

function JournalWorkspace({ onNavigate }: { onNavigate: (view: string) => void }) {
  const params = useSearchParams();
  // Araçlar (Öncelik Matrisi, Şükür Defteri, Hatalar ve Dersler) geçici olarak donduruldu;
  // Günlük şimdilik yalnızca sade Yaz & Geçmiş deneyimine odaklanır.
  const history = params.get('journalPanel') === 'history';
  const writing = !history;
  const date = validJournalDate(params.get('journalDate'), dayKey(new Date()))
    ? params.get('journalDate')!
    : undefined;
  const ritual = selectedValue(params.get('journalRitual'), ['sabah', 'aksam'] as const, 'aksam');
  const archive = useJournalArchive();

  const openWriting = (today = false) =>
    openAppView(
      'journal',
      'journal',
      today
        ? { journalDate: dayKey(new Date()), journalRitual: new Date().getHours() < 12 ? 'sabah' : 'aksam' }
        : date
          ? { journalDate: date, journalRitual: ritual }
          : undefined,
    );
  const openHistory = () => openAppView('journal', 'journal', { journalPanel: 'history' });
  const openEntry = (entry: JournalEntry) =>
    openAppView('journal', 'journal', { journalDate: entry.date, journalRitual: journalRitual(entry) });

  return (
    <div className="view-stack journal-hub journal-workspace" data-journal-version="quiet-notebook-v1">
      <header className="journal-heading">
        <div className="journal-heading-title">
          <span className="journal-heading-icon">
            <AppIcon name="notebook" />
          </span>
          <div>
            <h1>Günlük</h1>
            <p>Bir cümleyle başla. İstersen derinleş.</p>
          </div>
        </div>

        <nav className="journal-navigation" aria-label="Günlük gezinmesi">
          <div
            role="tablist"
            aria-label="Günlük görünümleri"
            className="journal-hub-tabs"
            onKeyDown={event => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              const toHistory = event.key === 'End' || (event.key !== 'Home' && !history);
              const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
              (toHistory ? openHistory : () => openWriting())();
              buttons[toHistory ? 1 : 0]?.focus();
            }}
          >
            <button
              type="button"
              id="journal-write-tab"
              role="tab"
              aria-controls="journal-write-panel"
              aria-selected={writing}
              tabIndex={history ? -1 : 0}
              className={writing ? 'active' : ''}
              onClick={() => openWriting()}
            >
              <AppIcon name="pencil" /> Yaz
            </button>
            <button
              type="button"
              id="journal-history-tab"
              role="tab"
              aria-controls="journal-history-panel"
              aria-selected={history}
              tabIndex={history ? 0 : -1}
              className={history ? 'active' : ''}
              onClick={openHistory}
            >
              <AppIcon name="history" /> Geçmiş
            </button>
          </div>
        </nav>
      </header>

      <section
        id="journal-write-panel"
        className="journal-tab-panel"
        role="tabpanel"
        aria-labelledby="journal-write-tab"
        hidden={!writing}
      >
        <JournalNotebook
          onNavigate={onNavigate}
          entries={archive.entries}
          requestedDate={date}
          requestedRitual={date ? ritual : undefined}
          onToday={() => openWriting(true)}
          loading={archive.loading}
          recordsReady={!archive.authenticated || archive.complete}
        />
      </section>

      {history && (
        <section
          id="journal-history-panel"
          className="journal-tab-panel"
          role="tabpanel"
          aria-labelledby="journal-history-tab"
        >
          <JournalHistory
            {...archive}
            onRetry={() => void archive.refresh()}
            onOpen={openEntry}
            onToday={() => openWriting(true)}
          />
        </section>
      )}
    </div>
  );
}
