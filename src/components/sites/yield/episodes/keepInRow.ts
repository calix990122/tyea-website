/**
 * Scroll a focused item fully into view inside a row that scrolls sideways
 * (the topic chips and the Shorts swipe row on phones). Chrome leaves a
 * partly visible focused item clipped at the edge, so its label and focus
 * ring can't be read. Does nothing when the row isn't scrolling sideways
 * (the desktop list and grid) or when the item is already fully in view.
 *
 * `inline`: "nearest" for a free-scrolling row; "start" for a row with
 * scroll snapping, where a "nearest" position would snap straight back.
 */
export function keepInRow(row: HTMLElement, item: Element, inline: ScrollLogicalPosition) {
  if (row.scrollWidth <= row.clientWidth + 1) return;
  const style = getComputedStyle(row);
  const padStart = parseFloat(style.scrollPaddingLeft) || 0;
  const padEnd = parseFloat(style.scrollPaddingRight) || 0;
  const box = row.getBoundingClientRect();
  const rect = item.getBoundingClientRect();
  if (rect.left >= box.left + padStart - 1 && rect.right <= box.right - padEnd + 1) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  item.scrollIntoView({ inline, block: "nearest", behavior: reduce ? "auto" : "smooth" });
}
