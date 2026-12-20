import type { Lang } from "@/lib/i18n";
import type { ByChannel } from "@/lib/site";

/**
 * Words for the second half of the home page (sections 5-10):
 * topics table, "how an episode is made", platforms, Shorts rail,
 * get involved, FAQ. Edit text here; the layout code reads it.
 *
 * Words in {curly braces} are filled in by the site (counts, names).
 * Keep them when you edit a line.
 */

/** Fills "{name}" placeholders: fill("{n} topics", { n: 10 }) gives "10 topics". */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export interface FaqItem {
  q: string;
  a: string;
  /** Show the EN + 繁中 disclaimer under this answer. */
  disclaimer?: boolean;
  /**
   * Show the contact line under this answer as a link: TYEA's address, with
   * this subject line, or while site.json has no address, an Instagram
   * message to @yield_tyea.
   */
  email?: string;
}

export interface ProcessStep {
  title: string;
  body: string;
  /**
   * Short facts shown as a small caps line ("45–60 min · Riverside · Zoom").
   * Chinese characters inside an English item ("EN + 繁中") are tagged as
   * Chinese for screen readers automatically.
   */
  meta: string[];
}

export interface HomeBCopy {
  topics: {
    eyebrow: string[];
    title: string;
    countLabel: string;
    countDetail: string;
    columns: { topic: string; otherLang: string; status: string; episodes: string };
    /** Between a column name and its value, read out by screen readers ("Status: Covered"). */
    labelSeparator: string;
    covered: string;
    planned: string;
    none: string;
    watchLabel: string;
    noEpisode: string;
    suggestPrompt: string;
    suggestLink: string;
    suggestSubject: string;
    footerLabel: string;
    footerSubject: string;
    cta: string;
  };
  process: {
    eyebrow: string[];
    title: string;
    intro: string;
    stepLabel: string;
    moreLabel: string;
    /** Joins a step's facts when they are read out as one line: ", " or "、". */
    listJoiner: string;
    steps: ProcessStep[];
  };
  platforms: {
    eyebrow: string;
    title: string;
    intro: string;
    alsoFrom: string;
    subscribe: string;
  };
  shorts: {
    eyebrow: string[];
    title: string;
    intro: string;
    allLink: string;
    carouselLabel: string;
    prev: string;
    next: string;
  };
  involved: {
    heading: string;
    guest: {
      title: string;
      body: string;
      ask: string;
      watch: string;
      /** The contact row: by email, or by Instagram message while site.json has no address (lib/site.ts). */
      email: ByChannel<string>;
      /** Screen readers only, after `email`: what the message is about. */
      emailContext: string;
      emailSubject: string;
    };
    school: {
      title: string;
      body: string;
      free: string;
      browse: string;
      email: ByChannel<string>;
      /** Screen readers only, after `email`: what the message is about. */
      emailContext: string;
      emailSubject: string;
    };
  };
  faq: {
    title: string;
    intro: string;
    tabsLabel: string;
    groups: { id: "watching" | "guests" | "schools"; label: string; items: FaqItem[] }[];
  };
}

