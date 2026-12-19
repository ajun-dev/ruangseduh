import type { JSX } from 'react';
import type { IllustrationKey } from '@/domain/types';

export interface MenuIllustrationProps {
  readonly illustrationKey: IllustrationKey;
  readonly className?: string;
}

function renderArtwork(key: IllustrationKey): JSX.Element {
  switch (key) {
    case 'iced_latte':
      return (
        <g>
          <path
            d="M40 24h40l-5 66a4 4 0 0 1-4 4H49a4 4 0 0 1-4-4L40 24Z"
            fill="#F3EDE3"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path d="M43 56h34l-2.5 34H45.5L43 56Z" fill="#C99B6B" />
          <path d="M45 76h30l-1 14H46l-1-14Z" fill="#7C3A1D" />
          <rect
            x="48"
            y="34"
            width="10"
            height="10"
            rx="2"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="1.5"
          />
          <rect
            x="62"
            y="38"
            width="10"
            height="10"
            rx="2"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="1.5"
          />
          <path d="M68 14l-6 58" stroke="#8C3F1E" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'hot_latte':
      return (
        <g>
          <path
            d="M30 46h52v22a22 22 0 0 1-22 22h-8a22 22 0 0 1-22-22V46Z"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path d="M82 52h8a8 8 0 0 1 0 16h-8" fill="none" stroke="#1F1915" strokeWidth="2" />
          <ellipse
            cx="56"
            cy="46"
            rx="26"
            ry="6"
            fill="#C68B59"
            stroke="#1F1915"
            strokeWidth="1.8"
          />
          <path d="M49 46c3-3 11-3 14 0-3 3-11 3-14 0Z" fill="#FAF7F2" />
          <path d="M26 94h60" stroke="#1F1915" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M46 28c0-6 5-6 5-12M60 30c0-6 5-6 5-12"
            stroke="#8C3F1E"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
    case 'espresso_black':
      return (
        <g>
          <path
            d="M34 42h44v26a18 18 0 0 1-18 18h-8a18 18 0 0 1-18-18V42Z"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path d="M78 48h8a7 7 0 0 1 0 14h-8" fill="none" stroke="#1F1915" strokeWidth="2" />
          <ellipse
            cx="56"
            cy="42"
            rx="22"
            ry="5"
            fill="#2F211B"
            stroke="#1F1915"
            strokeWidth="1.8"
          />
          <path d="M32 92h48" stroke="#1F1915" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M50 26c0-5 4-5 4-10M62 28c0-5 4-5 4-10"
            stroke="#8C3F1E"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
    case 'piccolo_glass':
      return (
        <g>
          <path
            d="M42 36h36l-4 50a4 4 0 0 1-4 4H50a4 4 0 0 1-4-4l-4-50Z"
            fill="#FAF7F2"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path d="M44 50h32l-3 36H47l-3-36Z" fill="#D9B896" />
          <path d="M46 68h28l-1.5 18h-25L46 68Z" fill="#8C3F1E" />
          <path
            d="M52 24c0-4 4-4 4-8M64 26c0-4 4-4 4-8"
            stroke="#594E45"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
    case 'v60_dripper':
      return (
        <g>
          <path
            d="M32 24h56L66 56H54L32 24Z"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M42 24l12 20M54 24l6 20M78 24L66 44" stroke="#E2D6C5" strokeWidth="1.5" />
          <path d="M40 56h40" stroke="#1F1915" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M44 56h32l8 30a6 6 0 0 1-6 8H42a6 6 0 0 1-6-8l8-30Z"
            fill="#FAF7F2"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path d="M40 74h40l3 12a5 5 0 0 1-5 6H42a5 5 0 0 1-5-6l3-12Z" fill="#8C3F1E" />
          <circle cx="60" cy="64" r="2.2" fill="#8C3F1E" />
        </g>
      );
    case 'kalita_wave':
      return (
        <g>
          <path
            d="M34 26h52l-8 26H42l-8-26Z"
            fill="#F3EDE3"
            stroke="#1F1915"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M46 26l3 26M60 26v26M74 26l-3 26" stroke="#C99B6B" strokeWidth="1.5" />
          <path d="M36 52h48" stroke="#1F1915" strokeWidth="2.2" strokeLinecap="round" />
          <rect
            x="40"
            y="54"
            width="40"
            height="38"
            rx="8"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <rect x="42" y="72" width="36" height="18" rx="6" fill="#6F341A" />
          <path d="M80 60h8a6 6 0 0 1 0 16h-8" fill="none" stroke="#1F1915" strokeWidth="2" />
        </g>
      );
    case 'iced_pourover':
      return (
        <g>
          <path
            d="M38 20h44L66 44H54L38 20Z"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M44 46h32l-4 44a4 4 0 0 1-4 4H52a4 4 0 0 1-4-4l-4-44Z"
            fill="#F3EDE3"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path d="M46 64h28l-2.5 26h-23L46 64Z" fill="#9E4B22" />
          <rect
            x="50"
            y="52"
            width="10"
            height="10"
            rx="2"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="1.5"
          />
          <rect
            x="62"
            y="56"
            width="9"
            height="9"
            rx="2"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="1.5"
          />
        </g>
      );
    case 'matcha_cup':
      return (
        <g>
          <path
            d="M38 30h44l-5 58a4 4 0 0 1-4 4H47a4 4 0 0 1-4-4l-5-58Z"
            fill="#FAF7F2"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path d="M41 56h38l-3 32H44l-3-32Z" fill="#5B7F52" />
          <path d="M40 44h40l-1 12H41l-1-12Z" fill="#EAE2D3" />
          <rect
            x="50"
            y="34"
            width="9"
            height="9"
            rx="2"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="1.5"
          />
          <rect
            x="63"
            y="36"
            width="9"
            height="9"
            rx="2"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="1.5"
          />
        </g>
      );
    case 'cocoa_cup':
      return (
        <g>
          <path
            d="M32 42h48v24a20 20 0 0 1-20 20h-8a20 20 0 0 1-20-20V42Z"
            fill="#FFFFFF"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path d="M80 48h8a8 8 0 0 1 0 16h-8" fill="none" stroke="#1F1915" strokeWidth="2" />
          <ellipse
            cx="56"
            cy="42"
            rx="24"
            ry="6"
            fill="#4A2B1D"
            stroke="#1F1915"
            strokeWidth="1.8"
          />
          <circle cx="50" cy="42" r="3" fill="#FAF7F2" />
          <circle cx="61" cy="43" r="2.5" fill="#FAF7F2" />
          <path d="M28 92h56" stroke="#1F1915" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'herbal_tea':
      return (
        <g>
          <path
            d="M38 30h44l-4 58a4 4 0 0 1-4 4H46a4 4 0 0 1-4-4l-4-58Z"
            fill="#FAF7F2"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path d="M40 48h40l-3 40H43l-3-40Z" fill="#B64949" />
          <path
            d="M62 24c8-2 12 4 8 10-6 2-10-4-8-10Z"
            fill="#4C7A47"
            stroke="#1F1915"
            strokeWidth="1.5"
          />
          <path
            d="M48 64c4-4 10-4 14 0"
            stroke="#FAF7F2"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
    case 'coffee_bag':
      return (
        <g>
          <path
            d="M38 22h44l4 12v56a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4V34l4-12Z"
            fill="#F3EDE3"
            stroke="#1F1915"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M34 34h52" stroke="#1F1915" strokeWidth="1.8" />
          <rect
            x="44"
            y="44"
            width="32"
            height="34"
            rx="4"
            fill="#FFFFFF"
            stroke="#8C3F1E"
            strokeWidth="1.8"
          />
          <ellipse cx="60" cy="61" rx="7" ry="10" fill="#8C3F1E" />
          <path d="M60 51c-2 6 2 14 0 20" stroke="#FAF7F2" strokeWidth="1.6" fill="none" />
        </g>
      );
    case 'croissant':
      return (
        <g>
          <path
            d="M24 68c4-18 20-28 36-28s32 10 36 28c-6 8-16 10-24 6-6-3-18-3-24 0-8 4-18 2-24-6Z"
            fill="#D49556"
            stroke="#1F1915"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M44 43c2 10 2 20 0 30M60 40v33M76 43c-2 10-2 20 0 30"
            stroke="#8C3F1E"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      );
    case 'kouign_amann':
      return (
        <g>
          <path
            d="M28 50c0-10 14-18 32-18s32 8 32 18v22c0 10-14 16-32 16s-32-6-32-16V50Z"
            fill="#C67E3E"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <ellipse
            cx="60"
            cy="50"
            rx="32"
            ry="14"
            fill="#DFA263"
            stroke="#1F1915"
            strokeWidth="2"
          />
          <path
            d="M44 48c6-5 12-5 16 2 4-7 10-7 16-2"
            stroke="#8C3F1E"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M36 66c12 4 36 4 48 0"
            stroke="#8C3F1E"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
  }
}

export function MenuIllustration({
  illustrationKey,
  className = 'h-24 w-24',
}: MenuIllustrationProps): JSX.Element {
  return (
    <svg viewBox="0 0 120 112" aria-hidden="true" focusable="false" className={className}>
      <rect
        x="6"
        y="6"
        width="108"
        height="100"
        rx="18"
        fill="#FAF7F2"
        stroke="#E2D6C5"
        strokeWidth="1.5"
      />
      {renderArtwork(illustrationKey)}
    </svg>
  );
}
