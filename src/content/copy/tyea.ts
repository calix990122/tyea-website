import type { Lang } from "@/lib/i18n";

/**
 * Words for TYEA's own pages: the home page (/), the 8.bit.money page
 * (/8bitmoney/) and the "two series" block the About page reuses.
 *
 * TYEA (Taiwan Youth Economics Academy) is the organisation. It runs two
 * series as equals: YIELD (recorded interviews, /yield/) and 8.bit.money
 * (short pixel-art videos on Instagram). Source: the TYEA website brief
 * (December 2026); its elevator pitch is the approved wording. TYEA has no
 * Chinese name, so 繁中 pages write "Taiwan Youth Economics Academy（TYEA）".
 * Don't invent one. 8.bit.money's video titles stay in English on both
 * versions (src/content/8bitmoney-featured.json).
 *
 * Edit text here; the components only lay it out.
 */

export interface SeriesCopy {
  /** Small label over the series name. */
  label: string;
  /** The one line under the name (the brief's wording). */
  line: string;
  body: string;
  /** Three short facts, shown as one dotted row. */
  facts: string[];
  explore: string;
  second: string;
}

export interface TyeaCopy {
  meta: { title: string; description: string };
  hero: {
    /** Small line at the top, two parts joined by a dot. */
    kicker: [string, string];
    /** Next to the TYEA wordmark, in English on both versions. */
    byLine: string;
    /** The one line on the mission, under the two taglines. */
    mission: string;
    exploreYield: string;
    exploreEightBit: string;
    /** The dotted globe beside the hero text (tyea/HeroGlobe.tsx). Only `place` is visible; the rest is read out. */
    globe: {
      /** Its accessible name: what it shows and how to turn it. */
      label: string;
      /** The small label next to Taiwan's dot. */
      place: string;
      /** The round button that stops it turning, and starts it again. */
      pause: string;
      play: string;
      /** A pin's button: "{place}" is the place's name. */
      pin: string;
    };
    /** The close-up view of a place in the videos (tyea/GlobeJourney.tsx). */
    journey: {
      /** Small label over the place's name. */
      eyebrow: string;
      /** How many moments: "{n}" is the number. */
      one: string;
      many: string;
      /** The button over a YIELD moment's picture: "{t}" is the time, e.g. 9:22. */
      play: string;
      /** The player's title (screen readers): "{title}". */
      playerTitle: string;
      /** An 8.bit.money moment opens its reel on Instagram. */
      reel: string;
      /** A moment's two links. */
      episodePage: string;
      youtube: string;
      /** "at 9:22" before a moment's line. */
      at: string;
      /** Moving to another place. */
      others: string;
      /** The close button. */
      close: string;
      /** Read out when a moment is chosen in the list. */
      showing: string;
    };
  };
  series: {
    eyebrow: string;
    title: string;
    intro: string;
    yield: SeriesCopy;
    eightBit: SeriesCopy;
  };
  why: { eyebrow: string; statement: string; body: string };
  follow: { eyebrow: string; title: string };
  eightBitPage: {
    meta: { title: string; description: string };
    eyebrow: [string, string];
    intro: string;
    audience: string;
    follow: string;
    /** The series' format, as a decorative line under the title. English on both pages, like the videos. */
    whatIf: string;
    /** The button that pauses the looping background animation (stars, coin, windows). */
    pause: { pause: string; play: string; what: string };
    featured: {
      eyebrow: string;
      title: string;
      intro: string;
      all: string;
      watch: string;
      cursor: string;
      /** The button on a card whose video plays here (the card's title is read after it). */
      play: string;
      /** Under the cards, when at least one video plays here. */
      note: string;
    };
    how: {
      eyebrow: string;
      title: string;
      intro: string;
      /** "Level" before each step's number, like a game's stages. */
      level: string;
      steps: { title: string; body: string; tools: string }[];
    };
    alsoFrom: { eyebrow: string; body: string; cta: string };
  };
}

