import type { Lang } from "@/lib/i18n";

/**
 * Words for the first sections of the YIELD page: the hero, the opening
 * titles' film band, the "Why YIELD" scene, the episodes rail and the
 * at-a-glance facts.
 *
 * Edit text here; the components only lay it out. Episode facts (titles,
 * guests, dates, runtimes, Shorts) come from src/content/yield-episodes.json, and
 * the counts ("Episodes published", "Shorts on YouTube") are worked out from
 * that file, so they update by themselves when an episode is added.
 *
 * The taglines are kept in common.ts (commonCopy.tagline) so every page uses the
 * same wording.
 */

export interface GlanceStatCopy {
  /** The big number, exactly as it should appear ("15–20", "NT$0"). */
  value: string;
  label: string;
}

export interface HomeACopy {
  hero: {
    /** Second half of the eyebrow; the first half is the organisation's name. */
    kicker: string;
    byLine: string;
    /** ONE line on what YIELD is, under the taglines. */
    oneLine: string;
    latestLabel: string;
    watchLatest: string;
    allEpisodes: string;
  };
  why: {
    title: string;
    /**
     * The statement that lights up word by word as you scroll. Wrap the three
     * words that match the three points on the circle in {curly braces}, in
     * the same order as `nodes`. It sits inside the circle on larger screens,
     * so keep it to about the length it is now.
     */
    statement: string;
    nodes: [string, string, string];
  };
  episodes: {
    eyebrow: [string, string];
    title: string;
    allEpisodes: string;
    carouselLabel: string;
    prev: string;
    next: string;
  };
  glance: {
    title: string;
    /** Labels for the two numbers that are counted from yield-episodes.json. */
    episodesLabel: string;
    shortsLabel: string;
    minutes: GlanceStatCopy;
    languages: GlanceStatCopy;
    ages: GlanceStatCopy;
    free: GlanceStatCopy;
    /** Approved elevator pitch, lightly adapted. {org} becomes the organisation's full name. */
    pitch: string;
    more: string;
    shortWord: string;
    watchShort: string;
  };
  /** The opening titles, in the band right after the hero (home/FilmBand.tsx). */
  film: {
    /** Shown under the film while the page's scroll moves it (not under reduced motion, where Play is). */
    hint: string;
    /** Its Pause / Play button, shown instead of the scrub (reduced motion, Data Saver); screen readers hear `what` after the label ("Pause the opening titles"). */
    pause: string;
    play: string;
    what: string;
    /** The video's name for screen readers. */
    label: string;
    /**
     * What the film shows, in words, for anyone who can't see it (read by
     * screen readers, not shown). Only what is on screen: if the film changes,
     * change this too.
     */
    transcript: string;
  };
}

