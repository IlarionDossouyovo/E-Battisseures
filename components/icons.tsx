import type { SVGProps } from "react";

const paths: Record<string, string> = {
  brick: "M3 7h18v4H3zM3 13h8v4H3zM13 13h8v4h-8z",
  layers: "M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z",
  bolt: "m13 2-9 12h7l-1 8 9-12h-7l1-8Z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  brush: "M4 20c3 0 4-2 4-4l8-8 2 2-8 8c-2 2-3 2-6 2ZM15 5l3-3 4 4-3 3-4-4Z",
  door: "M6 3h12v18H6zM14 12h.01",
  roof: "M3 12 12 4l9 8M6 11v9h12v-9",
  tool: "m14 7 3-3 3 3-3 3M4 20l7-7 3 3-7 7H4v-3Z",
  nut: "M12 3l7 4v10l-7 4-7-4V7l7-4Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  helmet: "M4 16a8 8 0 0 1 16 0v2H4v-2Zm4-2V9a4 4 0 0 1 8 0v5",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.35-4.35",
  mic: "M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Zm-7 9a7 7 0 0 0 14 0M12 19v3",
  cart: "M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 8H6M10 21h.01M18 21h.01",
  user: "M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Zm-3 9 2 2 4-4",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  truck: "M3 6h11v9H3zM14 9h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  sun: "M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  moon: "M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z",
  arrow: "M5 12h14M13 6l6 6-6 6",
  check: "m4 12 5 5L20 6",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  whatsapp: "M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Zm4.3 12.2c-.2.6-1.2 1.1-1.7 1.2-.4.1-1 .1-1.6-.1-1.9-.6-3.6-2.3-4.4-4-.3-.7-.3-1.3-.2-1.8.1-.4.6-1.2 1-1.3.2-.1.5-.1.7 0l.9 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.2-.1.4 0 .6.5.8 1.2 1.4 2 1.8.2.1.4.1.6 0l.6-.5c.2-.1.4-.2.6-.1l1.6.9c.2.1.3.4.2.6Z",
  doc: "M6 3h8l4 4v14H6zM14 3v5h5M9 13h6M9 17h6",
  lock: "M6 11h12v10H6zM9 11V7a3 3 0 0 1 6 0v4",
  spark: "M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8",
  pin: "M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5l3 2",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  menu: "M4 6h16M4 12h16M4 18h16",
  bell: "M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M13.7 21a2 2 0 0 1-3.4 0",
  trend: "m3 17 6-6 4 4 8-8M15 7h6v6",
  download: "M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3",
  qr: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14h1",
  smartphone: "M7 2h10v20H7zM11 18h2",
  wind: "M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8a2.5 2.5 0 1 1-2.5 2.5",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9Z",
  home: "M3 11 12 4l9 7v9H3v-9ZM9 20v-6h6v6",
  box: "M3 7 12 3l9 4v10l-9 4-9-4V7ZM3 7l9 4 9-4M12 11v10",
  wallet: "M3 7h18v12H3V7ZM3 7l2-3h14l2 3M16 13h2",
  users: "M16 21a5 5 0 0 0-10 0M11 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM21 21a4 4 0 0 0-4-4M17 11a3 3 0 1 0 0-6",
  briefcase: "M3 7h18v13H3V7ZM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6",
};

export function Icon({ name, size = 20, ...props }: { name: keyof typeof paths | string; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name] ?? paths.spark} />
    </svg>
  );
}

export { BrandMark as Logo } from "./brand-logo";
