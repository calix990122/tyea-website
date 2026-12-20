import type { Localized } from "@/lib/i18n";
import type { TopicKey } from "@/lib/episodes";

/**
 * Topic areas YIELD covers or plans to cover (from the project brief).
 * Whether a topic counts as "covered" is worked out from yield-episodes.json,
 * so this file only changes if the list of topics itself changes.
 * In an English name, write "&\u00a0" (a no-break space after the ampersand),
 * so a line never ends on "&" with the last word alone on the next one.
 */
export const TOPICS: Record<TopicKey, { label: Localized; blurb: Localized }> = {
  investing: {
    label: { en: "Investing basics", zh: "投資入門" },
    blurb: {
      en: "Stocks, ETFs and REITs: what you actually own when you buy one, and what can go wrong.",
      zh: "股票、ETF、REIT：買下去之後，實際擁有的是什麼，又可能出什麼錯。",
    },
  },
  "real-estate": {
    label: { en: "Real estate &\u00a0REITs", zh: "不動產與 REIT" },
    blurb: {
      en: "How property works as an investment, and how people take part without buying a whole building.",
      zh: "不動產怎麼當成投資，以及不用買下整棟樓也能參與的方式。",
    },
  },
  careers: {
    label: { en: "Careers in finance &\u00a0business", zh: "金融與商業職涯" },
    blurb: {
      en: "What the jobs look like day to day, how people got there, and what they would tell a 16-year-old.",
      zh: "這些工作每天實際在做什麼、他們怎麼走到這裡，以及想對 16 歲的學生說什麼。",
    },
  },
  budgeting: {
    label: { en: "Budgeting &\u00a0saving", zh: "預算與儲蓄" },
    blurb: {
      en: "Where your money goes each month, and simple habits for keeping some of it.",
      zh: "每個月的錢都花去哪裡，以及把一部分留下來的簡單習慣。",
    },
  },
  entrepreneurship: {
    label: { en: "Entrepreneurship", zh: "創業" },
    blurb: {
      en: "Starting something of your own: the money side, the risks, and the first steps.",
      zh: "開始自己的事業：錢怎麼算、風險在哪，以及第一步怎麼走。",
    },
  },
  behavioural: {
    label: { en: "Behavioural economics", zh: "行為經濟學" },
    blurb: {
      en: "Why people make money decisions that don't add up on paper, and how to catch yourself doing it.",
      zh: "為什麼人常做出算起來不合理的金錢決定，以及怎麼察覺自己也在這樣做。",
    },
  },
  macro: {
    label: { en: "Macro trends", zh: "總體經濟趨勢" },
    blurb: {
      en: "Interest rates, inflation and housing prices: the big numbers that shape your choices.",
      zh: "利率、通膨、房價：這些大數字怎麼影響日常的選擇。",
    },
  },
  fintech: {
    label: { en: "Fintech", zh: "金融科技" },
    blurb: {
      en: "Apps, digital payments and new ways of moving money, and what to check before you trust one.",
      zh: "理財 App、電子支付與新的金流方式，以及使用前該先確認的事。",
    },
  },
  consumer: {
    label: { en: "Responsible consumer decisions", zh: "負責任的消費選擇" },
    blurb: {
      en: "Spending with your eyes open: subscriptions, instalments and the true cost of things.",
      zh: "看清楚再花錢：訂閱制、分期付款，以及東西真正的成本。",
    },
  },
  "sports-ent": {
    label: { en: "Business of sports, entertainment &\u00a0arts", zh: "運動、娛樂與藝術產業的商業面" },
    blurb: {
      en: "How teams, shows and artists actually make money.",
      zh: "球隊、演出和創作者實際上怎麼賺錢。",
    },
  },
};
