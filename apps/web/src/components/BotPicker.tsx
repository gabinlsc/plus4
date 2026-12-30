import { AnimatePresence, motion } from 'framer-motion';
import { LIMITS, type BotDifficulty } from '@uno/shared';
import ui from '../styles/ui.module.css';
import { Avatar } from './Avatar';
import styles from './BotPicker.module.css';
import { Chair } from './Chair';

export const LEVEL_LABEL: Record<BotDifficulty, string> = {
  easy: 'Facile',
  normal: 'Normal',
  hard: 'Difficile',
};
export const LEVELS: readonly BotDifficulty[] = ['easy', 'normal', 'hard'];

const PRESET_LABEL: Record<BotDifficulty, string> = {
  easy: 'Tranquille',
  normal: 'Équilibré',
  hard: 'Corsé',
};
const NEXT: Record<BotDifficulty, BotDifficulty> = { easy: 'normal', normal: 'hard', hard: 'easy' };

export interface BotPickerProps {
  readonly bots: readonly BotDifficulty[];
  readonly onChange: (bots: BotDifficulty[]) => void;
}

/** Les robots assis en face de toi : on en touche un pour changer son niveau, une chaise vide pour en ajouter un. */
export function BotPicker({ bots, onChange }: BotPickerProps) {
  const allSame = bots.every((b) => b === bots[0]);
  return (
    <div className={styles.picker}>
      <div className={ui.segmented} role="group" aria-label="Niveau de toute la table">
        {LEVELS.map((level) => {
          const active = allSame && bots[0] === level;
          return (
            <button
              key={level}
              type="button"
              aria-pressed={active}
              className={`${ui.segment} ${active ? ui.segmentActive : ''}`}
              onClick={() => onChange(bots.map(() => level))}
            >
              {PRESET_LABEL[level]}
            </button>
          );
        })}
      </div>

      <div className={styles.row}>
        {Array.from({ length: LIMITS.maxBots }, (_, i) => {
          const level = bots[i];
          return (
            <div key={i} className={styles.place}>
              <AnimatePresence mode="popLayout" initial={false}>
                {level ? (
                  <motion.div
                    key="bot"
                    className={styles.seated}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                  >
                    {bots.length > 1 ? (
                      <button
                        type="button"
                        className={styles.remove}
                        aria-label={`Retirer le bot ${i + 1}`}
                        onClick={() => onChange(bots.filter((_, j) => j !== i))}
                      >
                        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                          <path stroke="currentColor" strokeWidth="3" d="m5 5 14 14M19 5 5 19" />
                        </svg>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className={styles.bot}
                      aria-label={`Bot ${i + 1} : ${LEVEL_LABEL[level]}. Changer de niveau`}
                      onClick={() => onChange(bots.map((b, j) => (j === i ? NEXT[b] : b)))}
                    >
                      <span>{LEVEL_LABEL[level]}</span>
                      <Avatar name="" isBot robot={i} level={level} size="100%" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="empty"
                    type="button"
                    className={styles.empty}
                    aria-label="Ajouter un bot"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    disabled={i !== bots.length}
                    onClick={() => onChange([...bots, bots[bots.length - 1] ?? 'normal'])}
                  >
                    <span>{i === bots.length ? 'Ajouter' : 'Libre'}</span>
                    <Chair />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
