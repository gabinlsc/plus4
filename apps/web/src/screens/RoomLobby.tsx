import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { LobbySeat, LobbyState } from '@uno/shared';
import { Avatar } from '../components/Avatar';
import { LEVEL_LABEL, LEVELS } from '../components/BotPicker';
import { Chair } from '../components/Chair';
import { Kitchen } from '../components/Kitchen';
import { Report } from '../components/Report';
import { RulesPanel } from '../components/RulesPanel';
import { TopBar } from '../components/TopBar';
import { useApp, useClient, useStoreApi } from '../net/context';
import { pushToast } from '../store/store';
import ui from '../styles/ui.module.css';
import styles from './RoomLobby.module.css';

function seatNote(seat: LobbySeat): string {
  if (!seat.connected) return 'Déconnecté';
  if (seat.isBot && seat.botDifficulty) return LEVEL_LABEL[seat.botDifficulty];
  if (seat.isHost) return 'Hôte';
  return seat.ready ? 'Prêt' : 'En attente';
}

export function RoomLobby({ lobby }: { lobby: LobbyState }) {
  const client = useClient();
  const store = useStoreApi();
  const meId = useApp((s) => s.session?.playerId);
  const isHost = lobby.hostId === meId;
  const me = lobby.seats.find((s) => s.id === meId);
  const emptySeats = Math.max(0, lobby.maxPlayers - lobby.seats.length);
  const enough = lobby.seats.length >= 2;
  const waiting = lobby.seats.filter((s) => !s.isBot && !s.isHost && !s.ready);
  const [copied, setCopied] = useState(false);

  const invite = async () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${lobby.code}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: '+4',
          text: `Rejoins ma partie de +4 : ${lobby.code}`,
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      if ((error as Error).name !== 'AbortError')
        pushToast(store, `Donne-leur le code : ${lobby.code}`);
    }
  };

  return (
    <>
      <div className={styles.wall}>
        <Kitchen calm />
        <div className={styles.inner}>
          <TopBar onLeave={() => client.leaveRoom()} />
          <header className={styles.header}>
            <h1>
              <span>Le salon</span>
              <span className={styles.code}>{lobby.code}</span>
            </h1>
            <button
              type="button"
              className={`${ui.button} ${styles.invite}`}
              onClick={() => void invite()}
            >
              {copied ? 'Lien copié' : 'Inviter des amis'}
            </button>
          </header>

          <ul className={styles.seats}>
            <AnimatePresence initial={false}>
              {lobby.seats.map((seat) => (
                <motion.li
                  key={seat.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`${styles.seat} ${seat.connected ? '' : styles.offline}`}
                >
                  <span className={styles.name}>{seat.name}</span>
                  <span
                    className={`${styles.note} ${seat.ready && !seat.isBot ? styles.ready : ''}`}
                  >
                    {seatNote(seat)}
                    {seat.id === meId ? ', toi' : ''}
                  </span>
                  <Avatar
                    name={seat.name}
                    isBot={seat.isBot}
                    level={seat.botDifficulty}
                    size="100%"
                  />
                  {isHost && seat.id !== meId ? (
                    <button
                      type="button"
                      className={styles.remove}
                      aria-label={seat.isBot ? `Retirer ${seat.name}` : `Exclure ${seat.name}`}
                      onClick={() =>
                        void (seat.isBot ? client.removeBot(seat.id) : client.kick(seat.id))
                      }
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                        <path stroke="currentColor" strokeWidth="3" d="m5 5 14 14M19 5 5 19" />
                      </svg>
                    </button>
                  ) : null}
                </motion.li>
              ))}
            </AnimatePresence>
            {Array.from({ length: emptySeats }, (_, i) => (
              <li key={`empty-${i}`} className={`${styles.seat} ${styles.empty}`}>
                <span className={styles.note}>Libre</span>
                <Chair />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <main className={styles.cloth}>
        <div className={styles.setting}>
          {isHost && emptySeats > 0 ? (
            <section className={styles.bots}>
              <h2>Ajouter un robot</h2>
              <div>
                {LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={ui.button}
                    onClick={() => void client.addBot(level)}
                  >
                    {LEVEL_LABEL[level]}
                  </button>
                ))}
              </div>
            </section>
          ) : null}
          <section className={ui.panel}>
            <h2 className={styles.rulesTitle}>
              Règles {isHost ? null : <span className={ui.muted}>choisies par l’hôte</span>}
            </h2>
            <RulesPanel
              settings={lobby.settings}
              {...(isHost ? { onChange: (patch) => void client.updateSettings(patch) } : {})}
            />
          </section>
          <div className={styles.report}>
            <Report />
          </div>
        </div>

        <div className={styles.action}>
          <div>
            <p role="status">
              {!enough
                ? 'Il faut être au moins deux.'
                : !isHost
                  ? me?.ready
                    ? 'L’hôte va lancer la partie.'
                    : 'Dis à l’hôte que tu es là.'
                  : waiting.length > 0
                    ? `On attend ${waiting.map((s) => s.name).join(', ')}.`
                    : 'Tout le monde est là.'}
            </p>
            {isHost ? (
              <button
                type="button"
                className={`${ui.button} ${ui.primary}`}
                disabled={!enough}
                onClick={() => void client.start()}
              >
                Lancer la partie
              </button>
            ) : (
              <button
                type="button"
                className={`${ui.button} ${me?.ready ? '' : ui.primary}`}
                onClick={() => void client.setReady(!me?.ready)}
              >
                {me?.ready ? 'Attendez-moi' : 'Je suis prêt'}
              </button>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
