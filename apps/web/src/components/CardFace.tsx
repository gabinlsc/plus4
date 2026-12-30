import { useId } from 'react';
import { CARD_COLORS, type Card, type CardColor } from '@uno/shared';
import { COLOR_HEX } from '../lib/cards';
import { CatShape, MotifShape } from './Motif';

const NIGHT = '#16213F';
const FONT = "'Onest', system-ui, sans-serif";

/** Coin haut gauche : la partie qui reste visible quand les cartes se chevauchent. */
function Index({ card, ink }: { card: Card; ink: string }) {
  const line = { fill: 'none', stroke: ink, strokeWidth: 7 } as const;
  switch (card.value) {
    case 'skip': // on saute par-dessus quelqu'un
      return (
        <>
          <path {...line} d="M13 47C13 17 45 13 47 34" />
          <path fill={ink} d="M34 32H60L47 49Z" />
          <circle cx="30" cy="45" r="6" fill={ink} />
        </>
      );
    case 'reverse':
      return (
        <>
          <path {...line} d="M10 24H40M54 44H24" />
          <path fill={ink} d="M38 11L55 24L38 37ZM26 31L9 44L26 57Z" />
        </>
      );
    case 'wild':
      return (
        <>
          {CARD_COLORS.map((c, i) => (
            <rect
              key={c}
              x={11 + (i % 2) * 21}
              y={13 + (i > 1 ? 21 : 0)}
              width={18}
              height={18}
              rx={4}
              fill={COLOR_HEX[c]}
            />
          ))}
        </>
      );
    default: {
      const text =
        card.value === 'draw2' ? '+2' : card.value === 'wild_draw4' ? '+4' : String(card.value);
      return (
        <text
          x={typeof card.value === 'number' ? 10 : 7}
          y={55}
          fontFamily={FONT}
          fontSize={typeof card.value === 'number' ? 62 : 48}
          fontWeight={800}
          letterSpacing={-2}
          fill={ink}
          textDecoration={card.value === 6 || card.value === 9 ? 'underline' : undefined}
        >
          {text}
        </text>
      );
    }
  }
}

/** Une sardine croquée : il reste l'arête. */
function FishBone() {
  return (
    <g transform="rotate(-24)" fill="none" stroke="#D5E0FA" strokeWidth="5" strokeLinecap="round">
      <path d="M-18 0H28M-8-11V11M3-13V13M14-10V10" />
      <path fill="#D5E0FA" stroke="none" d="M-46 2C-38-13-26-17-18-15V15C-28 16-39 12-46 2Z" />
      <path fill="#8FACEC" stroke="none" d="M22 0L46-19L39 0L46 19Z" />
      <circle cx="-31" cy="-1" r="3.6" fill="#16213F" stroke="none" />
    </g>
  );
}

/** Le dessin raconte l'action : croqué = on saute ce tour, tête-bêche = on repart dans l'autre sens, deux = +2. */
function Picture({ color, value }: { color: CardColor; value: Card['value'] }) {
  const motif = <MotifShape color={color} />;
  if (value === 'reverse' || value === 'draw2')
    return (
      <>
        <g transform="translate(34 86) scale(.62)">{motif}</g>
        <g transform={`translate(66 121) scale(.62) ${value === 'reverse' ? 'rotate(180)' : ''}`}>
          {motif}
        </g>
      </>
    );
  return (
    <g transform="translate(51 106) scale(.9)">
      {value === 'skip' && color === 'blue' ? <FishBone /> : motif}
      {value === 'skip' && color !== 'blue' ? (
        <g fill={COLOR_HEX[color]}>
          <circle cx="20" cy="-32" r="15" />
          <circle cx="36" cy="-15" r="14" />
          <circle cx="42" cy="6" r="11" />
        </g>
      ) : null}
    </g>
  );
}

/** Une carte, dessinée sur 100 × 150 : aplat de couleur, grand chiffre en coin, un ingrédient. */
export function CardFace({ card }: { card: Card }) {
  const clip = useId();
  if (card.kind === 'wild')
    return (
      <svg viewBox="0 0 100 150" width="100%" height="100%" aria-hidden="true">
        <clipPath id={clip}>
          <rect width="100" height="150" rx="10" />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <rect width="100" height="150" fill={NIGHT} />
          <circle cx="54" cy="116" r="45" fill="#FFE6A8" />
          <g transform="translate(56 152) scale(.195)">
            <CatShape awake={card.value === 'wild_draw4'} />
          </g>
          {card.value === 'wild_draw4'
            ? CARD_COLORS.map((c, i) => (
                <rect
                  key={c}
                  x={71 + (i % 2) * 11}
                  y={13 + (i > 1 ? 11 : 0)}
                  width={9}
                  height={9}
                  rx={2}
                  fill={COLOR_HEX[c]}
                />
              ))
            : null}
          <Index card={card} ink="#fff" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 100 150" width="100%" height="100%" aria-hidden="true">
      <rect width="100" height="150" rx="10" fill={COLOR_HEX[card.color]} />
      <Picture color={card.color} value={card.value} />
      <Index card={card} ink={card.color === 'yellow' ? NIGHT : '#fff'} />
    </svg>
  );
}

/** Dos des cartes : un torchon à carreaux. */
export function CardBackFace() {
  const id = useId();
  return (
    <svg viewBox="0 0 100 150" width="100%" height="100%" aria-hidden="true">
      <pattern id={id} width="21" height="21" patternUnits="userSpaceOnUse" x="8" y="7.5">
        <path fill="#B4452C" fillOpacity=".5" d="M0 0H10.5V21H0Z" />
        <path fill="#B4452C" fillOpacity=".5" d="M0 0H21V10.5H0Z" />
      </pattern>
      <rect width="100" height="150" rx="10" fill="#fff" />
      <rect x="7" y="7" width="86" height="136" rx="5" fill={`url(#${id})`} />
    </svg>
  );
}
