import type { Lang } from "@/lib/i18n";

/**
 * Words on the About page (/about/, /zh/about/).
 * Facts come from the project brief. Episode facts (guests, dates, counts)
 * are read from src/content/yield-episodes.json by the page, not written here.
 */
export interface AboutCopy {
  meta: { title: string; description: string };
  hero: {
    eyebrow: string[];
    /** h1, one entry per line */
    titleLines: string[];
    problemLabel: string;
    /** The problem, from the brief (lights up word by word as it is read). */
    problem: string;
    factsLabel: string;
  };
  facts: {
    startedValue: string;
    started: string;
    episodes: string;
    shorts: string;
    agesValue: string;
    ages: string;
  };
  format: {
    eyebrow: string;
    title: string;
    cta: string;
    items: { title: string; body: string }[];
  };
  story: {
    eyebrow: string;
    title: string;
    startDate: string;
    startLabel: string;
    startTitle: string;
    startText: string;
    /**
     * `who` is the guest line from yield-episodes.json ("Eric Lin, General Manager,
     * Millerful No.1 REIT" / "樂富一號 REIT 總經理林超驊"); dates are formatted by the page.
     * `shorts` counts only the Shorts that are on YouTube (a Short without a
     * YouTube id is not out yet), the same count as the facts row.
     */
    episodeText: (a: { who: string; recorded: string | null; published: string; shorts: number }) => string;
    nextDate: string;
    nextTitle: (n: number) => string;
    nextText: string;
  };
  founder: {
    eyebrow: string;
    draftLabel: string;
    signature: string;
    plateCaption: string;
  };
  mission: { eyebrow: string; text: string };
  values: { eyebrow: string; title: string; items: { title: string; body: string }[] };
  name: { eyebrow: string; word: string; text: string };
}

