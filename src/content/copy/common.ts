import type { Lang } from "@/lib/i18n";
import type { ByChannel } from "@/lib/site";

/** Copy shared by the header, menu, footer and small UI pieces. */
export interface CommonCopy {
  skipToContent: string;
  nav: { home: string; yield: string; eightBitMoney: string; episodes: string; about: string; guests: string; schools: string; contact: string };
  primaryNavLabel: string;
  menu: { open: string; close: string; heading: string; watch: string; alsoFrom: string; getInTouch: string };
  language: { label: string; current: string; switchTo: string; switchToShort: string };
  /** `region`: accessible name of the announcement bar's landmark. */
  announcement: { label: string; cta: string; region: string };
  contactButton: string;
  tagline: { en: string; zh: string };
  footer: {
    blurb: string;
    explore: string;
    watch: string;
    alsoFrom: string;
    contact: string;
    rights: string;
    backToTop: string;
    eightBitBlurb: string;
  };
  disclaimer: { en: string; zh: string };
  /**
   * How visitors reach TYEA: by email once site.json has "contactEmail",
   * until then by an Instagram message to @yield_tyea (lib/site.ts).
   * `label`: the small label over the address or handle. `dm`: the handle with
   * its platform, where no label names it.
   */
  reach: { label: ByChannel<string>; dm: (handle: string) => string };
  platforms: { youtube: string; instagram: string; tiktok: string; threads: string; linkedin: string };
  opensInNewTab: string;
  episodeWord: string;
  comingSoon: string;
  /** Short labels for the round cursor that follows the pointer over a card (data-cursor). Decorative: the link text says the same. */
  cursor: { watch: string; play: string; view: string; read: string; drag: string };
}

export const commonCopy: Record<Lang, CommonCopy> = {
  en: {
    skipToContent: "Skip to content",
    nav: {
      home: "Home",
      yield: "YIELD",
      eightBitMoney: "8.bit.money",
      episodes: "Episodes",
      about: "About",
      guests: "For Guests",
      schools: "For Schools",
      contact: "Contact",
    },
    primaryNavLabel: "Main",
    menu: {
      open: "Open menu",
      close: "Close menu",
      heading: "Menu",
      watch: "Follow YIELD",
      alsoFrom: "Follow 8.bit.money",
      getInTouch: "Get in touch",
    },
    language: { label: "Language", current: "English", switchTo: "閱讀中文版", switchToShort: "中" },
    announcement: { label: "New on YIELD", cta: "Watch", region: "Announcement" },
    contactButton: "Contact",
    tagline: { en: "Money lessons school skips.", zh: "學校沒教的理財課" },
    footer: {
      blurb:
        "Taiwan Youth Economics Academy (TYEA) is a student-led initiative teaching the personal finance and economics school never covers, through two free series: YIELD and 8.bit.money.",
      explore: "Explore",
      watch: "Follow YIELD",
      alsoFrom: "Follow 8.bit.money",
      contact: "Contact",
      rights: "All rights reserved",
      backToTop: "Back to top",
      eightBitBlurb: "Pixel-art “What if…?” explainers in English, one new video a day.",
    },
    disclaimer: {
      en: "For educational purposes only. Not investment advice.",
      zh: "本內容僅供教育分享，不構成任何投資建議。",
    },
    reach: { label: { email: "Email", dm: "Instagram" }, dm: (handle) => `${handle} on Instagram` },
    platforms: { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok", threads: "Threads", linkedin: "LinkedIn" },
    opensInNewTab: "(opens in a new tab)",
    episodeWord: "Episode",
    comingSoon: "Coming soon",
    cursor: { watch: "Watch", play: "Play", view: "View", read: "Read", drag: "Drag" },
  },
  zh: {
    skipToContent: "跳到主要內容",
    nav: {
      home: "首頁",
      yield: "YIELD",
      eightBitMoney: "8.bit.money",
      episodes: "集數",
      about: "關於",
      guests: "給來賓",
      schools: "給學校",
      contact: "聯絡",
    },
    primaryNavLabel: "主要",
    menu: {
      open: "開啟選單",
      close: "關閉選單",
      heading: "選單",
      watch: "追蹤 YIELD",
      alsoFrom: "追蹤 8.bit.money",
      getInTouch: "聯絡我們",
    },
    language: { label: "語言", current: "繁體中文", switchTo: "Read in English", switchToShort: "EN" },
    announcement: { label: "YIELD 最新一集", cta: "觀看", region: "最新消息" },
    contactButton: "聯絡",
    tagline: { en: "Money lessons school skips.", zh: "學校沒教的理財課" },
    footer: {
      blurb:
        "Taiwan Youth Economics Academy（TYEA）是由學生主導的計畫，用兩個免費系列 YIELD 與 8.bit.money，教學校從來不教的個人理財與經濟學。",
      explore: "瀏覽",
      watch: "追蹤 YIELD",
      alsoFrom: "追蹤 8.bit.money",
      contact: "聯絡",
      rights: "版權所有",
      backToTop: "回到頂端",
      eightBitBlurb: "像素風的「如果……會怎樣？」英文解說短影片，每天一支。",
    },
    disclaimer: {
      en: "For educational purposes only. Not investment advice.",
      zh: "本內容僅供教育分享，不構成任何投資建議。",
    },
    reach: { label: { email: "Email", dm: "Instagram" }, dm: (handle) => `Instagram ${handle}` },
    platforms: { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok", threads: "Threads", linkedin: "LinkedIn" },
    opensInNewTab: "（另開新分頁）",
    episodeWord: "集數",
    comingSoon: "即將推出",
    cursor: { watch: "觀看", play: "播放", view: "查看", read: "閱讀", drag: "拖曳" },
  },
};
