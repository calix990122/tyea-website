import { joinZh } from "@/components/sites/yield/inner/guestLine";
import type { Lang } from "@/lib/i18n";

/**
 * Words on the Episodes index (/episodes/) and on every episode page
 * (/episodes/<slug>/), English and 繁中 side by side.
 *
 * Episode facts (titles, guests, summaries, takeaways, chapters, Shorts)
 * are NOT here: they come from src/content/yield-episodes.json. The small
 * functions below only slot those values into a sentence.
 */

export interface EpisodesIndexCopy {
  metaTitle: string;
  metaDescription: string;
  /** Eyebrow over the h1. The episode and Shorts counts are added from the data. */
  eyebrow: string;
  episodeCount: (n: number) => string;
  shortCount: (n: number) => string;
  title: string;
  intro: string;
  /** Screen-reader heading for the list of episode cards. */
  listHeading: string;
  filterHeading: string;
  filterAll: string;
  /** Announced to screen readers after a filter is picked. */
  showing: (n: number, topic: string | null) => string;
  /** Card that fills the last cell of the grid when the count is odd. */
  follow: { label: string; meta: string; title: string; body: string };
  shorts: {
    title: string;
    intro: string;
    cta: string;
    /** Accessible name of each episode's list of Shorts ("EP 2 · Shorts"). */
    railLabel: string;
  };
}

export interface EpisodePageCopy {
  /** `orgShort` is the guest's optional short English company name from yield-episodes.json ("Corning"). */
  metaTitle: (p: { label: string; name: string; role: string; org: string; orgShort?: string }) => string;
  /** Used only while seoDescription in yield-episodes.json is still a placeholder. */
  metaDescriptionFallback: (p: {
    label: string;
    name: string;
    role: string;
    org: string;
    titleEn: string;
    headline: string;
    runtime: string;
    chapters: number;
  }) => string;
  shareImageAlt: (p: { label: string; name: string }) => string;
  guest: string;
  play: string;
  thumbAlt: (p: { label: string; name: string }) => string;
  playerTitle: (p: { label: string; name: string }) => string;
  sections: { summary: string; takeaways: string; chapters: string; quotes: string; sources: string };
  chaptersIntro: string;
  /**
   * Under a quote whose two language versions differ: says the words on this
   * page are subtitle text (the guests so far spoke Mandarin, so the English
   * is a translation). The other language's version is shown with it.
   */
  quoteSource: string;
  watchAt: (time: string) => string;
  /** Screen-reader words before a chapter's visible time and title, so the link's name starts with what it does. */
  watchFromPrefix: string;
  /** Shown only in the private preview build, while the guest has not yet approved the quotes. */
  quotesDraft: string;
  aside: {
    label: string;
    runtime: string;
    published: string;
    recorded: string;
    chapters: string;
    subtitles: string;
    subtitlesValue: string;
    topics: string;
    topicLink: (topic: string) => string;
    watchOnYouTube: string;
    disclaimer: string;
  };
  shorts: { eyebrow: string; title: string; cta: string };
  nav: {
    heading: string;
    previous: (label: string) => string;
    next: (label: string) => string;
    all: string;
    allMeta: string;
    comingSoon: (n: number) => string;
    /** `handle` is site.handle from site.json. */
    comingSoonMeta: (handle: string) => string;
  };
  /** Words on the episode cards and Short cards. */
  card: {
    comingSoonChip: string;
    nextEpisode: string;
    short: string;
    opensOnYouTube: string;
  };
}

