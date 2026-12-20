import type { Lang } from "@/lib/i18n";
import type { ByChannel } from "@/lib/site";

/** Copy for the closing call-to-action band that sits above the footer. */
/**
 * default: guest + schools (About, Episodes, episode pages)
 * contact: email + Instagram (the YIELD page, which also has Get involved cards)
 * guests / schools: the For Guests and For Schools pages
 *
 * In contact, guests and schools the primary card is the call to get in
 * touch: by email once site.json has "contactEmail", until then by an
 * Instagram message to @yield_tyea. Lines that differ between the two give
 * both: { email: …, dm: … } (lib/site.ts).
 */
export type ClosingVariant = "default" | "contact" | "guests" | "schools";

type Line = string | ByChannel<string>;

export interface ClosingCopy {
  eyebrow: string;
  heading: Line;
  body: Line;
  /** meta: null shows the contact line (the address, or @yield_tyea on Instagram). */
  primary: { label: Line; meta: string | null };
  secondary: { label: string; meta: string } | ByChannel<{ label: string; meta: string }>;
  /** Subject line used when the primary CTA is an email link. */
  emailSubject?: string;
}

export const closingCopy: Record<ClosingVariant, Record<Lang, ClosingCopy>> = {
  default: {
    en: {
      eyebrow: "Get involved",
      heading: "Have a money lesson school skipped?",
      body: "Professionals: record a 45–60 minute conversation, remotely, at a time that suits you. Teachers: every episode is free to use in class.",
      primary: { label: "Be a guest on YIELD", meta: "45–60 min, remote" },
      secondary: { label: "Bring YIELD to your school", meta: "Free to use in class" },
    },
    zh: {
      eyebrow: "一起參與",
      heading: "有一堂學校沒教的理財課，想讓學生聽到？",
      body: "專業人士：以遠端方式錄製 45–60 分鐘的對談，時間由您決定。老師：每一集都可以免費在課堂上使用。",
      primary: { label: "成為 YIELD 來賓", meta: "45–60 分鐘，遠端錄製" },
      secondary: { label: "把 YIELD 帶進學校", meta: "課堂免費使用" },
    },
  },
  contact: {
    en: {
      eyebrow: "Contact",
      heading: "Questions, ideas, or a guest to suggest?",
      body: {
        email: "Write to us by email, or send @yield_tyea a message on Instagram.",
        dm: "Send @yield_tyea a message on Instagram.",
      },
      primary: { label: { email: "Email YIELD", dm: "Message YIELD" }, meta: null },
      secondary: {
        email: { label: "Message us on Instagram", meta: "@yield_tyea" },
        dm: { label: "Contact TYEA", meta: "Guests, schools and everything else" },
      },
      emailSubject: "Hello from the YIELD website",
    },
    zh: {
      eyebrow: "聯絡",
      heading: "有問題、想法，或想推薦來賓？",
      body: { email: "歡迎寫信給我們，或在 Instagram 私訊 @yield_tyea。", dm: "歡迎在 Instagram 私訊 @yield_tyea。" },
      primary: { label: { email: "寫信給 YIELD", dm: "私訊 YIELD" }, meta: null },
      secondary: {
        email: { label: "Instagram 私訊", meta: "@yield_tyea" },
        dm: { label: "聯絡 TYEA", meta: "來賓、學校與其他事情" },
      },
      emailSubject: "來自 YIELD 網站",
    },
  },
  guests: {
    en: {
      eyebrow: "Be on YIELD",
      heading: { email: "Happy to talk? Send Calix an email.", dm: "Happy to talk? Send Calix a message." },
      body: "Tell us what you do and one question you think a 16-year-old should be asking. You'll get the questions in advance and see the edit before anything goes public.",
      primary: { label: { email: "Email Calix", dm: "Message Calix" }, meta: null },
      secondary: { label: "Watch the latest episode", meta: "See the format first" },
      emailSubject: "Guest on YIELD",
    },
    zh: {
      eyebrow: "成為來賓",
      heading: { email: "願意聊聊嗎？歡迎寫信給 Calix。", dm: "願意聊聊嗎？歡迎私訊 Calix。" },
      body: "請簡單介紹您的工作，以及一個您覺得 16 歲學生應該問的問題。題目會事先提供，影片公開前也會先請您看過剪輯。",
      primary: { label: { email: "寫信給 Calix", dm: "私訊 Calix" }, meta: null },
      secondary: { label: "先看最新一集", meta: "了解節目形式" },
      emailSubject: "擔任 YIELD 來賓",
    },
  },
  schools: {
    en: {
      eyebrow: "For schools &\u00a0teachers",
      heading: "Want to use YIELD in class?",
      body: "Every episode is free to watch and to show in class, with English and Traditional Chinese subtitles. We're starting conversations with schools in Taipei first.",
      primary: { label: { email: "Email us about your class", dm: "Message us about your class" }, meta: null },
      secondary: { label: "Browse episodes", meta: "Free, with chapters" },
      emailSubject: "YIELD for my class",
    },
    zh: {
      eyebrow: "給學校與老師",
      heading: "想在課堂上使用 YIELD？",
      body: "每一集都可以免費觀看、在課堂上播放，並附中英雙語字幕。我們會先從台北的學校開始洽談。",
      primary: { label: { email: "來信討論您的課堂", dm: "私訊討論您的課堂" }, meta: null },
      secondary: { label: "瀏覽所有集數", meta: "免費，附章節" },
      emailSubject: "在課堂使用 YIELD",
    },
  },
};
