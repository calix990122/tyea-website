import type { Lang } from "@/lib/i18n";
import type { Channeled } from "@/lib/site";

/**
 * Words on the Contact page (/contact/, /zh/contact/).
 * There is no backend and no form: every tile opens the visitor's email app
 * with a subject filled in (subjects are shared with closing.ts). The only
 * address shown is site.contactEmail (src/content/site.json). While that is
 * null, every tile opens an Instagram message to @yield_tyea instead, and the
 * lines written { email: …, dm: … } show their dm wording (lib/site.ts).
 */
export interface ContactTile {
  title: string;
  text: string;
  /** Optional link to the matching page ("What guests can expect"). */
  more?: string;
}

export interface ContactCopy {
  meta: { title: string; description: Channeled<string> };
  hero: {
    eyebrow: string[];
    title: string;
    lead: Channeled<string>;
    body: Channeled<string>;
    formLink: string;
    scrollCue: Channeled<string>;
  };
  tiles: {
    guest: ContactTile;
    schools: ContactTile;
    other: ContactTile;
    follow: ContactTile;
    /** Read by screen readers after the contact line, so each tile's link says what it is for. */
    emailContext: { guest: string; schools: string; other: string };
  };
  guide: {
    eyebrow: Channeled<string>;
    title: Channeled<string>;
    intro: string;
    boxes: { label: string; items: string[] }[];
    /** Over the address (or the handle) in the box beside the button. */
    copyLabel: Channeled<string>;
    writeCta: Channeled<string>;
  };
}

export const contactCopy: Record<Lang, ContactCopy> = {
  en: {
    meta: {
      title: "Contact",
      description: {
        email:
          "Email TYEA about being a YIELD guest, using episodes in class, or anything else. Pick a tile and your email app opens with the subject already filled in.",
        dm: "Contact TYEA about being a YIELD guest, using episodes in class, or anything else. Every tile opens a message to @yield_tyea on Instagram.",
      },
    },
    hero: {
      eyebrow: ["Contact", "TYEA"],
      title: "Contact",
      lead: {
        email: "Write to us. Guests, teachers and everyone else reach the same inbox.",
        dm: "Message us on Instagram. Guests, teachers and everyone else reach the same inbox.",
      },
      body: {
        email:
          "Pick the tile that fits and your email app opens with the subject filled in. TYEA is run by a student, so a reply can take a little while.",
        dm: "Every tile opens a message to @yield_tyea on Instagram: say in your first line what it is about. TYEA is run by a student, so a reply can take a little while.",
      },
      formLink: "Prefer a form?",
      scrollCue: "What to include",
    },
    tiles: {
      guest: {
        title: "Be a guest",
        text: "For professionals in finance, business and economics. About 45–60 minutes, recorded remotely.",
        more: "What guests can expect",
      },
      schools: {
        title: "Schools &\u00a0teachers",
        text: "Free to use in class. We are starting with schools in Taipei.",
        more: "For schools &\u00a0teachers",
      },
      other: {
        title: "Everything else",
        text: "Questions, ideas, a guest to suggest, or something we should correct.",
      },
      follow: {
        title: "Follow",
        text: "@yield_tyea on every platform.",
      },
      emailContext: { guest: " about being a guest", schools: " about using YIELD in class", other: " about anything else" },
    },
    guide: {
      eyebrow: "Before you write",
      title: { email: "What to put in your email", dm: "What to put in your message" },
      intro: "A few lines are enough. These help Calix reply properly.",
      boxes: [
        {
          label: "If you are a professional",
          items: [
            "Your name, role and organisation",
            "A topic or question you could talk about",
            "Your time zone and a few times that suit you",
          ],
        },
        {
          label: "If you are a teacher",
          items: ["Your school and the class you teach", "The topic or episode you have in mind", "When you would like to use it"],
        },
        {
          label: "Anything else",
          items: ["Who you are", "What it is about", "A link, if it helps"],
        },
      ],
      copyLabel: { email: "No email app? Copy the address:", dm: "Or look us up on Instagram:" },
      writeCta: { email: "Write to us", dm: "Message us" },
    },
  },
  zh: {
    meta: {
      title: "聯絡我們",
      description: {
        email: "寫信給 TYEA：想成為 YIELD 來賓、想在課堂上使用節目，或其他任何事都歡迎。點選合適的區塊，郵件程式就會開啟並填好主旨。",
        dm: "聯絡 TYEA：想成為 YIELD 來賓、想在課堂上使用節目，或其他任何事都歡迎。每個區塊都會開啟 Instagram 私訊 @yield_tyea。",
      },
    },
    hero: {
      eyebrow: ["聯絡", "TYEA"],
      title: "聯絡我們",
      lead: {
        email: "歡迎來信。來賓、老師和其他所有人，都寄到同一個信箱。",
        dm: "歡迎私訊。來賓、老師和其他所有人，都傳到同一個 Instagram 帳號。",
      },
      body: {
        email: "選擇合適的區塊，郵件程式就會開啟並填好主旨。TYEA 由學生經營，回覆可能需要一些時間。",
        dm: "每個區塊都會在 Instagram 開啟與 @yield_tyea 的私訊，請在第一句說明來意。TYEA 由學生經營，回覆可能需要一些時間。",
      },
      formLink: "想改用表單？",
      scrollCue: { email: "信裡寫什麼", dm: "訊息寫什麼" },
    },
    tiles: {
      guest: {
        title: "成為來賓",
        text: "給金融、商業與經濟領域的專業人士。錄製約 45–60 分鐘，遠端進行。",
        more: "來賓須知",
      },
      schools: {
        title: "學校與老師",
        text: "課堂免費使用，先從台北的學校開始。",
        more: "給學校與老師",
      },
      other: {
        title: "其他事情",
        text: "問題、想法、想推薦的來賓，或是需要更正的地方。",
      },
      follow: {
        title: "追蹤我們",
        text: "每個平台都是 @yield_tyea。",
      },
      emailContext: { guest: "，詢問擔任來賓", schools: "，詢問在課堂使用 YIELD", other: "，詢問其他事情" },
    },
    guide: {
      eyebrow: { email: "寫信之前", dm: "傳訊息之前" },
      title: { email: "信裡要寫什麼", dm: "訊息要寫什麼" },
      intro: "幾行字就夠了。寫清楚這些，Calix 比較能好好回覆。",
      boxes: [
        {
          label: "如果您是專業人士",
          items: ["您的姓名、職稱與服務單位", "您可以聊的主題或問題", "您的時區，以及方便錄製的時段"],
        },
        {
          label: "如果您是老師",
          items: ["您的學校與任教的課程", "您想使用的主題或集數", "預計使用的時間"],
        },
        {
          label: "其他事情",
          items: ["簡單介紹一下您自己", "想談的事情", "相關連結（如果有的話）"],
        },
      ],
      copyLabel: { email: "沒有郵件程式？請複製信箱：", dm: "也可以在 Instagram 搜尋：" },
      writeCta: { email: "寫信給我們", dm: "私訊我們" },
    },
  },
};
