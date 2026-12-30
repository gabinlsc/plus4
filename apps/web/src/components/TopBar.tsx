import type { ReactNode } from 'react';
import styles from './TopBar.module.css';

/** Haut de l'écran : le logo de glsc.fr, qui ramène à la salle de jeux ou fait quitter la partie. */
export function TopBar({ onLeave, children }: { onLeave?: () => void; children?: ReactNode }) {
  const logo = <img src="/favicon.svg?v=2" alt="" width="36" height="36" />;
  return (
    <nav className={styles.bar} aria-label="Navigation">
      {onLeave ? (
        <button type="button" className={styles.back} onClick={onLeave}>
          {logo}
          Quitter
        </button>
      ) : (
        <a className={styles.back} href="https://games.glsc.fr">
          {logo}
          Salle de jeux
        </a>
      )}
      {children}
    </nav>
  );
}
