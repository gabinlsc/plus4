import { MotifShape } from './Motif';
import styles from './TableDecor.module.css';

/** Ce qui traîne sur la nappe quand l'écran est assez large : un saladier et une boîte de sardines, vus de haut. */
export function TableDecor() {
  return (
    <div className={styles.decor} aria-hidden="true">
      <svg viewBox="0 0 240 240">
        <circle cx="120" cy="120" r="116" fill="#2F4486" />
        <circle cx="120" cy="120" r="100" fill="#22325F" />
        <g transform="translate(86 92) scale(1.05)">
          <MotifShape color="red" />
        </g>
        <g transform="translate(152 96) rotate(24) scale(.95)">
          <MotifShape color="yellow" />
        </g>
        <g transform="translate(152 158) rotate(20) scale(.9)">
          <MotifShape color="red" />
        </g>
        <g transform="translate(88 156) rotate(-40) scale(.9)">
          <MotifShape color="yellow" />
        </g>
      </svg>
      <svg viewBox="0 0 240 240">
        <g transform="rotate(10 120 120)">
          <rect x="14" y="50" width="212" height="140" rx="34" fill="#9AA6B8" />
          <rect x="26" y="62" width="188" height="116" rx="24" fill="#C98A1B" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(120 ${86 + i * 34}) scale(1.75 .95) rotate(24)`}>
              <MotifShape color="blue" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
