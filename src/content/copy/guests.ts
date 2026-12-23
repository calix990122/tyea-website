import { commonCopy } from "@/content/copy/common";
import type { Lang } from "@/lib/i18n";
import type { ByChannel } from "@/lib/site";

/**
 * Words on the For Guests page (/guests/, /zh/guests/). This is the page
 * Calix links in guest invitations. Facts come from the project brief:
 * 45–60 minutes, remote (Riverside or Zoom) or in person, questions in
 * advance, the guest sees the edit first, 15–20 minute episode + 5–6 Shorts,
 * English + 繁中 subtitles, audience aged 13–20 in Taiwan.
 * Guests are addressed as 您 in 繁中.
 */
export interface GuestsCopy {
  meta: { title: string; description: string };
  hero: {
    eyebrow: string[];
    /** h1, one entry per line */
    titleLines: string[];
    intro: string;
    modesLabel: string;
    /** The terracotta card: by email, or by Instagram message while site.json has no address (lib/site.ts). */
    cta: ByChannel<string>;
    /** Labels on the decorative "one hour" dial (the facts are repeated in the text). */
    dial: { center: string; recording: string; episode: string; shorts: string };
  };
  about: { eyebrow: string; text: string };
  steps: {
    eyebrow: string;
    title: string;
    /** `id` is the anchor the hero links to; `mode` is the short hero label. */
    items: { id: string; mode: string; title: string; text: string }[];
    questionsLabel: string;
    minutesLabel: string;
    chaptersLabel: (episode: string) => string;
    outputEpisode: string;
    outputShorts: string;
    emailCta: ByChannel<string>;
    watchCta: string;
  };
  episodes: { eyebrow: string; title: string; intro: string; all: string };
  topics: {
    eyebrow: string;
    title: string;
    intro: string;
    /** `episodes` is "EP 1, EP 2" (EN) or "EP 1、EP 2" (繁中). */
    covered: (episodes: string) => string;
    planned: string;
    suggest: string;
    suggestMeta: string;
  };
  faq: { eyebrow: string; title: string; intro: ByChannel<string>; items: { q: string; a: string }[] };
}

