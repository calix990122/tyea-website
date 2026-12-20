/**
 * Marks a page as one of YIELD's: while it is on the page, the whole
 * document (chrome included) uses YIELD's cream, espresso and terracotta
 * instead of TYEA's black, white and orange (globals.css,
 * `:root:has([data-theme="yield"])`). Renders nothing visible.
 */
export function YieldTheme() {
  return <span data-theme="yield" hidden />;
}
