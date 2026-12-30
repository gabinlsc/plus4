import type { ReactNode } from 'react';
import type { CardColor } from '@uno/shared';

/**
 * Les quatre familles du jeu : tomate, citron, basilic, sardine. Chaque couleur a sa silhouette,
 * on la reconnaît donc aussi sans distinguer les couleurs. Dessins centrés sur (0, 0), environ 80 de large.
 */
const SHAPES: Record<CardColor, ReactNode> = {
  red: (
    <>
      <path
        fill="#F68A75"
        d="M0-22C14-33 40-25 40 4C40 28 19 37 0 35C-19 37-40 28-40 4C-40-25-14-33 0-22Z"
      />
      <path
        fill="none"
        stroke="#FCCFC5"
        strokeWidth="6"
        strokeLinecap="round"
        d="M-28 0C-28-10-22-15-15-16"
      />
      <path fill="#1B4F30" d="M0-20L-20-27L-8-32L-3-44L5-32L20-29L7-20L12-6L0-14L-11-6Z" />
    </>
  ),
  yellow: (
    <g transform="rotate(-18)">
      <path fill="#2F8450" d="M22-20C24-38 42-42 52-38C50-24 38-14 22-20Z" />
      <path
        fill="#FFF0A6"
        d="M-46 0C-38-4-33-10-29-16C-16-31 16-31 29-16C33-10 38-4 46 0C38 4 33 10 29 16C16 31-16 31-29 16C-33 10-38 4-46 0Z"
      />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        d="M-22-8C-18-14-12-17-5-18"
      />
    </g>
  ),
  green: (
    <>
      <path fill="none" stroke="#D3F0D5" strokeWidth="6" strokeLinecap="round" d="M0 6V38" />
      {[0, -78, 78].map((a) => (
        <g key={a} transform={`translate(0 10) rotate(${a})`}>
          <path fill="#A6DDAB" d="M0 0C-20-10-19-33 0-46C19-33 20-10 0 0Z" />
          <path
            fill="none"
            stroke="#2F8450"
            strokeWidth="3.5"
            strokeLinecap="round"
            d="M0-6V-33M0-16l-7-6M0-16l7-6"
          />
        </g>
      ))}
    </>
  ),
  blue: (
    <g transform="rotate(-24)">
      <path fill="#8FACEC" d="M22 0L46-19L39 0L46 19Z" />
      <path fill="#D5E0FA" d="M-44 2C-30-20 8-22 30 0C8 22-30 22-44 2Z" />
      <path fill="#8FACEC" d="M-44 2C-30-20 8-22 30 0C10-8-24-8-44 2Z" />
      <path
        fill="none"
        stroke="#2F55B5"
        strokeWidth="3"
        strokeLinecap="round"
        d="M-16-7C-12 0-12 6-16 12"
      />
      <circle cx="-29" cy="1" r="3.6" fill="#16213F" />
    </g>
  ),
};

/** À placer dans un `<svg>` déjà ouvert. */
export function MotifShape({ color }: { color: CardColor }) {
  return SHAPES[color];
}

/** Le même dessin, seul. */
export function Motif({ color, size = 24 }: { color: CardColor; size?: number }) {
  return (
    <svg viewBox="-52 -52 104 104" width={size} height={size} aria-hidden="true">
      {SHAPES[color]}
    </svg>
  );
}

/** Le chat du quartier, qui fait le joker. Assis sur (0, 0), environ 440 de haut. */
export function CatShape({ awake = false }: { awake?: boolean }) {
  return (
    <>
      <path
        d="M-90-30C-190-20-240-120-190-190"
        fill="none"
        stroke="#111"
        strokeWidth="34"
        strokeLinecap="round"
      />
      <path
        fill="#111"
        d="M-120 0C-140-150-90-250 0-250C90-250 140-150 120 0ZM-104-320L-96-436L-34-382ZM104-320L96-436L34-382Z"
      />
      <ellipse cy="-296" rx="116" ry="98" fill="#111" />
      {awake ? (
        <>
          <circle cx="-48" cy="-298" r="32" fill="#FFD84D" />
          <circle cx="48" cy="-298" r="32" fill="#FFD84D" />
          <ellipse cx="-48" cy="-298" rx="9" ry="25" fill="#111" />
          <ellipse cx="48" cy="-298" rx="9" ry="25" fill="#111" />
        </>
      ) : (
        <path
          fill="none"
          stroke="#FFD84D"
          strokeWidth="12"
          strokeLinecap="round"
          d="M-76-296q28 22 56 0M20-296q28 22 56 0"
        />
      )}
    </>
  );
}
