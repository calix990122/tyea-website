import type { Lang } from "@/lib/i18n";
import type { ByChannel, Channeled } from "@/lib/site";

/**
 * Words on the For Schools & Teachers page (/schools/, /zh/schools/).
 * From the brief: free to use in class; TYEA is building partnerships with
 * schools, Taipei first (none exist yet, so never claim one); a short
 * pre/post survey with partner classes is PLANNED (future tense only).
 * Only the episodes themselves are offered (no extra class materials). Teachers are addressed as 您.
 * Nothing on this page is signed by Calix: words attributed to Calix need
 * Calix's approval first (brief), and only the About founder note carries that gate.
 */
export interface SchoolsCopy {
  meta: { title: string; description: string };
  hero: {
    eyebrow: string[];
    /** h1, one entry per line */
    titleLines: string[];
    lede: string;
    /** The terracotta card: by email, or by Instagram message while site.json has no address (lib/site.ts). */
    cta: ByChannel<string>;
  };
  offer: {
    eyebrow: string;
    title: string;
    /** A text that asks the reader to get in touch follows the contact channel, like the calls to action. */
    blocks: { label: string; title: string; text: Channeled<string> }[];
    closing: string;
  };
  lesson: {
    eyebrow: string;
    title: string;
    steps: { title: string; text: string }[];
    facts: string[];
    tabsLabel: string;
    chapterNote: string;
    chaptersHeading: string;
    episodePage: string;
    youtube: string;
  };
  topics: {
    eyebrow: string;
    title: string;
    intro: string;
    plannedTitle: string;
    planned: string;
  };
}