export const episodesCopy: Record<Lang, { index: EpisodesIndexCopy; episode: EpisodePageCopy }> = {
  en: {
    index: {
      metaTitle: "All episodes",
      metaDescription:
        "Watch every YIELD by TYEA episode: finance and business professionals answer the money questions school skips. Free, about 15–20 minutes, EN + 繁中 subtitles.",
      eyebrow: "Interview series",
      episodeCount: (n) => (n === 1 ? "1 episode" : `${n} episodes`),
      shortCount: (n) => (n === 1 ? "1 Short" : `${n} Shorts`),
      title: "Episodes",
      intro:
        "Finance and business professionals answer the money questions school skips. Each episode runs about 15–20 minutes, has English and Traditional Chinese subtitles, and is free to watch.",
      listHeading: "Episode list",
      filterHeading: "Filter by topic",
      filterAll: "All episodes",
      showing: (n, topic) => {
        const count = n === 1 ? "1 episode" : `${n} episodes`;
        return topic ? `Showing ${count} on ${topic}` : `Showing all ${count}`;
      },
      follow: {
        label: "YouTube",
        meta: "Free · EN + 繁中 subtitles",
        title: "Subscribe on YouTube",
        body: "Full episodes are published on the YouTube channel. Subscribe to catch the next one when it's out.",
      },
      shorts: {
        title: "Short on time? Start here.",
        intro:
          "Each Short is one moment from a full episode, cut as a vertical video for YouTube Shorts, Instagram and TikTok.",
        cta: "All Shorts on YouTube",
        railLabel: "Shorts",
      },
    },
    episode: {
      metaTitle: ({ label, name, org, orgShort }) => `${label}: ${name}, ${orgShort ?? org}`,
      metaDescriptionFallback: ({ label, name, titleEn }) => `${label}, ${name}: ${titleEn}`,
      shareImageAlt: ({ label, name }) => `YIELD ${label} with ${name}`,
      guest: "Guest",
      play: "Play episode",
      thumbAlt: ({ label, name }) => `${label} thumbnail, with guest ${name}`,
      playerTitle: ({ label, name }) => `YIELD ${label} with ${name} (YouTube video)`,
      sections: {
        summary: "In this episode",
        takeaways: "Key takeaways",
        chapters: "Chapters",
        quotes: "From the episode",
        sources: "Sources",
      },
      chaptersIntro: "Pick a chapter to jump to that moment in the video.",
      quoteSource: "From the English subtitles",
      watchAt: (time) => `Watch at ${time}`,
      watchFromPrefix: "Watch from ",
      quotesDraft: "Draft: waiting for guest sign-off",
      aside: {
        label: "About this episode",
        runtime: "Runtime",
        published: "Published",
        recorded: "Recorded",
        chapters: "Chapters",
        subtitles: "Subtitles",
        subtitlesValue: "EN + 繁中",
        topics: "Topics",
        topicLink: (topic) => `More episodes on ${topic}`,
        watchOnYouTube: "Watch on YouTube",
        disclaimer: "Disclaimer",
      },
      shorts: {
        eyebrow: "Shorts",
        title: "Shorts from this episode",
        cta: "All Shorts on YouTube",
      },
      nav: {
        heading: "Keep watching",
        previous: (label) => `Previous: ${label}`,
        next: (label) => `Next: ${label}`,
        all: "All episodes",
        allMeta: "Every conversation so far, newest first",
        comingSoon: (n) => `Coming soon: Episode ${n}`,
        comingSoonMeta: (handle) => `The next conversation is being prepared. Follow ${handle} to know when it's out.`,
      },
      card: {
        comingSoonChip: "Coming soon",
        nextEpisode: "Next episode",
        short: "Short",
        opensOnYouTube: "(opens on YouTube in a new tab)",
      },
    },
  },
  zh: {
    index: {
      metaTitle: "所有集數",
      metaDescription:
        "YIELD by TYEA 所有集數：金融與商業領域的專業人士，回答學校沒教的理財問題。免費觀看，每集約 15–20 分鐘，附中英雙語字幕。",
      eyebrow: "訪談系列",
      episodeCount: (n) => `共 ${n}\u00a0集`,
      shortCount: (n) => `${n}\u00a0支短影音`,
      title: "所有集數",
      intro: "金融與商業領域的專業人士，回答學校沒教的理財問題。每集約 15–20 分鐘，附中英雙語字幕，免費觀看。",
      listHeading: "集數列表",
      filterHeading: "依主題篩選",
      filterAll: "全部集數",
      showing: (n, topic) => (topic ? `顯示「${topic}」的 ${n} 集` : `顯示全部 ${n} 集`),
      follow: {
        label: "YouTube",
        meta: "免費觀看 · 中英雙語字幕",
        title: "在 YouTube 訂閱",
        body: "完整的每一集都發布在 YouTube 頻道。訂閱頻道，下一集上線就不會錯過。",
      },
      shorts: {
        title: "時間不多？從這裡開始。",
        intro: "每支短影音都是完整一集裡的一個片段，剪成適合 YouTube Shorts、Instagram 和 TikTok 的直式影片。",
        cta: "在 YouTube 看所有短影音",
        railLabel: "短影音",
      },
    },
    episode: {
      metaTitle: ({ label, name, role, org }) => `${label}：${joinZh([org, role, name])}`,
      metaDescriptionFallback: ({ label, name, role, org, headline, runtime, chapters }) =>
        `${label}：${joinZh([org, role, name])}。${headline}${/[。！？]$/.test(headline) ? "" : "。"}這一集片長 ${runtime}，共 ${chapters} 個章節，附中英雙語字幕，免費觀看。YIELD by TYEA 邀請金融與商業領域的專業人士，回答學校沒教的理財問題。`,
      shareImageAlt: ({ label, name }) => `YIELD ${label}，來賓：${name}`,
      guest: "來賓",
      play: "播放這一集",
      thumbAlt: ({ label, name }) => `${label} 縮圖，來賓：${name}`,
      playerTitle: ({ label, name }) => `YIELD ${label}，來賓：${name}（YouTube 影片）`,
      sections: {
        summary: "這一集在聊什麼",
        takeaways: "重點整理",
        chapters: "章節",
        quotes: "本集金句",
        sources: "資料來源",
      },
      chaptersIntro: "點選章節，影片就會跳到那一段。",
      quoteSource: "摘自中文字幕",
      watchAt: (time) => `從 ${time} 開始看`,
      watchFromPrefix: "從 ",
      quotesDraft: "草稿：待來賓確認",
      aside: {
        label: "本集資訊",
        runtime: "片長",
        published: "上線日期",
        recorded: "錄製日期",
        chapters: "章節",
        subtitles: "字幕",
        subtitlesValue: "中英雙語",
        topics: "主題",
        topicLink: (topic) => `更多「${topic}」的集數`,
        watchOnYouTube: "在 YouTube 觀看",
        disclaimer: "免責聲明",
      },
      shorts: {
        eyebrow: "短影音",
        title: "本集短影音",
        cta: "在 YouTube 看所有短影音",
      },
      nav: {
        heading: "繼續看",
        previous: (label) => `上一集：${label}`,
        next: (label) => `下一集：${label}`,
        all: "所有集數",
        allMeta: "目前為止的每一場對談，由新到舊",
        comingSoon: (n) => `第 ${n} 集即將推出`,
        comingSoonMeta: (handle) => `下一位來賓的訪談正在準備中。追蹤 ${handle}，上線時第一個知道。`,
      },
      card: {
        comingSoonChip: "即將推出",
        nextEpisode: "下一集",
        short: "短影音",
        opensOnYouTube: "（在 YouTube 開啟，另開新分頁）",
      },
    },
  },
};
