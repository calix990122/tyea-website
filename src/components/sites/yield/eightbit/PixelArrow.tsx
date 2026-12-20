/** A small arrow drawn on a 7×5 pixel grid (decorative), for the "How it's made" diagram. */
export function PixelArrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 7 5"
      width="21"
      height="15"
      shapeRendering="crispEdges"
      fill="currentColor"
      className={className}
    >
      <rect x="0" y="2" width="7" height="1" />
      <rect x="4" y="0" width="1" height="5" />
      <rect x="5" y="1" width="1" height="3" />
    </svg>
  );
}