export const schoolsCopy: Record<Lang, SchoolsCopy> = {
  en: {
    meta: {
      title: "For schools and teachers",
      description:
        "Free to use in class: YIELD's 15–20 minute interviews with finance and business professionals, in chapters, with English and Traditional Chinese subtitles.",
    },
    hero: {
      eyebrow: ["For schools &\u00a0teachers", "TYEA"],
      titleLines: ["For schools", "& teachers"],
      lede: "YIELD brings people who work in finance and business into your classroom, on screen. Every episode is free to use in class, with chapters and English and Traditional Chinese subtitles.",
      cta: { email: "Email us about your class", dm: "Message us about your class" },
    },
    offer: {
      eyebrow: "In class",
      title: "What YIELD offers a class",
      blocks: [
        {
          label: "Free",
          title: "Free to use in class",
          text: "Every episode is free to watch on YouTube and free to show in class. There is nothing to sign up for.",
        },
        {
          label: "Chapters",
          title: "Jump to the part you need",
          text: "Each 15–20 minute episode is split into chapters, most of them framed as a question, so you can play one part and stop there.",
        },
        {
          label: "Subtitles",
          title: "English and Traditional Chinese subtitles",
          text: "The subtitles are burned into every episode, whatever language the guest speaks, so they show on any classroom screen without changing a setting.",
        },
        {
          label: "Taipei first",
          title: "Partnerships, starting in Taipei",
          text: "TYEA is building partnerships with schools, starting in Taipei. If you would like your class to be one of the first, write to us.",
        },
        {
          label: "Survey",
          title: "A planned pre/post survey",
          text: "With partner classes, we plan to run a short survey before and after an episode, to measure what students actually learn.",
        },
      ],
      closing: "Every episode is made for students in Taiwan, and every one is free to use in class.",
    },
    lesson: {
      eyebrow: "In a lesson",
      title: "How to use an episode in a lesson",
      steps: [
        {
          title: "Pick a chapter",
          text: "Choose the question that fits your lesson. Each chapter on this page opens YouTube at that moment.",
        },
        {
          title: "Watch together",
          text: "Play one chapter, or the whole 15–20 minute episode. The subtitles are already on screen.",
        },
        {
          title: "Discuss",
          text: "Ask students what surprised them, then use the key takeaways on the episode page to guide the discussion.",
        },
      ],
      facts: ["15–20 min per episode", "English + 繁中 subtitles", "Free to use in class"],
      tabsLabel: "Chapters by episode",
      chapterNote: "Each chapter opens on YouTube at that moment.",
      chaptersHeading: "Chapters",
      episodePage: "Episode page",
      youtube: "Watch on YouTube",
    },
    topics: {
      eyebrow: "By topic",
      title: "Episodes by topic",
      intro: "The topics covered so far, with the episodes that cover them. Topics we plan to cover are listed underneath.",
      plannedTitle: "Planned topics",
      planned: "Planned",
    },
  },
  zh: {
    meta: {
      title: "給學校與老師",
      description:
        "把 TYEA 帶進學校，完全免費：YIELD 每集 15–20 分鐘，訪談金融與商業領域的專業人士，分成章節，附中英雙語字幕。",
    },
    hero: {
      eyebrow: ["給學校與老師", "TYEA"],
      titleLines: ["給學校", "與老師"],
      lede: "YIELD 透過影片，把在金融與商業領域工作的人帶進您的教室。每一集都能免費在課堂上使用，附章節與中英雙語字幕。",
      cta: { email: "來信討論您的課堂", dm: "私訊討論您的課堂" },
    },
    offer: {
      eyebrow: "在課堂上",
      title: "YIELD 能為課堂帶來什麼",
      blocks: [
        {
          label: "免費",
          title: "課堂免費使用",
          text: "每一集都能在 YouTube 免費觀看，也能免費在課堂上播放，不需要註冊任何東西。",
        },
        {
          label: "章節",
          title: "直接跳到需要的段落",
          text: "每集 15–20 分鐘，並分成章節，多數章節本身就是一個問題，方便您只播放其中一段。",
        },
        {
          label: "字幕",
          title: "中英雙語字幕",
          text: "不論來賓說哪一種語言，每一集的中英雙語字幕都直接做在影片裡，任何教室螢幕都看得到，不用另外設定。",
        },
        {
          label: "台北優先",
          title: "學校合作，從台北開始",
          text: {
            email: "TYEA 正在與學校建立合作，先從台北開始。如果您希望自己的班級成為最早的一批，歡迎來信。",
            dm: "TYEA 正在與學校建立合作，先從台北開始。如果您希望自己的班級成為最早的一批，歡迎私訊我們。",
          },
        },
        {
          label: "問卷",
          title: "規劃中的前後測問卷",
          text: "我們計畫和合作班級一起，在觀看前後各做一次簡短問卷，了解學生實際學到了什麼。",
        },
      ],
      closing: "每一集都為台灣的學生而做，每一集都能免費在課堂上使用。",
    },
    lesson: {
      eyebrow: "上課怎麼用",
      title: "一集節目，怎麼用在課堂上",
      steps: [
        {
          title: "選一個章節",
          text: "挑一個符合課程內容的問題。這一頁的每個章節，都會直接在 YouTube 從那個時間點開始播放。",
        },
        {
          title: "一起看",
          text: "播放一個章節，或整集 15–20 分鐘的節目。字幕已經在畫面上了。",
        },
        {
          title: "討論",
          text: "先問學生哪裡讓他們意外，再用單集頁面上的重點整理帶領討論。",
        },
      ],
      facts: ["每集 15–20 分鐘", "中英雙語字幕", "課堂免費使用"],
      tabsLabel: "各集章節",
      chapterNote: "點選章節，會在 YouTube 從那個時間點開始播放。",
      chaptersHeading: "章節",
      episodePage: "單集頁面",
      youtube: "在 YouTube 觀看",
    },
    topics: {
      eyebrow: "依主題",
      title: "依主題找集數",
      intro: "目前已經談過的主題，以及對應的集數。規劃中的主題列在下方。",
      plannedTitle: "規劃中的主題",
      planned: "規劃中",
    },
  },
};