export const aboutCopy: Record<Lang, AboutCopy> = {
  en: {
    meta: {
      title: "About TYEA and its founder, Cheng-Hsi (Calix) Lu",
      description:
        "Taiwan Youth Economics Academy (TYEA) is a student-led initiative founded in 2026 by Cheng-Hsi (Calix) Lu. It runs two free series: YIELD and 8.bit.money.",
    },
    hero: {
      eyebrow: ["About", "TYEA"],
      titleLines: ["Why TYEA", "exists"],
      problemLabel: "The problem",
      problem:
        "Taiwan's school curricula spend years on calculus and almost no time on how compound interest, taxes, a bank loan or an investment actually work. Students who learn it usually learn it from parents who happen to work in finance, or from English-language content many can't easily follow. TYEA is here to close that gap, with free content in formats teenagers actually watch.",
      factsLabel: "TYEA so far",
    },
    facts: {
      startedValue: "2026",
      started: "Year TYEA started",
      episodes: "YIELD episodes published",
      shorts: "YIELD Shorts on YouTube",
      agesValue: "13–20",
      ages: "Ages YIELD is made for",
    },
    format: {
      eyebrow: "YIELD's format",
      title: "Recorded, subtitled, free to watch",
      cta: "Watch the latest episode",
      items: [
        {
          title: "Recorded remotely or in person",
          body: "Each conversation is recorded on Riverside or Zoom at a time that suits the guest, or in person, and edited before it is published.",
        },
        {
          title: "A 15–20 minute episode",
          body: "Every recording becomes a full YouTube episode of about 15–20 minutes, split into chapters so you can jump to the part you want.",
        },
        {
          title: "Plus 5–6 vertical Shorts",
          body: "The sharpest moments are cut into 5–6 vertical Shorts for Instagram Reels, TikTok and YouTube Shorts.",
        },
        {
          title: "English and 繁中 subtitles",
          body: "Every episode carries burned-in English and Traditional Chinese subtitles, whatever language the guest speaks. EP 1, EP 2 and EP 3 were recorded in Mandarin.",
        },
        {
          title: "A speaker mix we are aiming for",
          body: "Our goal is about 80% international and 20% Taiwan-based professionals. Wherever a guest is based, every episode is made for students in Taiwan.",
        },
      ],
    },
    story: {
      eyebrow: "The story so far",
      title: "Built one episode at a time",
      startDate: "2026",
      startLabel: "2026",
      startTitle: "TYEA and YIELD begin",
      startText:
        "Cheng-Hsi (Calix) Lu starts TYEA and its first series, YIELD: recorded conversations with people who work in finance and business.",
      episodeText: ({ who, recorded, published, shorts }) =>
        `A conversation with ${who}. ${recorded ? `Recorded ${recorded}, published ${published}` : `Published ${published}`}${
          shorts > 0 ? `, with ${shorts} ${shorts === 1 ? "Short" : "Shorts"} on YouTube` : ""
        }.`,
      nextDate: "Next",
      nextTitle: (n) => `Coming soon: Episode ${n}`,
      nextText: "The next conversation is being prepared. Follow @yield_tyea to know when it's out.",
    },
    founder: {
      eyebrow: "A note from the founder",
      draftLabel: "Draft: Calix to approve",
      signature: "Cheng-Hsi (Calix) Lu, founder of TYEA and host of YIELD",
      plateCaption: "YIELD by TYEA",
    },
    mission: {
      eyebrow: "Mission",
      text: "Taiwan Youth Economics Academy (TYEA) is a student-led initiative teaching the personal finance and economics school never covers, so students aren't figuring out money for the first time at 22, alone.",
    },
    values: {
      eyebrow: "Values",
      title: "What we hold to",
      items: [
        {
          title: "Accessibility",
          body: "Free, online and bilingual. Everything TYEA makes costs nothing to watch, and every YIELD episode has English and Traditional Chinese subtitles.",
        },
        {
          title: "Real mechanisms and real people, not hype",
          body: "We show how money actually works: on YIELD, people who do the work explain what a REIT is or where a first paycheck went; on 8.bit.money, one mechanism at a time.",
        },
        {
          title: "Consistency",
          body: "Recurring series, not one-off events: every YIELD episode follows the same format, and 8.bit.money posts a new video every day.",
        },
        {
          title: "Global but grounded",
          body: "YIELD looks for speakers from around the world and makes every episode for students in Taiwan; 8.bit.money speaks English to teens everywhere.",
        },
      ],
    },
    name: {
      eyebrow: "Why the name",
      word: "YIELD",
      text: "YIELD is a real finance term (bond yield, dividend yield), and in everyday English it means to produce a return, which is the point of learning about money.",
    },
  },
  zh: {
    meta: {
      title: "關於 TYEA 與創辦人呂乘曦",
      description:
        "TYEA 是呂乘曦（Calix Lu）在 2026 年創立、由學生主導的計畫，經營 YIELD 與 8.bit.money 兩個免費系列。",
    },
    hero: {
      eyebrow: ["關於", "TYEA"],
      titleLines: ["為什麼", "有 TYEA"],
      problemLabel: "問題在哪裡",
      problem:
        "台灣的課程花好幾年教微積分，卻幾乎不教複利、稅、銀行貸款或投資實際上怎麼運作。會這些的學生，多半是因為爸媽剛好在金融業工作，或是自己去看不一定看得懂的英文內容。TYEA 想補上這個缺口：用青少年真的會看的形式，免費提供。",
      factsLabel: "TYEA 至今",
    },
    facts: {
      startedValue: "2026",
      started: "TYEA 創立年份",
      episodes: "YIELD 已上線集數",
      shorts: "YIELD 的 YouTube 短影音",
      agesValue: "13–20",
      ages: "YIELD 鎖定的觀眾年齡",
    },
    format: {
      eyebrow: "YIELD 的形式",
      title: "錄製、雙語字幕、免費觀看",
      cta: "觀看最新一集",
      items: [
        {
          title: "遠端或面對面錄製",
          body: "對談透過 Riverside 或 Zoom 遠端錄製，時間配合來賓；也可以面對面錄製。剪輯完成後才會上線。",
        },
        {
          title: "每集約 15–20 分鐘",
          body: "每次錄製都會剪成一集約 15–20 分鐘的 YouTube 完整節目，並分成章節，方便直接跳到想看的段落。",
        },
        {
          title: "再加上 5–6 支直式短影音",
          body: "最精彩的片段會剪成 5–6 支直式短影音，放上 Instagram Reels、TikTok 和 YouTube Shorts。",
        },
        {
          title: "中英雙語字幕",
          body: "不論來賓說哪一種語言，每一集都有內嵌的中英雙語字幕。EP 1、EP 2 和 EP 3 都以華語錄製。",
        },
        {
          title: "我們期望的來賓組成",
          body: "我們的目標是約 80% 國際來賓、20% 台灣在地的專業人士。不論來賓在哪裡工作，每一集都是為台灣的學生而做。",
        },
      ],
    },
    story: {
      eyebrow: "到目前為止",
      title: "一集一集做出來",
      startDate: "2026 年",
      startLabel: "2026",
      startTitle: "TYEA 與 YIELD 誕生",
      startText: "呂乘曦創立 TYEA，並推出第一個系列 YIELD：與金融和商業領域工作者對談的錄製節目。",
      episodeText: ({ who, recorded, published, shorts }) =>
        `與${who}的對談。${recorded ? `${recorded}錄製，${published}上線` : `${published}上線`}${
          shorts > 0 ? `，另有 ${shorts} 支 YouTube 短影音` : ""
        }。`,
      nextDate: "下一集",
      nextTitle: (n) => `第 ${n} 集即將推出`,
      nextText: "下一位來賓的訪談正在準備中。追蹤 @yield_tyea，上線時第一個知道。",
    },
    founder: {
      eyebrow: "創辦人的話",
      draftLabel: "草稿：待 Calix 確認",
      signature: "呂乘曦（Calix Lu），TYEA 創辦人、YIELD 主持人",
      plateCaption: "YIELD by TYEA",
    },
    mission: {
      eyebrow: "使命",
      text: "Taiwan Youth Economics Academy（TYEA）是由學生主導的計畫，教學校從來不教的個人理財與經濟學，讓學生不必等到 22 歲，才第一次獨自摸索怎麼管錢。",
    },
    values: {
      eyebrow: "我們在乎的事",
      title: "我們堅持的四件事",
      items: [
        {
          title: "沒有門檻",
          body: "免費、上網就能看。TYEA 做的內容都不用錢，YIELD 每一集都附中英雙語字幕。",
        },
        {
          title: "講真實的機制、找真實的人，不炒作",
          body: "我們講錢實際上怎麼運作：在 YIELD，由實際做這些事的人來講 REIT 是什麼、第一份薪水去了哪裡；在 8.bit.money，一次講懂一個機制。",
        },
        {
          title: "持續做下去",
          body: "持續的系列，不是一次性的活動：YIELD 每一集都用同樣的形式，8.bit.money 每天一支新影片。",
        },
        {
          title: "放眼國際，扎根台灣",
          body: "YIELD 邀請世界各地的來賓，每一集都為台灣的學生而做；8.bit.money 用英文說給世界各地的青少年聽。",
        },
      ],
    },
    name: {
      eyebrow: "為什麼叫 YIELD",
      word: "YIELD",
      text: "YIELD 本身就是金融用語，例如債券殖利率、股息殖利率；在日常英文裡，它的意思是「產生回報」，而這正是學習理財的意義。",
    },
  },
};

