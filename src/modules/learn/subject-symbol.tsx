import { lessonIcons } from './lesson-icons'

export function SubjectSymbol({ subject }: { subject: string }) {
  const Icon = lessonIcons[subject]
  if (Icon)
    return (
      <Icon
        className="learn-row-icon learn-lesson-icon"
        aria-hidden="true"
        strokeWidth={1.25}
      />
    )
  return (
    <svg
      className="learn-row-icon"
      viewBox="0 0 64 64"
      aria-hidden="true"
      fill="none"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {symbols[subject] ?? (
        <path d="M8 12h48v40H8zM32 12v40" stroke="currentColor" />
      )}
    </svg>
  )
}

const blue = 'currentColor'
const teal = 'var(--learn-teal)'
const gold = 'var(--learn-amber)'
const violet = 'var(--learn-violet)'

function Atom({ scale = 1 }) {
  return (
    <g transform={`translate(32 32) scale(${scale})`}>
      {[0, 60, 120].map((turn) => (
        <ellipse
          key={turn}
          rx="28"
          ry="10"
          transform={`rotate(${turn})`}
          stroke={blue}
        />
      ))}
      <circle r="4" fill={teal} />
    </g>
  )
}

const symbols: Record<string, React.ReactNode> = {
  robotics: (
    <>
      <path d="M32 17V9M8 28v13m48-13v13" stroke={teal} />
      <rect x="13" y="17" width="38" height="34" rx="9" stroke={blue} />
      <path d="M26 42h12" stroke={gold} />
      <g fill={teal}>
        <circle cx="24" cy="31" r="3.5" />
        <circle cx="40" cy="31" r="3.5" />
      </g>
      <circle cx="32" cy="8" r="4" fill={gold} />
    </>
  ),
  resources: (
    <>
      <path d="M5 51h54M9 11h10v36H9zM9 19h10" stroke={blue} />
      <path d="M23 16h10v31H23zM23 38h10" stroke={teal} />
      <path d="m37 14 10-3 10 33-10 3zM40 23l10-3" stroke={gold} />
    </>
  ),
  'machine-learning': (
    <>
      <path d="M7 47 51 9" stroke={violet} strokeDasharray="5 6" />
      <path d="M8 16h8v8H8zM23 7h8v8h-8z" stroke={blue} />
      <g fill={teal}>
        <circle cx="30" cy="48" r="5" />
        <circle cx="49" cy="29" r="5" />
        <circle cx="51" cy="51" r="5" />
      </g>
    </>
  ),
  'neural-networks': (
    <>
      <path
        d="M10 19 32 9 54 32 32 55 10 45 32 32 10 19M10 45 32 9M10 19 32 55M32 32H54"
        stroke={blue}
        strokeWidth="1.8"
      />
      {[
        [10, 19],
        [10, 45],
        [32, 9],
        [32, 32],
        [32, 55],
        [54, 32],
      ].map(([x, y]) => (
        <circle
          key={x + '-' + y}
          cx={x}
          cy={y}
          r="5"
          fill={x === 54 ? gold : teal}
        />
      ))}
    </>
  ),
  'neural-networks-with-python': (
    <>
      <rect x="7" y="7" width="50" height="50" rx="8" stroke={blue} />
      {[0, 1, 2, 3, 7, 10, 13, 17].map((n) => (
        <rect
          key={n}
          x={17 + (n % 4) * 8}
          y={13 + Math.floor(n / 4) * 8}
          width="6"
          height="6"
          rx="1"
          fill={n === 17 ? gold : teal}
        />
      ))}
    </>
  ),
  'deep-learning': (
    <>
      {[40, 27, 14].map((y, i) => (
        <path
          key={y}
          d={`M6 ${y + 4}l26-11 26 11-26 12Z`}
          stroke={[violet, blue, teal][i]}
          fill="var(--color-canvas)"
        />
      ))}
    </>
  ),
  'software-engineering': (
    <>
      <path d="M5 17h42m-6-6 6 6-6 6M59 47H17m6-6-6 6 6 6" stroke={blue} />
      {[9, 22, 35, 48].map((x) => (
        <rect
          key={x}
          x={x}
          y="28"
          width="7"
          height="8"
          rx="1"
          fill={x === 48 ? gold : teal}
        />
      ))}
    </>
  ),
  'frontend-and-mobile': (
    <>
      <path d="M32 47H6V10H50V18M6 20H32M12 15h1m5 0h1" stroke={blue} />
      <rect x="38" y="24" width="20" height="31" rx="4" stroke={teal} />
      <path d="M46 49h4" stroke={gold} />
    </>
  ),
  'frontend-and-mobile/react': <Atom />,
  'frontend-and-mobile/react-native': (
    <>
      <rect x="13" y="4" width="38" height="56" rx="6" stroke={teal} />
      <Atom scale={0.54} />
      <path d="M29 53h6" stroke={gold} />
    </>
  ),
  'backend-services': (
    <>
      {[8, 26, 44].map((y) => (
        <g key={y}>
          <rect x="7" y={y} width="50" height="13" rx="3" stroke={blue} />
          <path d={`M14 ${y + 6.5}h10`} stroke={teal} />
          <circle cx="48" cy={y + 6.5} r="2" fill={gold} />
        </g>
      ))}
    </>
  ),
  'backend-services/node-and-hono': (
    <>
      <path d="M32 5 56 18V46L32 59 8 46V18Z" stroke={teal} />
      <path d="M18 38h9l5-16 5 16h9" stroke={blue} />
      <circle cx="32" cy="22" r="4" fill={gold} />
    </>
  ),
  'backend-services/python-and-fastapi': (
    <>
      <path d="M36 5 13 36h17l-2 23 23-32H34Z" stroke={teal} />
      <path d="M7 14h12M6 22h7M45 50h12m-5-8h6" stroke={blue} />
    </>
  ),
  'applied-ai': (
    <>
      <rect x="13" y="13" width="38" height="38" rx="7" stroke={blue} />
      <path
        d="M24 6v7m16-7v7M24 51v7m16-7v7M6 24h7m-7 16h7m38-16h7m-7 16h7"
        stroke={blue}
      />
      <path
        d="M32 19Q33 31 45 32Q33 33 32 45Q31 33 19 32Q31 31 32 19"
        fill={teal}
      />
    </>
  ),
  'applied-ai/ai-engineering': (
    <>
      <path d="M8 12h48L38 33v15l-12 6V33Z" stroke={blue} />
      <path d="M21 21h22m-15 7h8" stroke={teal} />
      <circle cx="49" cy="45" r="5" fill={gold} />
    </>
  ),
  'applied-ai/langchain-and-langgraph': (
    <>
      <path d="M12 32 32 12 52 32 32 52 12 32H52" stroke={blue} />
      {[12, 52].map((y) => (
        <rect
          key={y}
          x="27"
          y={y - 5}
          width="10"
          height="10"
          rx="2"
          fill={teal}
        />
      ))}
      {[12, 52].map((x) => (
        <circle key={x} cx={x} cy="32" r="6" fill={gold} />
      ))}
    </>
  ),
  'animation-and-physics': (
    <>
      <path d="M9 49Q32 -17 55 42" stroke={teal} strokeDasharray="2 6" />
      <path d="M9 49 34 25m-13 1 13-1-1 13" stroke={blue} />
      <circle cx="54" cy="43" r="6" fill={gold} />
      <circle cx="9" cy="49" r="4" fill={blue} />
    </>
  ),
  'motion-in-typescript': (
    <>
      <path d="M5 39C18 39 15 15 30 15s9 32 26 32" stroke={blue} />
      <circle cx="29" cy="15" r="5" fill={teal} />
      <circle cx="55" cy="47" r="6" fill={gold} />
    </>
  ),
  simulation: (
    <>
      <path d="M5 13h54M32 13v6l-9 4 18 6-18 6 9 4v4" stroke={blue} />
      <circle cx="32" cy="51" r="8" stroke={teal} />
      <circle cx="32" cy="51" r="3" fill={gold} />
    </>
  ),
  graphics: (
    <>
      <path
        d="M10 18 32 6 54 18v28L32 58 10 46ZM10 18 32 31 54 18M32 31V58"
        stroke={blue}
      />
      <path
        d="M10 46 32 31M32 6V31L54 46"
        stroke={teal}
        strokeDasharray="3 5"
      />
    </>
  ),
  'spatial-simulation': (
    <>
      <path d="M5 32 32 16 59 32 32 48ZM5 41 32 57 59 41" stroke={blue} />
      <path d="M18 39 32 31 45 39M32 31V14" stroke={teal} />
      <circle cx="32" cy="11" r="6" fill={gold} />
    </>
  ),
  'advanced-graphics': (
    <>
      <path
        d="M6 49 22 9 56 17 45 55ZM6 49 35 29 22 9M35 29 56 17M35 29 45 55"
        stroke={violet}
      />
      <path d="M22 9 35 29 56 17Z" fill={teal} />
      <circle cx="35" cy="29" r="4" fill={gold} />
    </>
  ),
}
