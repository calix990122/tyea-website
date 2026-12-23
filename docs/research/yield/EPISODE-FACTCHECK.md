# Episode fact-check (EP1, EP2, EP3)

Checked on 10 Dec 2026 against the burned-in subtitle files (.srt) in the YIELD Drive folders, the upload checklists and edit notes, and the live YouTube pages. The site copy in `src/content/yield-episodes.json` comes from this check.

Use the **Do not use** lists when you write any new copy about these episodes (site, captions, posts).

## EP1 · 林超驊 Eric Lin, 樂富一號 REIT

### Do not use

- “The largest REIT in Taiwan” / 「全臺灣最大的 REIT」 (01:53): flagged unverified in the upload checklist.
- “About US$1.2 billion in total assets” / 「總資產大約 12 億美元」 (01:55): flagged unverified in the upload checklist.
- TaiMall valued at “about NT$17 billion” / 「大概就要 170 億臺幣」 (08:14–08:21): flagged unverified in the upload checklist.
- Initial listing size “NT$10.5 billion” / 「105 億」 (11:29, 12:15): a company size figure.
- Deal figures stated as fact: “at least NT$13–14 billion” / 「至少要 130、140 億」 (12:17, also in the highlights at 00:11) and “over NT$10 billion” / 「一百多億」 (11:52) are estimates in Lin's retelling. The 140 億 stays only inside Short 2's given title.
- Unverified superlatives: TaiMall as “the most profitable shopping mall in Taoyuan” / 「桃園最賺錢的購物中心」 (11:36); “Germany's biggest pension fund” / 「德國最大退休基金」 (12:27); Nomura as “Japan's largest securities firm” / 「日本最大的證券公司」 (03:56).
- Performance claims about the fund's assets: TaiMall as “our cash cow” with “very steady cash flow” and returns that are “very good” (12:58–13:05). The guest runs a listed REIT, so nothing on the page should read as promotion or a recommendation.
- TaiMall deal specifics stated as verified fact (seller identity, co-buyer, 50/50 split, the year-and-a-half wait). If the story is used, attribute it to Lin.
- The “CEO” title (English subtitles at 00:53 and 02:15; Lin's zh line 「這個基金的 CEO」 at 02:15). Show only General Manager (總經理), Millerful No.1 REIT (樂富一號 REIT).
- The 14.6 figure without its attribution (statistics cited by the Central Bank of the ROC (Taiwan), as reported by udn.com).
- The host's add-ons to the 14.6 figure: “No. 1 in the world” / 「全球排名第一」 (00:45–00:48), because the UDN article ranks Taipei first only among the cities it compares (Hong Kong 14.4, Sydney 13.8, London 9.1, Seoul 8.8, New York 7.4); and “save every cent for 14.6 years” / 「一個人要不吃不喝 14.6 年」 (00:48–00:53), which the article doesn't say (price-to-income ratios are normally calculated against household income, not one person's). “Higher than Hong Kong” (14.6 vs 14.4) is in the article, so use it only with that attribution, if at all.
- Government or policy commentary: “Why has Taiwan's government been cooling the housing market? Because property is overheated.” / 「為什麼臺灣政府這幾年在打房？因為房地產過熱了」 (13:33–13:41), and Lin's “blame the government when you can't” / 「買不起就覺得是政府對不起你」 (10:48–10:51) anywhere outside Short 4's given title.
- “A few thousand NT$” as the amount needed to start (the host's question in chapter 03). Lin's answer is NT$10,000.
- Crediting “the worst they can say is no” to Think and Grow Rich as fact; Lin says “I think it was” (16:51).
- Personal details about the host (age, grade, school, contact details), even where the conversation or the YouTube description touches on them.

### Still open (confirm before launch)

- Lin's (and his company's) approval: the checklist made his OK a MUST before publishing, and nothing in Drive shows it was given or that his on-screen figures were verified. Confirm before the page goes live.
  - Update, December 2026: Calix confirmed that Eric Lin approved his quotes, so `guest.approved` is `true` and the quotes show. This does not verify his on-screen figures: they stay off the site.
- Exact runtime: I could not get YouTube's exact length field. The watch page needs a sign-in for player data, and a direct player-API query was blocked in this session. 1055 s rests on the 17:35 label on the channel's Videos tab.
- Short 5 (reel5, 被拒絕？最壞也就這樣) is not on YouTube. I couldn't check Instagram or TikTok, so youtubeId stays null.
- The Shorts' “related segment” ranges come from their titles and the transcript. The reel files have no transcripts in Drive, so the actual clip ranges were not checked. reel4 runs 0:40 against a 20 s related segment.
- The Shorts' actual publish dates were not retrieved. Only their order on the Shorts tab was seen, and it differs from the checklist plan.
- The UDN article attributes 14.6 to domestic and international statistics cited by the central bank but doesn't name the central-bank report. The site's attribution rests on UDN's reporting.
- The recording date (25 Sep 2026, 15:00) rests on the flow sheet, run sheet and brief. No recording metadata was checked.

### Notes from the check

- Timing: YIELD_Ep1_spedup.en.srt and YIELD_Ep1_spedup.zh-TW.srt match the published video. The 11 chapters in the published YouTube description (checked 10 Dec 2026) are the same as the brief's, and each numbered chapter starts in the 2.4–3.1 s chapter-card gap before its question. Intro (0:38) ends the title gap (18.8–38.8 s); Outro (17:13) sits in the 0.6 s pause before Lin's “Thank you, thank you.” (the host's wrap-up starts at 17:07, inside chapter 07). Markers sit up to about 1 s before the last words of the previous section (e.g. 03 at 6:37 while Lin's line ends at 6:38.1), which is harmless rounding. The en and zh files have identical timings (335 cues).
- Speed factor: the “full” SRTs have the same text, with every timestamp 1.13× the sped-up one (last cue 19:46.0 vs 17:29.5). The effective speed-up is 1.13×, not the 1.3× in the filename “YIELD EP1 sped up 1.3x.mp4”; the checklist's end card of about 4.4 s (5 s ÷ 1.13) agrees. Use only the sped-up timings for site links.
- Duration: YouTube shows 17:35 for the published video; the checklist's 17:34 is the local file. durationSec follows YouTube.
- Publish date and time: the channel's RSS feed (saved 10 Dec 2026) lists kielm_fRvcI as published 2026-09-28T10:10:07+00:00, which is 28 Sep 2026 at 18:10:07 Taipei time. `publishedAt` and `publishedTime` in yield-episodes.json use it.
- Source: the published YouTube description links the full article, https://house.udn.com/house/story/123591/9624677 (udn.com 房屋搜奇, 聯合新聞網／綜合報導, 13 Jul 2026), labelled 「中央銀行引用之國內外統計，聯合新聞網報導」. The article reports that, per domestic and international statistics cited by the central bank, Taipei's ratio is 14.6, above Hong Kong 14.4, Sydney 13.8, London 9.1, Seoul 8.8 and New York 7.4, first among the cities compared; it does not name the underlying central-bank report. The link is not in Drive (no EP1 sources.md; the EDIT_NOTES.md and CREDITS.txt in Drive are Ep.2's). The 14.6 line is spoken by the host (00:42–00:53), not by Lin.
- Guest title: the host's zh intro and the published description say 總經理 / General Manager, but the English subtitles render it “CEO” (00:53), and Lin calls himself the fund's CEO in both languages (02:15). Per the brief, the site shows only General Manager (總經理).
- Chapter 03's title is the host's question (幾千塊 / a few thousand NT$; the zh title also says 一間商場, a mall, where the host asked about 一小部分, a small piece). Lin's answer is NT$10,000, so site copy uses NT$10,000, attributed to him.
- Chapter 07 (給 16 歲的自己一句話？) follows the flow sheet's planned question; on camera the host asks about Lin's high-school self (14:48), and his answer is about career choices, not money. The chapter also holds the closing advice (15:26–17:07: stay curious, never say never, give others the chance to say no, 做一天和尚敲一天鐘). Timing is fine, so this is not listed as a chapter issue.
- Language: the conversation is in Mandarin and the English subtitles are a translation, so English quotes are subtitle text, not Lin's own English words.
- Quotes are copied exactly from the sped-up SRTs. Where a quote spans two cues, the cues are joined with one space (the zh SRT uses spaces instead of punctuation); add only surrounding quote marks for display. The intro montage at 01:13 (cue 22) has a shorter version of the second quote without So/所以: “Don't fall in love with your investment.” / 不要愛上你的投資標的.
- Disclaimer: the published YouTube description carries 「本集為教育性質的訪談，不構成任何投資建議，投資有風險，請自行評估。來賓分享為個人觀點，不代表其任職機構立場。」, not the checklist's draft line 本影片僅供教育分享，不構成任何投資建議。 Use the published line on the episode page; EN: This episode is an educational interview, not investment advice. Investing involves risk, so make your own assessment. The guest's views are his own and do not represent his employer.
- Approval: the checklist asked for Lin's OK before publishing (his company may need to approve public use) and lists his on-screen figures as unverified. Nothing in Drive shows they were verified later, so the figures stay off the site.
- Shorts: the checklist plans Short 1 = reel3 (0:34), Short 2 = reel1 (0:50), Short 3 = reel2 (0:39), Short 4 = reel4 (0:40) and Short 5 = reel5 (0:39), about five days apart from D+1. The channel's Shorts tab (default newest-first, checked 10 Dec 2026) lists the four EP1 Shorts as s2sEBfc8594, 9xam_yXwPHY, cC8gBz3ycVY, Lg04P1m7OL0, so they did not go out in the planned order; don't present the planned days as publish dates.
- In the outro the host calls him “Uncle Eric”; on the site use Eric Lin / 林超驊.
- The site's zh copy uses 台 (台北, 台灣), as the published YouTube description does; the subtitles use 臺. Quotes from the subtitles above keep their 臺.
- Recording: 25 Sep 2026, 15:00, per the zh flow sheet and the Riverside run sheet; recorded in Mandarin, with bilingual subtitles added in post.

Duration evidence: YouTube shows the published EP1 (kielm_fRvcI) at 17:35 on the channel's Videos tab (checked 10 Dec 2026), so 1055 s. The upload checklist lists the local file “YIELD EP1 sped up 1.3x.mp4” at 17:34. Cross-check: the sped-up SRT's last cue ends at 00:17:29,529 (1049.5 s), and the checklist puts the end card at about 4.4 s, giving about 17:34. The 1 s gap is rounding, so the site uses YouTube's 17:35.

### Sources and credits

- Taipei house-price-to-income ratio of 14.6: domestic and international statistics cited by the Central Bank of the Republic of China (Taiwan), as reported by udn.com (聯合新聞網), 13 July 2026 / 臺北市房價所得比 14.6 倍：中央銀行引用之國內外統計，聯合新聞網報導（2026 年 7 月 13 日） — https://house.udn.com/house/story/123591/9624677

### Shorts

- `9xam_yXwPHY` 一萬塊，就能當商場房東？ / Can NT$10,000 make you a shopping-mall landlord?. YouTube title (confirmed on the channel's Shorts tab, 10 Dec 2026): 以前只有大財團玩得起，現在一萬塊就能成為 REIT 投資人… Checklist: Short 1 = reel3 (0:34), planned for the day after the episode. Related segment: 07:01–08:06. “Landlord” is the Short's framing; Lin's point is indirect ownership through a REIT.
- `Lg04P1m7OL0` 沒錢，也敢談一筆 140 億的交易 / No money yet, but he dared to negotiate a deal worth NT$14 billion. YouTube title (confirmed on the channel's Shorts tab, 10 Dec 2026): 錢還沒募到，就敢談一筆 140 億的交易… Checklist: Short 2 = reel1 (0:50). Related segment: chapter 05, 11:10–13:08. The 140 億 is the seller's minimum as Lin recounts it, not a verified deal price; keep the figure inside this title only.
- `cC8gBz3ycVY` 房子買了就一定會漲？ / Does property always go up once you buy it?. YouTube title (confirmed on the channel's Shorts tab, 10 Dec 2026): 「買了就會漲」？REIT 總經理：絕對沒有這回事。不要愛上你的投資標的… Checklist: Short 3 = reel2 (0:39). Related segment: chapter 06, 13:18–14:45.
- `s2sEBfc8594` 買不起房，是政府的錯？ / Can't afford a home: is it the government's fault?. YouTube title (confirmed on the channel's Shorts tab, 10 Dec 2026): 買不起房是政府對不起你？REIT 總經理：我剛畢業也買不起… Checklist: Short 4 = reel4 (0:40). Related segment: 10:38–10:58 (the reel is 0:40, so it may start earlier in chapter 04; reel contents not checked). Lin's point is about personal planning (“Nobody can afford a home at the start”), not policy; keep any copy around it non-political.
- `None` 被拒絕？最壞也就這樣 / Rejected? That's the worst that can happen. No YouTube Short found: the channel's Shorts tab (checked 10 Dec 2026) has only the four EP1 Shorts above. Checklist: Short 5 = reel5 (0:39), planned about three weeks after the episode as an evergreen clip; the file YIELD_Ep1_reel5.mp4 is in the EP1 reels folder. It may be on Instagram/TikTok only, or unpublished. Related segment: 15:46–16:29.

## EP2 · 曾崇凱 Daniel Tseng, 康寧顯示科技中國

### Do not use

- Anything from his faith/religion remarks, 16:01–17:15 (cues 305–324): "have a faith", the Bible verse he quotes, "faith means making yourself strong and helping others", "the biggest gift I want to leave my children", the "don't burn out also means being responsible for others" bridge, and his aside to the host at 16:06. Don't reuse the YouTube description's sentence about 信仰, and don't link timestamps between 961 s and 1035 s.
- Unverified figures. EDIT_NOTES says they are shown as he said them, not independently verified: 0.25 mm screen glass (and about 0.5 mm for two sheets), 2–3 countries, 2–3 months of shipping, meetings from 7 a.m. to 10–11 p.m., his age (55), Warren Buffett at 95, and Joe Hisaishi at 75. Two published Short titles include 0.25 mm and 55; keep those figures only inside those titles. The YouTube description's 「只有 0.25mm 的手機玻璃」 is the same unverified figure.
- Buffett's age. "95" stays off the site as unverified, but EDIT_NOTES' reasoning that he "was 96" for a 2026 birthday trip is also shaky: Buffett (born 30 Aug 1930) was 95 from 30 Aug 2025 to 29 Aug 2026, so 95 fits an August 2026 lunch unless it fell on 30–31 Aug. Don't state or correct his age either way.
- Calling Smith & Wollensky "Buffett's steakhouse" or "Buffett's lunch spot", implying Buffett owns it, or saying which branch or city he went to. He calls it 「巴菲特的牛排館」 but doesn't name the location.
- "New York is 12 hours behind": that is only true during US daylight saving time (it's 13 hours otherwise).
- "Cover glass" (the brief's wording). He describes screen (display panel) glass that goes from the glass plant to the panel maker for the TFT and color filter. He never says cover glass.
- Any description of his role beyond the title 康寧顯示科技中國 總裁兼總經理 / President & General Manager, Corning Display Technologies China (for example "runs the business group"), and anything cross-strait (兩岸). The editor cut 「兩岸」 from his job line, and the flow sheet says to avoid 兩岸 topics.
- Corning company figures (revenue, market share, headcount and so on). The flow sheet says to avoid company numbers, and he gives none.
- Anything he says about his family.
- The host's own question at 08:27, which mentions the host's age group (privacy), and any email address from the Drive file metadata.
- "Don't fade out". That is the pre-v6 wording; the line is "Don't phase out".
- Superseded runtimes (19:41, 15:20, 16:45, 17:01) and the "約 20 分鐘" in the draft message to Daniel. The published cut runs 18:15.
- Upload-copy titles B and C (C uses hype and an exclamation mark), and the upload copy's emoji and hashtag captions as site copy.
- Presenting his ETF idea as a recommendation, saying he "lost money in the stock market" in general, or guessing why the shares fell. It was his first employer's employee share offer, the company isn't named, and he gives no reason.
- "Chief legal officer" for his friend in English copy (shorthand from EDIT_NOTES and reel3). The English SRT says "head of anti-money-laundering compliance" at a bank (zh SRT: 洗錢防治的法務長). The bank isn't named, so don't name one.
- Generalising "a lot of our people just can't" (07:33) to people in general. He is talking about his own colleagues (同仁).

### Still open (confirm before launch)

- Daniel's approval: Drive has no record that he signed off on the cut or on being quoted. The upload copy's message asking for his OK is still a draft. Confirm before the site quotes him.
  - Update, December 2026: Calix confirmed that Daniel Tseng approved his quotes, so `guest.approved` is `true` and the quotes show.
- I couldn't watch the Shorts. Not confirmed: that reel6's burned-in subtitles say "phase out" and that it has no faith content (EDIT_NOTES says reel6 dates from v1, when the faith section was cut, and was re-rendered only for the wording); and whether reel3 includes the host's 08:27 question that mentions the host's age group.
- Short posting dates are the dates YouTube displays, with no time of day or time zone. reel1 is shown a day before the premiere, but the actual gap could be only hours.
- The recording date (2026-10-24) rests on the brief and the flow sheet's scheduled slot (Sat 10/24 20:00–21:00). Drive has no recording log; EDIT_NOTES v1 (25 Oct) is consistent with it.
- Unverified figures can't be checked from Drive or the transcript: 0.25 mm glass, 2–3 countries and 2–3 months, 7 a.m. to 10–11 p.m. meetings, his age 55, Buffett 95, Hisaishi 75. They are kept out of site copy, but the published Short titles for LsB6PYh69z0 (0.25 mm) and rGtr3YvYwlE (55) still contain them. Editorial call: show those titles as published or use the figure-free alternatives in notes.
- Smith & Wollensky: which branch he visited is unknown, so nothing on the site should link the lunch to a specific location or to Buffett's charity lunches.

### Notes from the check

- Subtitles used: subtitles/YIELD_Ep2_full.en.srt and YIELD_Ep2_full.zh-TW.srt in the EP 2 folder (346 cues each, identical timing; I checked that YIELD_Ep2_full.bilingual.srt is exactly zh + en for every cue; all three modified 26 Oct 2026, the v6 date). They are timed for the 18:15 v6 upload: all 14 chapter starts in chapters_full.txt match the live YouTube chapters and land in the gap right before their segment (e.g. 2:10 before the glass question at 2:13; 17:54 before the wrap-up at 17:54.35). No timestamp conversion was needed; every timestamp here is on the published timeline.
- Chapter starts are whole seconds, so ten of them (2:10, 3:43, 5:07, 6:09, 6:55, 9:59, 11:50, 13:29, 14:45, 17:54) land 0.2–0.9 s before the previous line finishes. That is rounding down, not a mismatch.
- Live YouTube check (10 Dec 2026): the episode's title and channel (Yield by TYEA, @yield_tyea) match exactly, the page shows 首播日期 2026年10月26日, the description matches section 2 of the upload copy (including the 信仰 sentence and 「本影片僅供教育分享，不構成任何投資建議。」), and all six Short IDs resolve to the channel with the expected titles.
- Publish time: the channel's RSS feed (saved 10 Dec 2026) lists foA_4WcotL8 as published 2026-10-26T10:00:11+00:00, which is 26 Oct 2026 at 18:00:11 Taipei time and matches the premiere date above. `publishedTime` in yield-episodes.json uses it.
- Shorts posting (YouTube's displayed dates; the pages give no time of day or time zone): reel1 is dated 25 Oct 2026, one day before the premiere date shown for the episode (26 Oct), so it went up as the teaser (EDIT_NOTES and the upload copy had planned D−2). reels 2–6 are all dated 27 Nov 2026, not on the staggered plan in EDIT_NOTES.
- No "fade out" remains in any SRT. The line reads "Don't phase out. Don't burn out." as two sentences; the brief writes it with a comma. The quotes use the subtitle form, and the summaries name the two lines separately.
- Recording date: the flow sheet (YIELD_Ep2_Flow_Sheet.pdf, made 22 Oct) schedules "Sat 10/24 20:00–21:00" as a remote Riverside session, and EDIT_NOTES v1 is dated 25 Oct. 24 Oct 2026 was a Saturday, so this matches the brief.
- The faith section is inside ch11, from 16:01 to 17:15. The takeaway and quote timestamps here (899 s and 1042 s) stay outside it, and the ch11 chapter start (885 s) comes before it.
- Investing: the YouTube description carries 「本影片僅供教育分享，不構成任何投資建議。」 Put an equivalent line next to the first-paycheck takeaway and the paycheck Short.
- Some numbers are in the subtitles and not on the unverified list, but they are his rough estimates: "roughly five companies, or five factories" (glass, panel, module, assembly, retail) and "six or more flights a week". If you use them, attribute them to him.
- Two Short titles contain unverified figures (0.25 mm and 55). If you want those figures off the site entirely, here are alternatives without them: 「手機做再薄，大家還是裝殼子」 / "Phones keep getting thinner, and everyone still adds a case" (EDIT_NOTES' reel1 description), and 「送自己的生日禮物：一頓牛排、一場音樂會」 / "His birthday gifts to himself: a steak lunch and a concert".
- Sources: I built the YouTube link from the given video ID and confirmed it resolves to the episode. The other entries are the video's footage and music credits from CREDITS.txt, which match the live YouTube description. EP2 copy cites no outside statistics.
- Good material not used above: in ch09, create as many options as you can while you're young, when it costs the least (12:18), and ask who am I, where am I going, how do I get there (12:24); knowing yourself as the one skill to build now (12:54); "your job is to find your dream; my job is to support it" (13:14); in ch07, "in the end, what decides your career is your personality" (08:57); in ch04, leadership as taking responsibility, sharing credit and sincerity (05:26); and AI as a tool that helps us learn, not a threat (17:29).
- Names: the subtitles call him "Daniel". The published title uses 曾崇凱 and the description's guest line uses 曾崇凱 Daniel Tseng, each with the one title 康寧顯示科技中國 總裁兼總經理.
- Drive has no record that Daniel signed off on the cut (the upload copy planned to send him the unlisted link first). Worth confirming before you quote him on the site.

Duration evidence: The live YouTube watch page (checked 10 Dec 2026) gives the last chapter (17:54 結語) an end time of 1,095,000 ms, so YouTube's runtime is 1095 s (18:15). This matches Drive: EDIT_NOTES.md (v6, 26 Oct 2026) and YIELD_Ep2_upload_copy.md both give YIELD_Ep2_full_v6.mp4 as 18:15; v6 is v5 plus a wording fix, and v5's check lists 32,846 frames, which at 30 fps (v1: 35,437 frames = 1181.233 s) is 1094.87 s. The v6 SRTs' last cue ends at 18:09.378, followed by the 5.2 s end card (about 18:14.6). Drive returns no duration metadata for the mp4.

### Sources and credits

- YIELD EP 2 full episode on YouTube (Yield by TYEA, @yield_tyea) — https://www.youtube.com/watch?v=foA_4WcotL8
- Stock footage: "Modern glass factory interior with workers" by Moises Saldivar (Pexels License) — https://www.pexels.com/video/modern-glass-factory-interior-with-workers-38234800/
- Stock footage: "Sleek transparent phone case demo" by ALOK DAS (Pexels License) — https://www.pexels.com/video/sleek-transparent-phone-case-demo-29609510/
- Stock footage: "New York City skyline at night" by Yura Forrat (Pexels License) — https://www.pexels.com/video/new-york-city-skyline-at-night-36244253/
- Stock footage: "People clinking glasses" by cottonbro studio (Pexels License) — https://www.pexels.com/video/people-clinking-glasses-8958036/
- Stock footage: "Delicious plating of steak with vegetables" by Elgiba Movie (Pexels License) — https://www.pexels.com/video/delicious-plating-of-steak-with-vegetables-30861243/
- Stock footage: "An orchestra playing music" by cottonbro studio (Pexels License) — https://www.pexels.com/video/an-orchestra-playing-music-7095536/
- Stock footage: "Video of a stock market" by ArtHouse Studio (Pexels License) — https://www.pexels.com/video/video-of-a-stock-market-8480244/
- Pexels License (covers the stock footage above) — https://www.pexels.com/license/
- Opening music: "Purple Desire" by The Grey Room / Clark Sims (YouTube Audio Library)
- "This is Fine" by KC Green (Gunshow)
- Sound effect: "Crowd laugh" from Mixkit (Mixkit License) — https://mixkit.co/license/#sfxFree

### Shorts

- `LsB6PYh69z0` 你的手機玻璃只有 0.25mm… / Your phone glass is only 0.25 mm thick…. reel1, dated 25 Oct 2026 on YouTube, a day before the premiere date, so it served as the teaser. Its live YouTube title is 「你的手機玻璃只有 0.25mm，結果大家都裝殼子… #yield # #podcast」 (note the empty "#"); titleZh uses the brief's clean form. From ch02 (03:11–03:43) and the highlights (00:09–00:18). 0.25 mm is the guest's own figure and isn't independently verified, so keep it only in this Short's title.
- `OxpeoZhrkqc` 念對科系，職涯就穩了？ / Does the right major mean a stable career?. reel3, dated 27 Nov 2026 on YouTube. From ch07 (08:25–09:59), including his friend who went from police officer to head of anti-money-laundering compliance at a bank. The Short's description says 法務長; don't turn that into "chief legal officer" in English copy.
- `AFExe6ln4lE` 總裁的第一份薪水全拿去買股票，結果… / The president put his whole first paycheck into stock, and then…. reel2, dated 27 Nov 2026 on YouTube. From ch10 (13:29–14:45). The shares were his first employer's employee share offer. The Short's YouTube description ends 「（僅供分享，非投資建議）」, so show a not-investment-advice line with it.
- `RZoYrfjgGXQ` How are you? I'm fine, thank you… 然後呢？ / How are you? I'm fine, thank you… and then what?. reel5, dated 27 Nov 2026 on YouTube. From ch06 (06:55–08:25): English and small talk at a multinational. The live title ends with a half-width "?"; titleZh keeps the brief's full-width 「？」.
- `RKkQXtpYXkU` 如果只能給 16 歲的自己一句話… / If you could tell your 16-year-old self just one thing…. reel6, dated 27 Nov 2026 on YouTube. From ch11 (14:45): "Don't phase out. Don't burn out." reel6 was re-rendered for v6 (26 Oct) to fix the old "fade out" wording. The only reel6 in Drive is that render (modified 26 Oct; the old "v5 fade-out wording (old)/" folder isn't in Drive), and the Short's description uses the phase-out wording. I couldn't watch the upload to confirm its burned-in subtitles.
- `rGtr3YvYwlE` 55 歲生日，他去吃巴菲特的牛排 / For his 55th birthday, he had a Buffett-inspired steak lunch. reel4, dated 27 Nov 2026 on YouTube. From ch08 (10:34–11:15): the two birthday gifts he gave himself (a steak lunch and a Joe Hisaishi concert) and why he envies Buffett and Hisaishi for still loving their work. 55 is his own figure; keep it only in this title. He calls the restaurant 「95 歲巴菲特的牛排館」 and names it as Smith & Wollensky, but doesn't say which branch or city. Buffett doesn't own it, so don't call it Buffett's steakhouse or Buffett's lunch spot in site copy.

## EP3 · 楊睿中 Ray Yang, 國立臺灣大學經濟學系

Checked on 23 Dec 2026 against the v3 subtitle file, chapter list, upload copy, edit notes and credits in the EP3 Drive folder. The YouTube page itself could not be opened from the build session.

### Do not use

- Any claim that Taiwan's carbon fee is the lowest, or second lowest, in the world. The sentence was cut from v3 because it did not match published figures.
- NT$3,500 a month as a forecast of anyone's pay. It is 7% of NT$50,000, an example of the size.
- "Construction is about 10% of housing prices" and "maybe 1%" (16:42-16:52) as facts. They are his spoken estimates, not sourced.
- The Pakistan rainfall details (06:45-07:06) and the 2026 European heat deaths as site figures. The on-screen 50,000+ is a model estimate for 854 urban areas (Grist, 22 Oct 2026).
- Anything framed as investment advice. He declined the investing questions.
- "Professor" as his title in guest lines: the approved title is 副教授 / Associate Professor.

### Still open

- The published YouTube title: the site uses title A from the upload copy. Confirm it matches.
- The exact publish time, and the six Shorts' YouTube IDs (all `null`, so hidden).

### Notes

- Runtime 21:16 and all 17 chapter times come from the files for `YIELD_Ep3_full_v3.mp4`.
- The 1% and 7% figures: Kahn et al. (2021), Energy Economics 104, 105624; world GDP per person by 2100 under slower (0.01 °C a year) and faster (0.04 °C a year) warming.
- The thumbnail is thumbnail A from Drive.
- Quotes: he approved the video on 21 Dec 2026, and Calix confirmed on 23 Dec that he agreed to being quoted, so `guest.approved` is `true`.