/**
 * Founder note, in Calix's own words (the 繁中 is a translation of it).
 * While `approved` is false the page shows a visible "Draft: Calix to
 * approve" label; set it back to false if the text is ever redrafted.
 */
export const founderNote: { approved: boolean } & Record<Lang, { text: string }> = {
  approved: true,
  en: {
    text: "I started YIELD because school spent years on calculus and almost no time on how a loan, a tax bill or an investment actually works, and I didn't want my friends figuring out money for the first time at 22, alone. I was also scared about growing into adulthood and not knowing how to manage my money. I'm an introvert, so emailing executives and then interviewing them on camera was the hardest part of this project, and the part I learned the most from. What surprised me most is how willing busy people are to answer a student's questions when you ask clearly and do your homework. Next, I want to bring in more guests from outside Taiwan and get these episodes into classrooms.",
  },
  zh: {
    text: "我創辦 YIELD，是因為學校花了好幾年教微積分，卻幾乎沒花時間教貸款怎麼算、稅怎麼繳、投資實際上怎麼運作，而我不希望身邊的朋友到了 22 歲，才第一次獨自摸索怎麼管錢。我自己也很害怕長大成人之後，還不知道該怎麼管理自己的錢。我個性內向，所以寫信給企業高層，然後在鏡頭前訪問他們，是這個計畫最難的部分，也是我學到最多的部分。最讓我意外的是，只要問題問得清楚、功課做足，再忙的人也很願意回答學生的問題。接下來，我想邀請更多台灣以外的來賓，也想讓這些影片走進教室。",
  },
};