export const tyeaCopy: Record<Lang, TyeaCopy> = {
  en: {
    meta: {
      title: "TYEA · Taiwan Youth Economics Academy",
      description:
        "Taiwan Youth Economics Academy (TYEA) is student-led and teaches the personal finance and economics school skips, in two free series: YIELD and 8.bit.money.",
    },
    hero: {
      kicker: ["Student-led", "Financial literacy"],
      byLine: "Taiwan Youth Economics Academy",
      mission:
        "A student-led initiative teaching the personal finance and economics school never covers, through two free series.",
      exploreYield: "Explore YIELD",
      exploreEightBit: "Explore 8.bit.money",
      globe: {
        label:
          "A dotted globe centred on Taiwan, where TYEA is based, with pins on places our videos talk about. Drag it or use the arrow keys to turn it; press Home to bring Taiwan back.",
        place: "Taiwan",
        pause: "Pause the globe",
        play: "Let the globe turn",
        pin: "{place}: see where our videos mention it",
      },
      journey: {
        eyebrow: "In our videos",
        one: "1 moment",
        many: "{n} moments",
        play: "Play from {t}",
        playerTitle: "{title} on YouTube",
        reel: "Watch on Instagram",
        episodePage: "Episode page",
        youtube: "Watch on YouTube",
        at: "at",
        others: "Other places",
        close: "Back to the globe",
        showing: "Showing",
      },
    },
    series: {
      eyebrow: "Two series",
      title: "One goes deep. One goes wide.",
      intro:
        "YIELD goes deep: 15–20 minute conversations with real professionals about how money and careers actually work. 8.bit.money goes wide: short, visual explainers, one a day, that make one economic idea stick in under a minute.",
      yield: {
        label: "Interview series",
        line: "In-depth interviews with real professionals",
        body: "Finance and business professionals explain personal finance, the economy and what their careers are really like, with English and Traditional Chinese subtitles.",
        facts: ["15–20 minute episodes", "EN + 繁中 subtitles", "For ages 13–20 in Taiwan"],
        explore: "Explore YIELD",
        second: "All episodes",
      },
      eightBit: {
        label: "Short videos",
        line: "Pixel-art explainers, daily",
        body: "Short “What if…?” videos in pixel art that turn one finance or economics idea into a one-minute story. In English, for teens in the US and everywhere else.",
        facts: ["Under a minute", "In English", "A new video every day"],
        explore: "Explore 8.bit.money",
        second: "Follow on Instagram",
      },
    },
    why: {
      eyebrow: "Why TYEA",
      statement:
        "Taiwan's schools spend years on calculus and almost no time on how compound interest, taxes, a bank loan or an investment actually work.",
      body: "Students who learn it usually learn it from parents who happen to work in finance, or from English-language content many can't easily follow. TYEA closes that gap with free content in formats teenagers actually watch.",
    },
    follow: { eyebrow: "Follow", title: "Follow both series" },
    eightBitPage: {
      meta: {
        title: "8.bit.money: pixel-art explainers",
        description:
          "8.bit.money is a series by TYEA: daily pixel-art “What if…?” videos that explain one finance or economics idea in under a minute, in English, on Instagram.",
      },
      eyebrow: ["A series by TYEA", "Short videos"],
      intro: "Pixel-art “What if…?” videos that explain one finance or economics idea in under a minute.",
      audience: "Made in English for teens in the US and everywhere else. A new video every day since October 2026.",
      follow: "Watch on Instagram",
      whatIf: "What if…?",
      pause: { pause: "Pause", play: "Play", what: "animation" },
      featured: {
        eyebrow: "Featured",
        title: "A few to start with",
        intro: "Every video is one question about money, told as a short story.",
        all: "All videos on Instagram",
        watch: "Watch on Instagram",
        cursor: "Watch",
        play: "Play with sound",
        note: "The videos play here with sound. The narration is an AI voice, and the captions are part of the picture.",
      },
      how: {
        eyebrow: "How it's made",
        title: "Drawn in code, voiced by AI.",
        intro:
          "Cheng-Hsi (Calix) Lu designed the pipeline that makes every video, and runs it. Each step is code or AI, and we say so: the narration is an AI voice.",
        level: "Level",
        steps: [
          {
            title: "Research and write",
            body: "An AI agent workflow researches each question, writes the script and fact-checks it.",
            tools: "AI agents",
          },
          {
            title: "Draw",
            body: "Python and Pillow draw every pixel-art frame in code. No drawing app, no stock art.",
            tools: "Python · Pillow",
          },
          {
            title: "Voice",
            body: "An AI text-to-speech voice reads the narration. You're hearing a synthetic voice, not a person.",
            tools: "AI text-to-speech",
          },
          {
            title: "Render and publish",
            body: "ffmpeg puts the frames and the voice together into a vertical video, and the workflow publishes it.",
            tools: "ffmpeg",
          },
        ],
      },
      alsoFrom: {
        eyebrow: "Also from TYEA",
        body: "In-depth interviews with real finance and business professionals, with English and Traditional Chinese subtitles.",
        cta: "Explore YIELD",
      },
    },
  },
  zh: {
    meta: {
      title: "TYEA · 學生主導的理財與經濟教育",
      description:
        "Taiwan Youth Economics Academy（TYEA）由學生主導，用兩個免費系列，教學校從來不教的個人理財與經濟學。",
    },
    hero: {
      kicker: ["學生主導", "理財教育"],
      byLine: "Taiwan Youth Economics Academy",
      mission: "由學生主導的計畫，用兩個免費系列，教學校從來不教的個人理財與經濟學。",
      exploreYield: "認識 YIELD",
      exploreEightBit: "認識 8.bit.money",
      globe: {
        label: "以台灣為中心的點狀地球，TYEA 就在台灣，上面標出我們影片提到的地方。可以拖曳或用方向鍵轉動，按 Home 鍵轉回台灣。",
        place: "台灣",
        pause: "暫停地球轉動",
        play: "讓地球繼續轉動",
        pin: "{place}：看看影片在哪裡提到它",
      },
      journey: {
        eyebrow: "影片裡的地方",
        one: "1 個片段",
        many: "{n} 個片段",
        play: "從 {t} 開始播放",
        playerTitle: "YouTube 上的{title}",
        reel: "到 Instagram 觀看",
        episodePage: "單集頁面",
        youtube: "到 YouTube 觀看",
        at: "",
        others: "其他地方",
        close: "回到地球",
        showing: "正在顯示",
      },
    },
    series: {
      eyebrow: "兩個系列",
      title: "一個講深，一個講廣。",
      intro:
        "YIELD 講得深：與真正的專業人士對談 15–20 分鐘，聊錢和職涯實際上怎麼運作。8.bit.money 講得廣：每天一支短短的視覺化影片，不到一分鐘，讓一個經濟概念記得住。",
      yield: {
        label: "訪談系列",
        line: "深入訪談真正的專業人士",
        body: "金融與商業領域的專業人士，聊理財、經濟，以及他們真實的職涯，附中英雙語字幕。",
        facts: ["每集 15–20 分鐘", "中英雙語字幕", "給 13–20 歲的台灣學生"],
        explore: "認識 YIELD",
        second: "所有集數",
      },
      eightBit: {
        label: "短影片",
        line: "每天一支像素風解說",
        body: "用像素動畫說「如果……會怎樣？」的短影片，把一個金融或經濟概念變成一分鐘的故事。英文發音，給美國和世界各地的青少年。",
        facts: ["不到一分鐘", "英文發音", "每天一支新影片"],
        explore: "認識 8.bit.money",
        second: "在 Instagram 追蹤",
      },
    },
    why: {
      eyebrow: "為什麼有 TYEA",
      statement: "台灣的學校花好幾年教微積分，卻幾乎不教複利、稅、銀行貸款和投資實際上怎麼運作。",
      body: "會這些的學生，多半是因為爸媽剛好在金融業工作，或是自己去看不容易看懂的英文內容。TYEA 用青少年真的會看的形式，免費補上這一塊。",
    },
    follow: { eyebrow: "追蹤", title: "追蹤兩個系列" },
    eightBitPage: {
      meta: {
        title: "8.bit.money：像素風經濟解說短影片",
        description:
          "8.bit.money 是 TYEA 的短影片系列：每天一支像素風影片，用「如果……會怎樣？」在一分鐘內解說一個金融或經濟概念，英文發音。",
      },
      eyebrow: ["TYEA 的系列", "短影片"],
      intro: "用像素動畫回答「如果……會怎樣？」，在一分鐘內講懂一個金融或經濟概念。",
      audience: "影片為英文發音，給美國和世界各地的青少年。從 2026 年 10 月起，每天一支新影片。",
      follow: "到 Instagram 觀看",
      whatIf: "What if…?",
      pause: { pause: "暫停", play: "播放", what: "動畫" },
      featured: {
        eyebrow: "精選",
        title: "先從這幾支看起",
        intro: "每支影片都是一個跟錢有關的問題，用一段小故事講完。影片標題維持英文。",
        all: "在 Instagram 看所有影片",
        watch: "到 Instagram 觀看",
        cursor: "觀看",
        play: "有聲播放",
        note: "影片可以直接在這裡有聲播放。旁白是 AI 語音，字幕就在畫面裡。",
      },
      how: {
        eyebrow: "怎麼做出來的",
        title: "用程式畫，由 AI 配音。",
        intro: "每支影片都出自呂乘曦設計並親自維運的一套流程。每個步驟都是程式或 AI，我們也直接說明：旁白是 AI 語音。",
        level: "關卡",
        steps: [
          {
            title: "研究與撰稿",
            body: "AI 代理工作流程為每個問題做研究、寫腳本，並查核事實。",
            tools: "AI 代理",
          },
          {
            title: "繪製畫面",
            body: "用 Python 和 Pillow 以程式畫出每一格像素畫面，不用繪圖軟體，也不用圖庫素材。",
            tools: "Python · Pillow",
          },
          {
            title: "配音",
            body: "旁白由 AI 文字轉語音朗讀。你聽到的是合成語音，不是真人。",
            tools: "AI 文字轉語音",
          },
          {
            title: "輸出與發布",
            body: "ffmpeg 把畫面和語音合成直式影片，再由工作流程發布。",
            tools: "ffmpeg",
          },
        ],
      },
      alsoFrom: {
        eyebrow: "TYEA 的另一個系列",
        body: "深入訪談金融與商業領域的專業人士，附中英雙語字幕。",
        cta: "認識 YIELD",
      },
    },
  },
};
