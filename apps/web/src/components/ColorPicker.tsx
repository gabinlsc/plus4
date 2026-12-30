import { CARD_COLORS, type CardColor } from '@uno/shared';
import { COLOR_HEX, COLOR_LABEL } from '../lib/cards';
import ui from '../styles/ui.module.css';
import { Motif } from './Motif';
import { Modal } from './Modal';
import styles from './Modal.module.css';

export function ColorPicker({
  onPick,
  onCancel,
}: {
  onPick: (c: CardColor) => void;
  onCancel?: () => void;
}) {
  return (
    <Modal title="Choisis une couleur">
      <p>La couleur que les autres devront suivre.</p>
      <div className={styles.colors}>
        {CARD_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            className={styles.color}
            style={{
              background: COLOR_HEX[color],
              color: color === 'yellow' ? 'var(--ink)' : '#fff',
            }}
            onClick={() => onPick(color)}
          >
            <Motif color={color} size={64} />
            <span className={styles.colorLabel}>{COLOR_LABEL[color]}</span>
          </button>
        ))}
      </div>
      {onCancel ? (
        <button type="button" className={`${ui.button} ${styles.cancel}`} onClick={onCancel}>
          Annuler
        </button>
      ) : null}
    </Modal>
  );
}
