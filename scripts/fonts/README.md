# Source font for the Chinese subset

`NotoSansTC-VF.woff2` is the full Noto Sans TC variable font (weight axis 100–900, version 2.004). `scripts/subset-noto.mjs` cuts it down to the characters the site uses and writes `src/components/sites/yield/fonts/noto-tc-subset.woff2` before every `npm run dev` and `npm run build`. The visitor's browser only ever gets that small file; this one never leaves the repository.

| | |
|---|---|
| Upstream | google/fonts, `ofl/notosanstc/NotoSansTC[wght].ttf`, commit `97b86ff6f36da243cc5de16185f9e82eebec2970` (which packs notofonts/noto-cjk commit `523d033d6cb47f4a80c58a35753646f5c3608a78`) |
| Download | https://raw.githubusercontent.com/google/fonts/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/notosanstc/NotoSansTC%5Bwght%5D.ttf |
| That TTF | 11,941,968 bytes, SHA-256 `864727d210d54f2537bbe23b3a839436c3992af72de9322af5270897246bd44f` |
| `NotoSansTC-VF.woff2` | The same font as WOFF2, converted with fontverter 2.1.0 (the converter `subset-font` itself uses), to keep the repository 6.5 MB smaller. 5,424,744 bytes, SHA-256 `c2e58864883303f64d68190a49e3f89d4a0a932791b880cb7ad5ad8b7221d507` |
| `OFL.txt` | The licence, from the same google/fonts folder and commit. SHA-256 `1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9` |

Before switching to the WOFF2, a subset made from it was compared with one made from the TTF: the two files were byte-for-byte identical (same characters, same weight axis).

**Licence.** Noto Sans TC is under the SIL Open Font License 1.1 (`OFL.txt`). It may be used, embedded in the website, subset and shared, as long as the licence travels with the font. The only Reserved Font Name is "Source", which the subset does not use.

**Updating the font** (rarely needed): download the TTF from google/fonts, convert it to WOFF2 with fontverter (`node -e` with `require("fontverter").convert(buffer, "woff2")`), replace `NotoSansTC-VF.woff2` and `OFL.txt`, update this table, then run `npm run fonts -- --force`.