export const guestsCopy: Record<Lang, GuestsCopy> = {
  en: {
    meta: {
      title: "Be a guest on YIELD",
      description:
        "Be a guest on YIELD by TYEA: about 45–60 minutes, recorded remotely when it suits you. Questions come in advance, and you see the edit before it goes out.",
    },
    hero: {
      eyebrow: ["For guests", "YIELD by TYEA"],
      titleLines: ["Be on", "YIELD"],
      intro:
        "YIELD is a student-led interview series by Taiwan Youth Economics Academy (TYEA). Finance and business professionals explain the money lessons school skips, for students aged 13–20 in Taiwan, with English and Traditional Chinese subtitles.",
      modesLabel: "What we ask",
      cta: { email: "Email Calix", dm: "Message Calix" },
      dial: {
        center: "One conversation",
        recording: "45–60 min recorded",
        episode: "15–20 min episode",
        shorts: "5–6 Shorts",
      },
    },
    about: {
      eyebrow: "What YIELD is",
      text: "Each episode is a recorded conversation with someone who does the work, edited to 15–20 minutes for students in Taiwan. Your host is Cheng-Hsi (Calix) Lu, who founded TYEA and YIELD and is still a student.",
    },
    steps: {
      eyebrow: "How it works",
      title: "From one email to one episode",
      items: [
        {
          id: "ask-questions",
          mode: "Questions in advance",
          title: "Questions in advance",
          text: "You get the questions before we record, so you have time to think about your answers. A few from past episodes:",
        },
        {
          id: "ask-time",
          mode: "About 45–60 minutes, remote",
          title: "About 45–60 minutes, remote",
          text: "We record on Riverside or Zoom at a time that suits you. Riverside runs in your browser, so there is nothing to install. Calix is in Taiwan (UTC+8) and works around your time zone. Recording in person is possible too.",
        },
        {
          id: "ask-edit",
          mode: "You see the edit first",
          title: "You see the edit first",
          text: "Before anything is published, you see the edited episode. It is cut to 15–20 minutes and split into chapters, like this one:",
        },
        {
          id: "ask-output",
          mode: "What your hour becomes",
          title: "What your hour becomes",
          text: "One recording becomes a 15–20 minute episode on YouTube and 5–6 vertical Shorts for Instagram Reels, TikTok and YouTube Shorts, all with English and Traditional Chinese subtitles.",
        },
      ],
      questionsLabel: "From past episodes",
      minutesLabel: "minutes of recording",
      chaptersLabel: (episode) => `Chapters, ${episode}`,
      outputEpisode: "Full episode",
      outputShorts: "Shorts",
      emailCta: { email: "Email Calix", dm: "Message Calix on Instagram" },
      watchCta: "Watch the latest episode",
    },
    episodes: {
      eyebrow: "Past episodes",
      title: "See the format first",
      intro: "Every guest so far. Each episode is free to watch on YouTube.",
      all: "All episodes",
    },
    topics: {
      eyebrow: "Topics",
      title: "What we talk about",
      intro:
        "Topics we have covered, and the ones we plan to cover next. If your work touches one of them, we would like to hear from you.",
      covered: (episodes) => `Covered in ${episodes}`,
      planned: "Planned",
      suggest: "Suggest a topic",
      suggestMeta: "Tell us what students should hear about",
    },
    faq: {
      eyebrow: "Guest FAQ",
      title: "Before you say yes",
      intro: {
        email: "Short answers to practical questions. For anything else, email Calix.",
        dm: "Short answers to practical questions. For anything else, message Calix on Instagram.",
      },
      items: [
        {
          q: "How much time does it take?",
          a: "About 45–60 minutes of recording, at a time that suits you. The published episode is 15–20 minutes long.",
        },
        {
          q: "Do I need to install anything?",
          a: "No. We record on Riverside, which runs in your browser, or on Zoom if you prefer. Recording in person is possible too.",
        },
        {
          q: "Will I get the questions beforehand?",
          a: "Yes. The questions are shared with you before we record.",
        },
        {
          q: "Will I see the episode before it goes out?",
          a: "Yes. You see the edited episode before anything is published.",
        },
        {
          q: "What language is it in?",
          a: "Every episode has burned-in English and Traditional Chinese subtitles, whatever language the guest speaks, so students can follow either way. EP 1, EP 2 and EP 3 were recorded in Mandarin.",
        },
        {
          q: "Who watches?",
          a: "Students aged 13–20 in Taiwan, starting with Taipei. Episodes are free on YouTube, and the Shorts go out on Instagram Reels, TikTok and YouTube Shorts.",
        },
        {
          q: "Is this investment advice?",
          a: `No. YIELD is for education, and every episode page says so: “${commonCopy.en.disclaimer.en}”`,
        },
        {
          q: "Who is behind YIELD?",
          a: "Cheng-Hsi (Calix) Lu, YIELD's founder and host, who is a student in Taiwan. YIELD is a series by Taiwan Youth Economics Academy (TYEA).",
        },
      ],
    },
  },
  zh: {
    meta: {
      title: "成為 YIELD 的來賓",
      description:
        "成為 YIELD by TYEA 的來賓：遠端錄製約 45–60 分鐘，時間由您決定；題目會事先提供，公開前也會先請您看過剪輯。",
    },
    hero: {
      eyebrow: ["給來賓", "YIELD by TYEA"],
      titleLines: ["成為", "YIELD 的來賓"],
      intro:
        "YIELD 是 Taiwan Youth Economics Academy（TYEA）推出、由學生主導的訪談系列。我們邀請金融與商業領域的專業人士，聊學校沒教的理財課；觀眾是台灣 13–20 歲的學生，每一集都附中英雙語字幕。",
      modesLabel: "我們的邀請",
      cta: { email: "寫信給 Calix", dm: "私訊 Calix" },
      dial: {
        center: "一場對談",
        recording: "錄製 45–60 分鐘",
        episode: "15–20 分鐘的節目",
        shorts: "5–6 支短影音",
      },
    },
    about: {
      eyebrow: "YIELD 是什麼",
      text: "每一集都是一場對談，對象是真正在這一行工作的人；錄好後剪成 15–20\u00a0分鐘，給台灣的學生看。主持人是 YIELD 的創辦人呂乘曦 Calix Lu，本身也還是學生。",
    },
    steps: {
      eyebrow: "怎麼進行",
      title: "從一封信，到一集節目",
      items: [
        {
          id: "ask-questions",
          mode: "題目事先提供",
          title: "題目事先提供",
          text: "錄製之前，您會先拿到題目，有時間好好想想怎麼回答。以下是過去幾集的題目：",
        },
        {
          id: "ask-time",
          mode: "約 45–60 分鐘，遠端錄製",
          title: "約 45–60 分鐘，遠端錄製",
          text: "我們用 Riverside 或 Zoom，在您方便的時間錄製。Riverside 直接在瀏覽器裡執行，不需要安裝任何軟體。Calix 在台灣（UTC+8），會配合您的時區。也可以面對面錄製。",
        },
        {
          id: "ask-edit",
          mode: "公開前先看剪輯",
          title: "公開前，先請您看過剪輯",
          text: "任何內容公開之前，都會先請您看過剪輯後的節目。節目剪成 15–20 分鐘，並分成章節，就像這一集：",
        },
        {
          id: "ask-output",
          mode: "這一小時會產出什麼",
          title: "這一小時會產出什麼",
          text: "一次錄製，會變成一集 15–20 分鐘的 YouTube 節目，以及 5–6 支直式短影音，發布在 Instagram Reels、TikTok 和 YouTube Shorts，全部附中英雙語字幕。",
        },
      ],
      questionsLabel: "過去幾集的題目",
      minutesLabel: "分鐘的錄製",
      chaptersLabel: (episode) => `${episode} 的章節`,
      outputEpisode: "完整節目",
      outputShorts: "短影音",
      emailCta: { email: "寫信給 Calix", dm: "在 Instagram 私訊 Calix" },
      watchCta: "觀看最新一集",
    },
    episodes: {
      eyebrow: "過去的集數",
      title: "先看看節目是什麼樣子",
      intro: "目前所有的來賓都在這裡，每一集都能在 YouTube 免費觀看。",
      all: "所有集數",
    },
    topics: {
      eyebrow: "主題",
      title: "我們聊什麼",
      intro: "我們聊過的主題，以及接下來規劃要聊的主題。如果您的工作和其中任何一個有關，很希望聽到您的想法。",
      covered: (episodes) => `已在 ${episodes} 談過`,
      planned: "規劃中",
      suggest: "推薦一個主題",
      suggestMeta: "告訴我們，學生應該聽聽什麼",
    },
    faq: {
      eyebrow: "來賓常見問題",
      title: "答應之前，您可能想知道",
      intro: {
        email: "簡短回答幾個實際的問題。其他問題，歡迎寫信給 Calix。",
        dm: "簡短回答幾個實際的問題。其他問題，歡迎在 Instagram 私訊 Calix。",
      },
      items: [
        {
          q: "需要花多少時間？",
          a: "錄製約 45–60 分鐘，時間由您決定。剪輯後上線的節目約 15–20 分鐘。",
        },
        {
          q: "需要安裝什麼嗎？",
          a: "不需要。我們用 Riverside 錄製，直接在瀏覽器裡執行；如果您習慣 Zoom，也可以改用 Zoom。面對面錄製也沒問題。",
        },
        {
          q: "會事先拿到題目嗎？",
          a: "會。題目會在錄製前提供給您。",
        },
        {
          q: "節目上線前，我能先看過嗎？",
          a: "可以。任何內容公開之前，都會先請您看過剪輯後的節目。",
        },
        {
          q: "節目用什麼語言？",
          a: "不論來賓說哪一種語言，每一集都有內嵌的中英雙語字幕，學生用哪一種語言都看得懂。EP 1、EP 2 和 EP 3 都以華語錄製。",
        },
        {
          q: "誰會看這個節目？",
          a: "台灣 13–20 歲的學生，先從台北開始。每一集都能在 YouTube 免費觀看，短影音也會發布在 Instagram Reels、TikTok 和 YouTube Shorts。",
        },
        {
          q: "這算投資建議嗎？",
          a: `不算。YIELD 的目的是教育，每一集的頁面上都寫著：「${commonCopy.zh.disclaimer.zh}」`,
        },
        {
          q: "YIELD 是誰做的？",
          a: "由 YIELD 的創辦人暨主持人、台灣學生呂乘曦 Calix Lu 製作。YIELD 是 Taiwan Youth Economics Academy（TYEA）的系列節目。",
        },
      ],
    },
  },
};