export const homeBCopy: Record<Lang, HomeBCopy> = {
  en: {
    topics: {
      eyebrow: ["Topics", "Covered and planned"],
      title: "What we talk about",
      countLabel: "topics on the list",
      countDetail: "{covered} covered so far, {planned} planned",
      columns: { topic: "Topic", otherLang: "繁中", status: "Status", episodes: "Episodes" },
      labelSeparator: ": ",
      covered: "Covered",
      planned: "Planned",
      none: "None yet",
      watchLabel: "Watch",
      noEpisode: "No episode on this one yet.",
      suggestPrompt: "Know someone who could explain it?",
      suggestLink: "Suggest a guest",
      suggestSubject: "Guest idea: {topic}",
      footerLabel: "A question we should ask?",
      footerSubject: "Question idea for YIELD",
      cta: "Browse all episodes",
    },
    process: {
      eyebrow: ["Process", "5 steps"],
      title: "How an episode is made",
      intro: "From a question students actually ask to an episode with subtitles in two languages.",
      stepLabel: "Step",
      moreLabel: "More for guests",
      listJoiner: ", ",
      steps: [
        {
          title: "Invite",
          body: "We write to a professional with a question students actually ask.",
          meta: ["Finance", "Business", "Economics"],
        },
        {
          title: "Prepare",
          body: "The questions are shared in advance, so there are no surprises on the day.",
          meta: ["Questions in advance"],
        },
        {
          title: "Record",
          body: "45–60 minutes, remotely on Riverside or Zoom at a time that suits the guest, or in person.",
          meta: ["45–60 min", "Riverside", "Zoom", "In person"],
        },
        {
          title: "Edit and review",
          body: "Cut to 15–20 minutes with English and Traditional Chinese subtitles. The guest sees the edit before it goes public.",
          meta: ["15–20 min", "EN + 繁中 subtitles"],
        },
        {
          title: "Share",
          body: "Published on YouTube, plus 5–6 Shorts for Instagram Reels, TikTok and YouTube Shorts.",
          meta: ["YouTube", "Reels", "TikTok", "Shorts"],
        },
      ],
    },
    platforms: {
      eyebrow: "Platforms",
      title: "Watch and follow",
      intro:
        "Full episodes are on YouTube. The Shorts go out on Instagram Reels, TikTok and YouTube Shorts. Same handle everywhere.",
      alsoFrom: "Also from TYEA",
      subscribe: "Subscribe on YouTube",
    },
    shorts: {
      eyebrow: ["From the episodes", "{count} Shorts"],
      title: "Shorts",
      intro: "Vertical clips cut from each conversation. Start with one, then watch the full episode.",
      allLink: "All Shorts on YouTube",
      carouselLabel: "Shorts",
      prev: "Previous Short",
      next: "Next Short",
    },
    involved: {
      heading: "Get involved",
      guest: {
        title: "Be a guest",
        body: "For professionals in finance, business and economics. One recorded conversation of about 45–60 minutes, at a time that suits you.",
        ask: "What we ask: 45–60 min, remote",
        watch: "Watch a past episode",
        email: { email: "Email us", dm: "Message us on Instagram" },
        emailContext: " about being a guest",
        emailSubject: "Guest on YIELD",
      },
      school: {
        title: "Bring TYEA to your school",
        body: "Every episode is free to use in class, with English and Traditional Chinese subtitles. We're starting with schools in Taipei.",
        free: "Free to use in class",
        browse: "Browse episodes",
        email: { email: "Email us", dm: "Message us on Instagram" },
        emailContext: " about using YIELD in class",
        emailSubject: "YIELD for my class",
      },
    },
    faq: {
      title: "FAQs",
      intro: "Straight answers about watching, being a guest and using YIELD in class.",
      tabsLabel: "FAQ topics",
      groups: [
        {
          id: "watching",
          label: "Watching",
          items: [
            { q: "Is YIELD free?", a: "Yes. Every episode and every Short is free to watch." },
            {
              q: "Which languages are the episodes in?",
              a: "Every episode has English and Traditional Chinese subtitles burned in, whatever language the guest speaks.",
            },
            {
              q: "Is this investment advice?",
              a: "No. YIELD is for learning. Guests explain how things work and what they have seen in their careers, but nothing in an episode is a recommendation to buy or sell anything.",
              disclaimer: true,
            },
            {
              q: "Who makes YIELD?",
              a: "YIELD is a series by TYEA (Taiwan Youth Economics Academy). It's student-led: Cheng-Hsi (Calix) Lu, a student in Taiwan, founded it and hosts it.",
            },
          ],
        },
        {
          id: "guests",
          label: "Guests",
          items: [
            {
              q: "How long is a recording, and where does it happen?",
              a: "About 45–60 minutes. We record remotely on Riverside or Zoom at a time that suits you, or in person. Riverside runs in your browser, so there is nothing to install.",
            },
            {
              q: "I'm not in Taiwan. Can we still record?",
              a: "Yes. Calix is in Taiwan (UTC+8) and works around your time zone.",
            },
            {
              q: "Will I see the questions and the edit first?",
              a: "Yes to both. The questions are shared in advance, and you see the edited episode before anything is published.",
            },
            {
              q: "What does one recording turn into?",
              a: "A full episode of about 15–20 minutes on YouTube, plus 5–6 vertical Shorts for Instagram Reels, TikTok and YouTube Shorts, all with English and Traditional Chinese subtitles. It's made for students aged 13–20 in Taiwan.",
            },
          ],
        },
        {
          id: "schools",
          label: "Schools",
          items: [
            {
              q: "Can I show episodes in class?",
              a: "Yes. Every episode is free to use in class. Chapters let you jump straight to the part you need, and the English and Traditional Chinese subtitles are burned in.",
            },
            {
              q: "How long is an episode?",
              a: "About 15–20 minutes: short enough to watch together and still leave time to talk about it.",
            },
            {
              q: "Do you work with schools yet?",
              a: "We're building partnerships with schools, starting in Taipei. If you'd like your class to be among the first, get in touch.",
              email: "YIELD for my class",
            },
            {
              q: "Will you measure what students learn?",
              a: "That's the plan. We intend to run a short survey before and after with partner classes, to see what students actually learn.",
            },
          ],
        },
      ],
    },
  },
  zh: {
    topics: {
      eyebrow: ["主題", "已談過與規劃中"],
      title: "我們聊什麼",
      countLabel: "個主題",
      countDetail: "已談過 {covered} 個，規劃中 {planned} 個",
      columns: { topic: "主題", otherLang: "English", status: "狀態", episodes: "集數" },
      labelSeparator: "：",
      covered: "已談過",
      planned: "規劃中",
      none: "尚無",
      watchLabel: "觀看",
      noEpisode: "這個主題還沒有節目。",
      suggestPrompt: "認識適合來聊這個主題的人嗎？",
      suggestLink: "推薦來賓",
      suggestSubject: "來賓推薦：{topic}",
      footerLabel: "有想讓我們問來賓的問題嗎？",
      footerSubject: "YIELD 問題建議",
      cta: "瀏覽所有集數",
    },
    process: {
      eyebrow: ["製作流程", "5 個步驟"],
      title: "一集節目怎麼誕生",
      intro: "從一個學生真的會問的問題，到一集附中英雙語字幕的節目。",
      stepLabel: "步驟",
      moreLabel: "給來賓的說明",
      listJoiner: "、",
      steps: [
        {
          title: "邀請",
          body: "我們帶著一個學生真的會問的問題，寫信給一位專業人士。",
          meta: ["金融", "商業", "經濟"],
        },
        {
          title: "準備",
          body: "題目會事先提供，錄製當天不會臨時出題。",
          meta: ["題目事先提供"],
        },
        {
          title: "錄製",
          body: "約 45–60 分鐘，用 Riverside 或 Zoom 遠端錄製，時間配合來賓；也可以面對面錄製。",
          meta: ["45–60 分鐘", "Riverside", "Zoom", "面對面錄製"],
        },
        {
          title: "剪輯與確認",
          body: "剪成 15–20 分鐘，加上中英雙語字幕。影片公開前，來賓會先看過剪輯。",
          meta: ["15–20 分鐘", "中英雙語字幕"],
        },
        {
          title: "發布",
          body: "完整節目在 YouTube 上線，另外剪成 5–6 支短影音，發布在 Instagram Reels、TikTok 與 YouTube Shorts。",
          meta: ["YouTube", "Reels", "TikTok", "Shorts"],
        },
      ],
    },
    platforms: {
      eyebrow: "平台",
      title: "在哪裡看 YIELD",
      intro: "完整節目在 YouTube；短影音發布在 Instagram Reels、TikTok 與 YouTube Shorts。各平台的帳號名稱都是\u00a0{handle}。",
      alsoFrom: "TYEA 的其他計畫",
      subscribe: "在 YouTube 訂閱",
    },
    shorts: {
      eyebrow: ["節目精華", "{count} 支短影音"],
      title: "短影音",
      intro: "從每一集對談剪出的直式短片。先看一支，再看完整的一集。",
      allLink: "在 YouTube 看所有短影音",
      carouselLabel: "短影音",
      prev: "上一支",
      next: "下一支",
    },
    involved: {
      heading: "一起參與",
      guest: {
        title: "成為來賓",
        body: "給金融、商業與經濟領域的專業人士：一次約 45–60 分鐘的錄製對談，時間由您決定。",
        ask: "來賓須知：45–60 分鐘，遠端錄製",
        watch: "先看一集節目",
        email: { email: "寫信給我們", dm: "在 Instagram 私訊我們" },
        emailContext: "，詢問擔任來賓",
        emailSubject: "擔任 YIELD 來賓",
      },
      school: {
        title: "把 TYEA 帶進學校",
        body: "每一集都能免費在課堂上使用，附中英雙語字幕。我們會先從台北的學校開始。",
        free: "課堂免費使用",
        browse: "瀏覽所有集數",
        email: { email: "寫信給我們", dm: "在 Instagram 私訊我們" },
        emailContext: "，詢問在課堂使用 YIELD",
        emailSubject: "在課堂使用 YIELD",
      },
    },
    faq: {
      title: "常見問題",
      intro: "關於觀看節目、擔任來賓，以及在課堂上使用 YIELD 的常見問題，一次說清楚。",
      tabsLabel: "問題分類",
      groups: [
        {
          id: "watching",
          label: "觀眾",
          items: [
            { q: "YIELD 要付費嗎？", a: "不用。每一集正片和每一支短影音都可以免費觀看。" },
            {
              q: "節目是什麼語言？",
              a: "不論來賓說哪種語言，每一集都有內嵌的中英雙語字幕。",
            },
            {
              q: "這是投資建議嗎？",
              a: "不是。YIELD 是為了學習而做的：來賓分享事情怎麼運作、在職涯中看到了什麼，但節目裡的任何內容都不是買進或賣出的建議。",
              disclaimer: true,
            },
            {
              q: "YIELD 是誰做的？",
              a: "YIELD 由 TYEA（Taiwan Youth Economics Academy）製作，是學生主導的計畫，由台灣的學生呂乘曦 Calix Lu 創辦並擔任主持人。",
            },
          ],
        },
        {
          id: "guests",
          label: "來賓",
          items: [
            {
              q: "錄一集要多久？在哪裡錄？",
              a: "大約 45–60 分鐘。可以用 Riverside 或 Zoom 遠端錄製，時間配合您；也可以面對面錄製。Riverside 直接在瀏覽器上執行，不需要安裝任何軟體。",
            },
            {
              q: "我不在台灣，也可以錄嗎？",
              a: "可以。Calix 在台灣（UTC+8），會配合您的時區安排錄製。",
            },
            {
              q: "我能先看到題目和剪輯嗎？",
              a: "都可以。題目會事先提供，影片公開前也會先請您看過剪輯後的版本。",
            },
            {
              q: "錄一次會產出哪些內容？",
              a: "一集約 15–20 分鐘的 YouTube 完整節目，加上 5–6 支直式短影音，發布在 Instagram Reels、TikTok 與 YouTube Shorts，全部附中英雙語字幕。節目是為台灣 13–20 歲的學生而做的。",
            },
          ],
        },
        {
          id: "schools",
          label: "學校",
          items: [
            {
              q: "可以在課堂上播放嗎？",
              a: "可以。每一集都能免費在課堂上使用。章節可以讓您直接跳到需要的段落，中英雙語字幕也已經內嵌在影片裡。",
            },
            {
              q: "一集有多長？",
              a: "大約 15–20 分鐘，適合在課堂上一起看完，還留得下時間討論。",
            },
            {
              q: "你們已經和學校合作了嗎？",
              a: "我們正在和學校建立合作，從台北開始。如果希望您的班級成為第一批合作班級，歡迎與我們聯絡。",
              email: "在課堂使用 YIELD",
            },
            {
              q: "會評估學生學到什麼嗎？",
              a: "會。我們預計和合作班級做一份簡短的前後測問卷，看看學生實際學到了什麼。",
            },
          ],
        },
      ],
    },
  },
};
