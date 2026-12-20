import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 20, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
    focusable: false as const,
    ...props,
  };
}

export function ArrowRight(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
    </svg>
  );
}

export function ArrowLeft(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M20 12H5m6-6-6 6 6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
    </svg>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
    </svg>
  );
}

export function Plus(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Play(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" />
    </svg>
  );
}

/** 3x3 dots, the reference's menu button glyph. */
export function MenuDots(props: IconProps) {
  return (
    <svg {...base(props)}>
      {[5, 12, 19].flatMap((y) =>
        [5, 12, 19].map((x) => <rect key={`${x}-${y}`} x={x - 1.5} y={y - 1.5} width="3" height="3" fill="currentColor" />),
      )}
    </svg>
  );
}

export function Close(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m5 5 14 14M19 5 5 19" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

export function Mail(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="5" width="18" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="m3.5 6 8.5 7 8.5-7" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/* Simplified platform glyphs (link icons only). */
export function YouTubeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
      <path d="M10 9v6l5.2-3L10 9Z" fill="var(--icon-cutout, #fefbea)" />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function TikTokIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M14 3v11.2a3.8 3.8 0 1 1-3.8-3.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 3c.4 2.6 2.3 4.4 5 4.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function LinkedInIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="3" width="18" height="18" rx="2.5" fill="currentColor" />
      <path
        d="M8 10.5V17M8 7.4v.1M11.5 17v-6.5m0 2.8c0-1.8 1-2.9 2.5-2.9s2.3 1 2.3 2.9V17"
        stroke="var(--icon-cutout, #fefbea)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ThreadsIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M17.4 8.4C16.5 5.9 14.6 4.5 12 4.5c-4 0-6.8 2.9-6.8 7.5s2.8 7.5 6.8 7.5c3.3 0 5.6-1.8 5.6-4.6 0-2.4-1.9-3.7-4.6-3.7-2.4 0-3.8 1.1-3.8 2.6 0 1.4 1.2 2.3 2.8 2.3 2.4 0 3.6-1.9 3.6-5.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type PlatformKey = "youtube" | "instagram" | "tiktok" | "threads" | "linkedin";

export function PlatformIcon({ platform, ...props }: IconProps & { platform: PlatformKey }) {
  switch (platform) {
    case "youtube":
      return <YouTubeIcon {...props} />;
    case "instagram":
      return <InstagramIcon {...props} />;
    case "tiktok":
      return <TikTokIcon {...props} />;
    case "threads":
      return <ThreadsIcon {...props} />;
    case "linkedin":
      return <LinkedInIcon {...props} />;
  }
}