export const homeACopy: Record<Lang, HomeACopy> = {
  en: {
    hero: {
      kicker: "Interview series",
      byLine: "by TYEA",
      oneLine:
        "A free, student-led interview series by TYEA: finance and business professionals explain personal finance, the economy and their careers, with English and Traditional Chinese subtitles. We aim for about 80% international and 20% Taiwan-based guests.",
      latestLabel: "Latest episode",
      watchLatest: "Watch the latest episode",
      allEpisodes: "All episodes",
    },
    why: {
      title: "Why YIELD",
      statement:
        "Taiwan's schools spend years on calculus and almost no time on compound interest, taxes, bank loans or investing. So we {ask} finance and business professionals the questions students actually have, {record} the conversation and {share} it free, with bilingual subtitles.",
      nodes: ["Ask", "Record", "Share"],
    },
    episodes: {
      eyebrow: ["Episodes", "Recorded conversations"],
      title: "Real people, real money questions.",
      allEpisodes: "All episodes",
      carouselLabel: "Episodes",
      prev: "Previous episode",
      next: "Next episode",
    },
    glance: {
      title: "At a glance",
      episodesLabel: "Episodes published",
      shortsLabel: "Shorts on YouTube",
      minutes: { value: "15–20", label: "Minutes per episode" },
      languages: { value: "2", label: "Subtitle languages: English and Traditional Chinese" },
      ages: { value: "13–20", label: "Audience age: students in Taiwan" },
      free: { value: "NT$0", label: "To watch any episode" },
      pitch:
        "YIELD is a student-led interview series by {org} (TYEA). It puts real finance and business professionals in front of Taiwanese teenagers to teach the personal finance and economics school never covers, so students aren't figuring out money for the first time at 22, alone. Every episode has English and Traditional Chinese subtitles.",
      more: "More about YIELD",
      shortWord: "Short",
      watchShort: "Watch this Short on YouTube",
    },
    film: {
      hint: "Scroll to play the opening titles",
      pause: "Pause",
      play: "Play",
      what: "the opening titles",
      label: "YIELD's opening titles",
      transcript:
        "What the film shows: two silhouettes face each other while speech bubbles appear between them (a question mark, a dollar sign, a percent sign, a rising chart, a house), under the line “Real conversations about money.” Then: “Real speakers.” “Real numbers.” “Real questions.” “Money lessons school skips.” Stacks of coins rise beside a dictionary entry: “yield — the return on what you put in.” It ends on the YIELD logo, with “YIELD, by TYEA”, “Money lessons school skips.” and @yield_tyea.",
    },
  },
  zh: {
    hero: {
      kicker: "訪談系列",
      byLine: "by TYEA",
      oneLine:
        "TYEA 由學生製作的免費訪談系列：請金融與商業領域的專業人士，聊理財、經濟，以及他們真實的職涯，每一集都有中英雙語字幕。來賓的目標比例約為八成國際、兩成台灣。",
      latestLabel: "最新一集",
      watchLatest: "觀看最新一集",
      allEpisodes: "所有集數",
    },
    why: {
      title: "為什麼有 YIELD",
      statement:
        "台灣的學校花好幾年教微積分，卻幾乎沒時間談複利、稅、銀行貸款和投資。所以我們替學生向金融與商業領域的專業人士{提問}，把對談{錄製}下來，再免費{分享}出去，並附上中英雙語字幕。",
      nodes: ["提問", "錄製", "分享"],
    },
    episodes: {
      eyebrow: ["集數", "錄製對談"],
      title: "真實的人，真實的理財問題。",
      allEpisodes: "所有集數",
      carouselLabel: "集數",
      prev: "上一集",
      next: "下一集",
    },
    glance: {
      title: "YIELD 一覽",
      episodesLabel: "已上線集數",
      shortsLabel: "YouTube 短影音",
      minutes: { value: "15–20", label: "每集分鐘數" },
      languages: { value: "2", label: "字幕語言：繁體中文與英文" },
      ages: { value: "13–20", label: "觀眾年齡：台灣的學生" },
      free: { value: "NT$0", label: "觀看任何一集的費用" },
      pitch:
        "YIELD 是 {org}（TYEA）旗下、由學生製作的訪談系列。我們請真正在金融與商業領域工作的專業人士，為你講解學校從來不教的理財與經濟，讓你不必到了 22 歲，才第一次獨自摸索怎麼管錢。每一集都有中英雙語字幕。",
      more: "認識 YIELD",
      shortWord: "短影音",
      watchShort: "在 YouTube 觀看這支短影音",
    },
    film: {
      hint: "往下捲動，播放片頭",
      pause: "暫停",
      play: "播放",
      what: "片頭",
      label: "YIELD 片頭",
      transcript:
        "影片內容：兩個人的剪影面對面，中間一個個跳出對話泡泡，畫著問號、錢的符號、百分比、上漲的圖表和房子，上方寫著「關於錢的真實對話」。接著是「真實的講者」「真實的數字」「真實的問題」和「學校沒教的理財課」。一排排硬幣慢慢長高，旁邊寫著「收益：投入之後得到的回報」。最後停在 YIELD 的 logo，寫著「YIELD, by TYEA」和「Money lessons school skips.」，還有 @yield_tyea。",
    },
  },
};
