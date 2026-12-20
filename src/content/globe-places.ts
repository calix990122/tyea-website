/**
 * Places named in TYEA's videos, pinned on the home hero's globe. Clicking a
 * pin flies into the place and shows the moments that mention it, each
 * playing from that point (tyea/HeroGlobe.tsx, motion/dom/journey.ts).
 *
 * Only places actually said (or shown on screen) in a published video, with
 * the time from the subtitle files that match the published upload (EP1:
 * YIELD_Ep1_spedup SRTs; EP2: the v6 SRTs; see EPISODE-FACTCHECK.md). The
 * lines below describe the moment; they don't repeat the figures or claims
 * the fact-check file rules out (no "No. 1 in the world", no deal sizes, no
 * "12 hours behind", nothing cross-strait). Not pinned on purpose: Shanghai
 * (an interview trip in EP1; mainland pins invite a political reading),
 * Singapore and Germany (EP1's deal story, whose specifics are unverified),
 * China (only in a job title), and the steakhouse in EP2 (no city named).
 *
 * moment.episode: a YIELD episode's slug (yield-episodes.json) and `t`, the
 * second the mention starts. moment.eightBit: the title of a video in
 * 8bitmoney-featured.json (8.bit.money's scripts have no timings, so it links
 * to the whole reel).
 */
export interface PlaceMoment {
  episode?: { slug: string; t: number };
  eightBit?: { title: string };
  /** One neutral line on what is said there. */
  line: { en: string; zh: string };
}

export interface GlobePlace {
  id: string;
  name: { en: string; zh: string };
  lat: number;
  lon: number;
  moments: PlaceMoment[];
}

export const GLOBE_PLACES: GlobePlace[] = [
  {
    id: "taiwan",
    name: { en: "Taiwan", zh: "台灣" },
    lat: 23.7,
    lon: 121.0,
    moments: [
      {
        episode: { slug: "ep1-eric-lin-reits", t: 96 },
        line: {
          en: "Eric Lin explains what a REIT listed on the Taiwan Stock Exchange is.",
          zh: "林超驊說明在臺灣證券交易所上市的 REIT 是什麼。",
        },
      },
      {
        episode: { slug: "ep1-eric-lin-reits", t: 486 },
        line: {
          en: "Taoyuan: Lin names TaiMall as one of the properties in his fund.",
          zh: "桃園：林超驊提到臺茂購物中心是基金持有的物件之一。",
        },
      },
      {
        episode: { slug: "ep1-eric-lin-reits", t: 562 },
        line: {
          en: "Taipei: Xinyi and Da'an, named as prime districts where a first home is hard to buy.",
          zh: "台北：信義計畫區和大安區被點名為精華區，第一間房不容易買。",
        },
      },
    ],
  },
  {
    id: "hong-kong",
    name: { en: "Hong Kong", zh: "香港" },
    lat: 22.32,
    lon: 114.17,
    moments: [
      {
        episode: { slug: "ep1-eric-lin-reits", t: 210 },
        line: {
          en: "One stop in Eric Lin's early career.",
          zh: "林超驊早年職涯的一站。",
        },
      },
    ],
  },
  {
    id: "new-york",
    name: { en: "New York", zh: "紐約" },
    lat: 40.71,
    lon: -74.01,
    moments: [
      {
        episode: { slug: "ep1-eric-lin-reits", t: 572 },
        line: {
          en: "Lin compares Taipei's prime districts with Manhattan, where new graduates can't buy either.",
          zh: "林超驊拿曼哈頓來比較：在那裡，剛畢業的人一樣買不起精華地段。",
        },
      },
      {
        episode: { slug: "ep2-daniel-tseng-corning", t: 235 },
        line: {
          en: "Daniel Tseng on starting his day with calls to the US, and the time difference with New York.",
          zh: "曾崇凱談一早就和美國開會，以及和紐約的時差。",
        },
      },
    ],
  },
  {
    id: "united-states",
    name: { en: "United States", zh: "美國" },
    lat: 39.5,
    lon: -98.35,
    moments: [
      {
        episode: { slug: "ep1-eric-lin-reits", t: 162 },
        line: {
          en: "After university in Taiwan, Eric Lin went to the US.",
          zh: "林超驊大學畢業後去了美國。",
        },
      },
      {
        episode: { slug: "ep1-eric-lin-reits", t: 422 },
        line: {
          en: "Lin says the REIT idea started in the US.",
          zh: "林超驊說，REIT 的概念最早出現在美國。",
        },
      },
      {
        eightBit: { title: "Why do airlines sell more tickets than seats?" },
        line: {
          en: "The video explains a US rule on paying passengers who are bumped from a full flight.",
          zh: "影片說明美國對於機位超賣、被拒絕登機的乘客該怎麼補償的規定。",
        },
      },
    ],
  },
];
