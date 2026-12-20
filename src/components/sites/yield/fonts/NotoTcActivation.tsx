/**
 * Holds Noto Sans TC (fonts/noto-tc.css) back until the page has finished
 * loading, so the 250 KB font never delays the first view of a page. Until then
 * Chinese text uses the device's own Chinese font. Later pages of the same
 * visit show Noto Sans TC at once (the browser has the file by then), which
 * sessionStorage remembers for the tab.
 *
 * Render it once, as the FIRST thing inside <body> of each root layout: it has
 * to run before any text is laid out. Without it the site still works; Noto
 * Sans TC then simply loads straight away, which slows the first view.
 *
 * It only adds a <style> to <head> and removes it again on the load event, so
 * React never sees a difference and client-side navigation keeps the font on.
 */
const KEY = "yield-noto-tc";
const HOLD = ":root:root{--font-noto-tc:var(--font-noto-tc-system)}";

const SCRIPT = `(function(){var k=${JSON.stringify(KEY)};try{if(sessionStorage.getItem(k))return}catch(e){}var s=document.createElement("style");s.id=k;s.textContent=${JSON.stringify(HOLD)};document.head.appendChild(s);function on(){s.remove();try{sessionStorage.setItem(k,"1")}catch(e){}}if(document.readyState==="complete")on();else addEventListener("load",on,{once:true})})();`;

export function NotoTcActivation() {
  return <script id={`${KEY}-switch`} dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
