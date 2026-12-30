import { AnimatePresence, motion } from 'framer-motion';
import type { BotDifficulty, Emote, PublicPlayerState } from '@uno/shared';
import { useCountdown } from '../lib/useCountdown';
import { useAnchors } from './anchors';
import { Avatar } from './Avatar';
import { Card } from './Card';
import styles from './OpponentSeat.module.css';

export interface OpponentSeatProps {
  readonly seat: PublicPlayerState;
  readonly isCurrent: boolean;
  readonly turnDeadline: number | null;
  readonly turnSeconds: number | null;
  readonly autopilot: boolean;
  readonly level: BotDifficulty | undefined;
  readonly emote: { emote: Emote; seq: number } | undefined;
  readonly onCatch: (() => void) | undefined;
}

const MAX_FAN = 8;

/** Le temps qui reste au joueur en cours, sous son nom. */
function TimerBar({ deadline, total }: { deadline: number | null; total: number | null }) {
  const left = useCountdown(deadline);
  if (left === null || total === null) return null;
  return (
    <span className={styles.timer} role="img" aria-label={`${left} secondes restantes`}>
      <span
        className={left <= 5 ? styles.low : ''}
        style={{ width: `${Math.min(100, (left / total) * 100)}%` }}
      />
    </span>
  );
}

/** Un adversaire assis en face : son nom, sa tasse ou son robot, et ses cartes devant lui. */
export function OpponentSeat({
  seat,
  isCurrent,
  turnDeadline,
  turnSeconds,
  autopilot,
  level,
  emote,
  onCatch,
}: OpponentSeatProps) {
  const anchors = useAnchors();
  const shown = Math.min(seat.handCount, MAX_FAN);
  const away = !seat.connected && !seat.isBot;
  const note = autopilot
    ? 'Un robot joue pour lui'
    : away
      ? 'Hors ligne'
      : seat.score > 0
        ? `${seat.score} pts`
        : '';
  return (
    <div
      className={`${styles.seat} ${isCurrent ? styles.current : ''} ${away ? styles.away : ''}`}
      ref={anchors.ref(`seat:${seat.id}`)}
    >
      <AnimatePresence>
        {emote ? (
          <motion.div
            key={emote.seq}
            className={styles.emote}
            initial={{ opacity: 0, y: 10, scale: 0.6 }}
            animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -10], scale: [0.6, 1.1, 1, 1] }}
            transition={{ duration: 2.4, times: [0, 0.12, 0.8, 1] }}
          >
            {emote.emote}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {note ? <span className={styles.note}>{note}</span> : null}
      <span className={styles.name}>
        {isCurrent ? (
          <motion.span
            className={styles.turn}
            layoutId="turn"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        ) : null}
        <span>{seat.name}</span>
        {isCurrent ? <TimerBar deadline={turnDeadline} total={turnSeconds} /> : null}
      </span>

      <div className={styles.body}>
        <Avatar name={seat.name} isBot={seat.isBot} level={level} size="100%" />
      </div>

      <div className={styles.fan} role="group" aria-label={`${seat.handCount} cartes`}>
        <AnimatePresence initial={false}>
          {Array.from({ length: shown }, (_, i) => (
            <motion.div
              key={i}
              className={styles.fanCard}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1, rotate: (i - (shown - 1) / 2) * 5 }}
              exit={{ y: 10, opacity: 0 }}
            >
              <Card card={null} />
            </motion.div>
          ))}
        </AnimatePresence>
        <motion.span
          key={seat.handCount}
          className={styles.count}
          initial={{ scale: 1.5 }}
          animate={{ scale: 1 }}
        >
          {seat.handCount}
        </motion.span>
      </div>

      <AnimatePresence>
        {onCatch ? (
          <motion.button
            type="button"
            className={styles.catch}
            onClick={onCatch}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            Contre !
          </motion.button>
        ) : seat.handCount === 1 && seat.uno.declared ? (
          <motion.span
            className={styles.uno}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            Dernière !
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
