import { AnimatePresence, motion } from 'framer-motion';
import type { ClientGameView } from '@uno/shared';
import { COLOR_HEX, COLOR_LABEL } from '../lib/cards';
import type { PlayedCard } from '../store/store';
import { useAnchors } from './anchors';
import { Card } from './Card';
import { Motif } from './Motif';
import styles from './Table.module.css';

export interface TableProps {
  readonly view: ClientGameView;
  readonly discard: readonly PlayedCard[];
  readonly canDraw: boolean;
  readonly drawLabel: string;
  readonly onDraw: () => void;
}

export function Table({ view, discard, canDraw, drawLabel, onDraw }: TableProps) {
  const anchors = useAnchors();
  const color = view.top.activeColor;
  const meId = view.me.id;

  /** Where a card played by `playerId` comes from, relative to the discard pile. */
  const originFor = (playerId: string) => {
    const from = anchors.rect(`seat:${playerId}`);
    const to = anchors.rect('discard');
    if (!from || !to) return { x: 0, y: -120 };
    return {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
    };
  };

  return (
    <div className={styles.table}>
      <svg
        className={`${styles.direction} ${view.direction === -1 ? styles.counter : ''}`}
        viewBox="0 0 400 200"
        role="img"
        aria-label={view.direction === 1 ? 'On tourne vers la gauche' : 'On tourne vers la droite'}
      >
        <path fill="none" stroke="currentColor" strokeWidth="6" d="M44 168C14 124 14 76 40 38" />
        <path fill="currentColor" d="M54 18L52 52L26 36Z" />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          d="M356 32C386 76 386 124 360 162"
        />
        <path fill="currentColor" d="M346 182L348 148L374 164Z" />
      </svg>

      <button
        type="button"
        ref={anchors.ref('deck')}
        className={`${styles.drawStack} ${canDraw ? styles.drawable : ''}`}
        disabled={!canDraw}
        onClick={onDraw}
        aria-label={drawLabel}
      >
        {[2, 1, 0].map((depth) => (
          <span
            key={depth}
            className={styles.layer}
            style={{ transform: `translate(${depth * 2}px, ${depth * -2}px)` }}
          >
            <Card card={null} />
          </span>
        ))}
        <span className={`${styles.caption} ${canDraw ? styles.act : ''}`}>
          {canDraw ? drawLabel : `${view.drawPileCount} cartes`}
        </span>
      </button>

      <div className={styles.pile} ref={anchors.ref('discard')}>
        <div
          className={styles.napkin}
          style={{ background: color ? COLOR_HEX[color] : 'var(--paper)' }}
          aria-hidden="true"
        />
        <span className={styles.caption}>
          {color ? (
            <>
              <span className={styles.swatch} style={{ background: COLOR_HEX[color] }}>
                <Motif color={color} size={22} />
              </span>
              {COLOR_LABEL[color][0]?.toUpperCase()}
              {COLOR_LABEL[color].slice(1)}
            </>
          ) : null}
        </span>
        <AnimatePresence initial={false}>
          {discard.map((played, i) => {
            const fromMe = played.playerId === meId;
            const origin =
              played.playerId && !fromMe ? originFor(played.playerId) : { x: 0, y: -40 };
            return (
              <motion.div
                key={played.card.id}
                className={styles.discardCard}
                {...(fromMe ? { layoutId: `card-${played.card.id}` } : {})}
                initial={
                  fromMe
                    ? false
                    : { ...origin, scale: 0.6, opacity: 0, rotate: played.rotation - 40 }
                }
                animate={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: played.rotation }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                style={{ zIndex: i }}
              >
                <Card card={played.card} />
              </motion.div>
            );
          })}
        </AnimatePresence>
        <AnimatePresence>
          {view.drawStack.total > 0 ? (
            <motion.div
              key={view.drawStack.total}
              className={styles.penalty}
              role="status"
              aria-label={`Pénalité en cours : ${view.drawStack.total} cartes`}
              initial={{ scale: 2.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 16 }}
            >
              +{view.drawStack.total}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
