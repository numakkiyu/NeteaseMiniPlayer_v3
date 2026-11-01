import type { SVGProps } from "react";

const paths = {
  home: (
    <>
      <path d="M3.5 10.8 12 3.5l8.5 7.3" />
      <path d="M5.5 9.5V20h13V9.5" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10.4 5 8 4.2 5 4.2v14.6c3 0 5.4.8 7 2.2 1.6-1.4 4-2.2 7-2.2V4.2c-3 0-5.4.8-7 2.3Z" />
      <path d="M12 6.5v14.5" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 16v-4" />
      <path d="M12 16V8" />
      <path d="M16 16v-6" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19c.6-3 2.8-4.7 5.5-4.7s4.9 1.7 5.5 4.7" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M16 14.4c2.4 0 4.2 1.5 4.7 4.1" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 5.5H4.5v2a4 4 0 0 0 4 4" />
      <path d="M16 5.5h3.5v2a4 4 0 0 1-4 4" />
      <path d="M12 13v4" />
      <path d="M8 20h8" />
      <path d="M9.5 17h5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2M12 18.5v2M4.9 7.5l1.7 1M17.4 15.5l1.7 1M4.9 16.5l1.7-1M17.4 8.5l1.7-1" />
      <circle cx="12" cy="12" r="7.5" />
    </>
  ),
  flame: (
    <path d="M12 21c3.6 0 6-2.4 6-5.6 0-4.2-4.2-6-4.2-11.4-2.6 1.4-4 4.4-4 6.8 0 1.4.4 2.2 1 2.8-2 0-3.4-1.6-3.4-3.6-1 1.4-1.4 3-1.4 4.4C6 18.6 8.4 21 12 21Z" />
  ),
  play: <path d="M9 7.5v9l8-4.5-8-4.5Z" />,
  volume: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4v-5Z" />
      <path d="M15.5 8.2a5 5 0 0 1 0 7.6" />
      <path d="M18.2 5.8a8.5 8.5 0 0 1 0 12.4" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3.5" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
      <path d="M12 18v3" />
      <path d="M9 21h6" />
    </>
  ),
  check: <path d="M5 12.5 9.5 17 19 6.5" />,
  x: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="m13.5 6.5 6 5.5-6 5.5" />
    </>
  ),
  arrowLeft: (
    <>
      <path d="M20 12H5" />
      <path d="m10.5 6.5-6 5.5 6 5.5" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path d="M12 7.5 13.6 10.4 16.5 12 13.6 13.6 12 16.5 10.4 13.6 7.5 12 10.4 10.4 12 7.5Z" />
    </>
  ),
  bolt: <path d="M13 3 5.5 13.5H11l-1 7.5 8-11H12l1-7Z" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.4 2.2 3.6 5.2 3.6 8.5S14.4 18.3 12 20.5c-2.4-2.2-3.6-5.2-3.6-8.5S9.6 5.7 12 3.5Z" />
    </>
  ),
  star: <path d="m12 3.8 2.6 5.3 5.9.8-4.3 4.2 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.2 5.9-.8 2.6-5.3Z" />,
  ear: (
    <>
      <path d="M7.5 9.5a4.5 4.5 0 0 1 9 0c0 2.5-1.7 3.6-2.6 5.2-.8 1.4-.4 3.3-2.2 3.8-1.7.5-3.2-.8-3.2-2.4" />
      <path d="M10.5 9.2a1.6 1.6 0 0 1 3.2 0" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4.5H5.5V19.5H10" />
      <path d="M14 8.5 18.5 12 14 15.5" />
      <path d="M18 12H9" />
    </>
  ),
  send: <path d="m4 11.5 16-7.5-4.5 16-4-6.5-7.5-2Z" />,
  heart: <path d="M12 20c-4.6-3-7.5-5.4-7.5-8.8A3.8 3.8 0 0 1 12 8.5a3.8 3.8 0 0 1 7.5 2.7c0 3.4-2.9 5.8-7.5 8.8Z" />,
  message: (
    <>
      <path d="M4.5 5.5h15v10h-9l-4 3.5v-3.5h-2v-10Z" />
      <path d="M8.5 9h7M8.5 12h4.5" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9.5" r="5.5" />
      <path d="m8.5 14-1.5 6 5-3 5 3-1.5-6" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  layers: (
    <>
      <path d="m12 4 8 4-8 4-8-4 8-4Z" />
      <path d="m4 12 8 4 8-4" />
      <path d="m4 16 8 4 8-4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c.7-3.6 3.4-5.5 7-5.5s6.3 1.9 7 5.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 9.5h16M8 3.5v4M16 3.5v4" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4l11-11-4-4-11 11v4Z" />
      <path d="m13.5 6.5 4 4" />
    </>
  ),
  headphones: (
    <>
      <path d="M4.5 14.5v-2a7.5 7.5 0 0 1 15 0v2" />
      <rect x="3.5" y="13" width="4" height="7" rx="1.8" />
      <rect x="16.5" y="13" width="4" height="7" rx="1.8" />
    </>
  ),
  flag: (
    <>
      <path d="M6 21V4" />
      <path d="M6 5h11l-2 4 2 4H6" />
    </>
  ),
} as const;

export type IconName = keyof typeof paths;

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 18, strokeWidth = 1.6, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
