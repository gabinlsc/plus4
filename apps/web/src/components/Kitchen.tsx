import styles from './Kitchen.module.css';
import { CatShape } from './Motif';

/** Le fond de la cuisine : la lampe et la fenêtre, avec le chat sur le rebord. Purement décoratif. */
export function Kitchen({ calm = false }: { calm?: boolean }) {
  return (
    <div className={`${styles.kitchen} ${calm ? styles.calm : ''}`} aria-hidden="true">
      <svg className={styles.lamp} viewBox="0 0 900 600" preserveAspectRatio="xMidYMin meet">
        <path fill="#FFE6A8" fillOpacity=".09" d="M380 138H520L860 600H40Z" />
        <path stroke="#121B38" strokeWidth="4" d="M450 0V74" />
        <path fill="#FFE6A8" d="M418 136a32 24 0 0 0 64 0Z" />
        <path fill="#B4452C" d="M432 70H468L526 138H374Z" />
      </svg>
      <svg className={styles.window} viewBox="0 0 230 250">
        <path fill="#121B38" d="M10 0H220V214H10Z" />
        <path fill="#4B63A3" d="M22 12H110V202H22ZM120 12H208V202H120Z" />
        <circle cx="168" cy="58" r="22" fill="#FFE6A8" />
        <path fill="#FFE6A8" d="M46 44h5v5h-5zM86 88h4v4h-4zM62 128h4v4h-4zM138 116h4v4h-4z" />
        <path fill="#6F82B0" d="M0 212H230V228H0Z" />
        <g transform="translate(74 213) scale(.27)">
          <CatShape />
        </g>
      </svg>
    </div>
  );
}
