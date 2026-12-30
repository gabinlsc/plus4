import { motion } from 'framer-motion';
import { CARD_COLORS, type BotDifficulty, type ClientGameView } from '@uno/shared';
import ui from '../styles/ui.module.css';
import { Avatar } from './Avatar';
import { Modal } from './Modal';
import modal from './Modal.module.css';
import { Motif } from './Motif';

/** Tu as gagné : il pleut des tomates, des citrons, du basilic et des sardines. */
function Shower() {
  return (
    <div
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 60 }}
      aria-hidden="true"
    >
      {Array.from({ length: 28 }, (_, i) => (
        <motion.span
          key={i}
          style={{ position: 'absolute', top: -70, left: `${(i * 37) % 97}%` }}
          initial={{ y: 0, rotate: (i * 47) % 360 }}
          animate={{ y: '125vh', rotate: ((i * 47) % 360) + (i % 2 ? 260 : -260) }}
          transition={{ duration: 2.2 + (i % 7) * 0.25, delay: (i % 12) * 0.09, ease: 'easeIn' }}
        >
          <Motif color={CARD_COLORS[i % 4] ?? 'red'} size={44 + (i % 3) * 12} />
        </motion.span>
      ))}
    </div>
  );
}

export interface ResultsProps {
  readonly view: ClientGameView;
  readonly isHost: boolean;
  readonly levelOf: (id: string) => BotDifficulty | undefined;
  readonly onRematch: () => void;
  readonly onLeave: () => void;
}

export function Results({ view, isHost, levelOf, onRematch, onLeave }: ResultsProps) {
  const { phase } = view;
  if (phase.type !== 'ROUND_OVER' && phase.type !== 'GAME_OVER') return null;
  const winner = view.seats.find((s) => s.id === phase.winnerId);
  const iWon = phase.winnerId === view.me.id;
  const ranking = [...view.seats].sort((a, b) => b.score - a.score);
  const final = phase.type === 'GAME_OVER';
  const pointsMode = view.settings.scoring.mode === 'points';

  return (
    <>
      {iWon ? <Shower /> : null}
      <Modal
        title={
          iWon
            ? final
              ? 'Victoire !'
              : 'Manche gagnée !'
            : `${winner?.name ?? '?'} gagne ${final ? 'la partie' : 'la manche'}`
        }
      >
        <p>
          {phase.type === 'ROUND_OVER'
            ? `+${phase.points} points. Manche suivante dans quelques secondes…`
            : pointsMode
              ? 'Fin de la partie.'
              : iWon
                ? 'Bien joué !'
                : 'Retente ta chance !'}
        </p>
        {pointsMode || final ? (
          <div className={modal.targets}>
            {ranking.map((s, i) => (
              <div
                key={s.id}
                className={`${modal.target} ${s.id === phase.winnerId ? modal.first : ''}`}
              >
                <strong style={{ width: 20 }}>{i + 1}</strong>
                <Avatar name={s.name} isBot={s.isBot} level={levelOf(s.id)} size={44} />
                <span className={modal.targetName}>
                  {s.name}
                  {s.id === view.me.id ? ' (toi)' : ''}
                </span>
                <strong>{s.score} pts</strong>
              </div>
            ))}
          </div>
        ) : null}
        {final ? (
          <div className={modal.actions}>
            {isHost ? (
              <button type="button" className={`${ui.button} ${ui.primary}`} onClick={onRematch}>
                Rejouer
              </button>
            ) : (
              <span className={ui.muted}>L’hôte peut relancer une partie.</span>
            )}
            <button type="button" className={ui.button} onClick={onLeave}>
              Quitter
            </button>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
