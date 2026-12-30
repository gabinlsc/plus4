import type { ReactNode } from 'react';
import type { BotDifficulty } from '@uno/shared';

const MUGS = ['#f0b429', '#8fd0a5', '#f0967f', '#9dbdf0', '#ffe6a8', '#c9b6ee'];
const INK = '#16213f';
/** Poignées et couvercles : lisibles sur le mur bleu comme sur le papier. */
const GRIP = '#6f82b0';

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 33 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Le regard dit le niveau : endormi, attentif, ou les sourcils froncés. */
function Eyes({
  x,
  y,
  mood,
  fill = INK,
}: {
  x: number;
  y: number;
  mood: BotDifficulty;
  fill?: string;
}) {
  const line = { fill: 'none', stroke: fill, strokeWidth: 3.4, strokeLinecap: 'round' } as const;
  if (mood === 'easy')
    return <path {...line} d={`M${x - 16} ${y}q5 5 10 0M${x + 6} ${y}q5 5 10 0`} />;
  return (
    <>
      <circle cx={x - 10} cy={y} r="4.6" fill={fill} />
      <circle cx={x + 10} cy={y} r="4.6" fill={fill} />
      {mood === 'hard' ? (
        <path
          {...line}
          d={`M${x - 17} ${y - 11}L${x - 5} ${y - 6}M${x + 17} ${y - 11}L${x + 5} ${y - 6}`}
        />
      ) : null}
    </>
  );
}

/** Les bots sont des robots de cuisine. */
const ROBOTS: readonly ((mood: BotDifficulty) => ReactNode)[] = [
  // grille-pain
  (mood) => (
    <>
      <path fill="#E2AC66" d="M26 40V20q0-8 8-8h7q8 0 8 8v20zM53 40V24q0-8 8-8h7q8 0 8 8v16z" />
      <path fill={GRIP} d="M18 86h64v10H18zM86 52h9v8h-9z" />
      <rect x="11" y="34" width="78" height="56" rx="15" fill="#E8674F" />
      <path fill="#fff" fillOpacity=".35" d="M22 42h56v5H22z" />
      <Eyes x={50} y={65} mood={mood} />
    </>
  ),
  // cafetière italienne
  (mood) => (
    <>
      <path fill="none" stroke={GRIP} strokeWidth="9" d="M68 32h18v28" />
      <circle cx="50" cy="13" r="6" fill={GRIP} />
      <path fill="#93A5BE" d="M36 18h28l9 10H27z" />
      <path fill="#C3CFDF" d="M27 28h46l-9 30H36zM28 30L13 28l19 20z" />
      <path fill={INK} d="M35 58h30v6H35z" />
      <path fill="#A9B8CD" d="M36 64h28l11 32H25z" />
      <Eyes x={50} y={43} mood={mood} />
    </>
  ),
  // bouilloire
  (mood) => (
    <>
      <path fill="none" stroke={GRIP} strokeWidth="8" d="M26 50C22 10 78 10 74 50" />
      <path fill="#2F8450" d="M76 62l16-18 7 6-13 32z" />
      <path fill="#46A86B" d="M12 96C8 62 24 40 50 40s42 22 38 56z" />
      <path fill={GRIP} d="M43 33h14v8H43z" />
      <Eyes x={50} y={70} mood={mood} />
    </>
  ),
  // mixeur
  (mood) => (
    <>
      <path fill={GRIP} d="M27 4h46v8H27z" />
      <path fill="#DCE7F3" d="M29 12h42l-6 48H35z" />
      <path fill="#F39A3D" d="M32 32h36l-3 28H35z" />
      <path fill="#7FA0E6" d="M31 60h38l9 36H22z" />
      <Eyes x={50} y={78} mood={mood} />
    </>
  ),
  // micro-ondes
  (mood) => (
    <>
      <path fill={GRIP} d="M14 88h14v8H14zM72 88h14v8H72z" />
      <rect x="3" y="34" width="94" height="58" rx="8" fill="#F0B429" />
      <rect x="11" y="42" width="56" height="42" rx="5" fill={INK} />
      <path fill={INK} d="M75 44h14v9H75zM75 60h14v5H75zM75 70h14v5H75z" />
      <Eyes x={39} y={64} mood={mood} fill="#FFE6A8" />
    </>
  ),
];

/** Noms donnés par le serveur, dans l'ordre des dessins ci-dessus. */
const ROBOT_NAMES = ['Grille-pain', 'Cafetière', 'Bouilloire', 'Mixeur', 'Micro-ondes'];

export interface AvatarProps {
  readonly name: string;
  readonly isBot?: boolean;
  readonly level?: BotDifficulty | undefined;
  /** Force un robot précis (accueil : une place, un robot). */
  readonly robot?: number;
  readonly size?: number | string;
}

/** Chaque personne a sa tasse à ses initiales, chaque bot est un robot de cuisine. */
export function Avatar({ name, isBot = false, level = 'normal', robot, size = 44 }: AvatarProps) {
  const known = ROBOT_NAMES.indexOf(name);
  const index = robot ?? (known >= 0 ? known : hash(name));
  const initials = name
    .trim()
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const mug = MUGS[hash(name) % MUGS.length];
  return (
    <svg
      viewBox="0 0 100 100"
      style={{ width: size, aspectRatio: 1, flex: 'none', display: 'block' }}
      aria-hidden="true"
    >
      {isBot ? (
        ROBOTS[index % ROBOTS.length]?.(level)
      ) : (
        <>
          <path
            fill="none"
            stroke="#fff"
            strokeOpacity=".55"
            strokeWidth="4"
            strokeLinecap="round"
            d="M34 20c-6-6 6-9 0-16M52 20c-6-6 6-9 0-16"
          />
          <path
            fill="none"
            stroke={mug}
            strokeWidth="9"
            d="M70 44h7a12 12 0 0 1 12 12v5a12 12 0 0 1-12 12h-7"
          />
          <path fill={mug} d="M12 28h62v54q0 14-14 14H26q-14 0-14-14z" />
          <path fill="#fff" fillOpacity=".4" d="M12 28h62v7H12z" />
          <text
            x="43"
            y="75"
            textAnchor="middle"
            fontFamily="'Onest', system-ui, sans-serif"
            fontSize="30"
            fontWeight="800"
            fill={INK}
          >
            {initials}
          </text>
        </>
      )}
    </svg>
  );
}
