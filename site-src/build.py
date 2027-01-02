"""Builds the TYEA website: python3 site-src/build.py (needs Pillow). Writes every page into site/.
Text, episodes and videos are in this file. Styles, script and pictures are edited directly in site/."""
import datetime,pathlib
import json,os,html,re,io,base64
os.chdir(pathlib.Path(__file__).resolve().parent.parent)
BASE='https://tyea-website.vercel.app/'
from PIL import Image
# Every photo and cover carries a tiny preview in the page itself, so nothing shows as an empty box.
_pv={}
def preview(f):
    if f not in _pv:
        im=Image.open('site/'+f).convert('RGB');cover='covers/' in f
        im=im.resize((18,21) if cover else (16,28) if 'shorts/' in f else (32,18),Image.LANCZOS)
        b=io.BytesIO();im.save(b,'webp',quality=45 if cover else 40,method=6);_pv[f]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    return _pv[f]
def pics(body,root):
    n=[0]
    def f(m):
        tag=m.group(0);src=re.search(r'src="([^"]*)"',tag).group(1);q=src[len(root):] if root else src
        if not re.match(r'img/(covers|shorts|ep\d)',q):return tag
        if q.startswith('img/covers/'):return tag.replace(' loading="lazy"','').replace(src,b64(q))
        n[0]+=1;tag=tag.replace(' loading="lazy"','')
        x=f' decoding="async" fetchpriority="{"high" if n[0]==1 else "low"}" style="background-image:url({preview(q)})"'
        if re.match(r'img/ep\d\.webp',q):x+=f' srcset="{src.replace(".webp","-s.webp")} 720w, {src} 1280w" sizes="{"100vw" if "bigthumb" in body[max(0,m.start()-160):m.start()] else "(max-width:800px) 100vw, 45vw"}"'
        return tag[:-1]+x+'>'
    return re.sub(r'<img [^>]*>',f,body)
# The 10-minute news show. Change the name here and rebuild.
# WHEN is the only place the show's launch month is written.
WHEN=('March 2027','2027 年 3 月')
SHOW='10 Bucks Says';TAG=('Money news in 10 minutes','十分鐘看懂財經新聞')
RUN=[(25,'Three headlines and a hello','打聲招呼，三則頭條','What’s coming, one line each.','一則一句話，先知道今天要聊什麼。'),
(110,'Two quick stories','兩則快訊','Money and business news from around the world.','世界各地的財經新聞，快速看過。'),
(40,'A 10-second question','10 秒搶答','Four answers and a countdown, so the class can shout one out. It leads into the main story.','四個選項、倒數 10 秒，全班一起搶答，順便帶出這集的焦點。'),
(240,'The main story','本集焦點','What happened, why it happened, and what it changes for a teenager. It ends on a question to discuss in class.','發生了什麼事、為什麼會這樣、跟你有什麼關係。最後留一題給全班討論。'),
(60,'One company, or 10 years ago','一家公司，或一則十年前的新聞','How one company makes its money, or a money story from a decade back.','看一家公司靠什麼賺錢，或回顧一則十年前的財經新聞。'),
(60,'Something lighter','輕鬆一下','A strange or kind money story, with most of the puns.','一則很怪或很暖的小新聞，諧音梗大多藏在這裡。'),
(65,'Shoutouts and a recap','點名，加重點回顧','A hello to the classes watching, then the whole episode in one sentence.','跟收看的班級打聲招呼，再用一句話幫整集收尾。')]
# The countdown ends when 31 March 2027 begins in Taipei. The site never says so (Calix's wish), so keep the date out of the text.
import datetime
ENDS=int(datetime.datetime(2027,3,31,tzinfo=datetime.timezone(datetime.timedelta(hours=8))).timestamp())
def count(p):return f'<div class="count" data-ends="{ENDS}" role="timer" aria-label="{p.t("Countdown to the show","節目上線倒數")}">'+''.join(f'<p><b>00</b> <span>{p.t(a,b)}</span></p>' for a,b in (('days','天'),('hours','小時'),('minutes','分'),('seconds','秒')))+'</div>'
def clock():return f'<div class="clock" aria-hidden="true"><b>10:00</b><span>{"<i></i>"*10}</span></div>'
# Barricade tape: the show is still closed. The words are also in the soon() label, which screen readers get.
def tape(p,k):return f'<div class="tape {k}" aria-hidden="true"><p>{(f'<b>{p.t("Coming soon","敬請期待")}</b><i></i><b>{p.t(WHEN)}</b><i></i>'*9)}</p><u></u></div>'
def due(p):return p.t('Coming '+WHEN[0],WHEN[1]+'上線')
def soon(p):return f'<span class="soon">{due(p)}</span>'
def tell(p):return p.mail('Tell me when 10 Bucks Says is out','10 Bucks Says 上線時請通知我')
from urllib.parse import quote
MARK=open('site-src/mark.svg').read();WORD=open('site-src/word.svg').read()
EX=json.load(open('site-src/eps.json'));COV=json.load(open('site-src/covers.json'));COV.sort(reverse=True)
BIT_OUT='40+' # 8.bit.money episodes POSTED (not just built), rounded down to ten. Calix's count: 49 on 31 Dec 2026
MAIL='chenghsilu@gmail.com';IG8='https://www.instagram.com/8.bit.money.tyea/'
YT='https://www.youtube.com/@yield_tyea'
esc=lambda s:html.escape(s,quote=True)
mm=lambda s:f'{s//60}:{s%60:02d}'
def split(c):
    # "Highlights本集精華" -> en, zh
    k=dict([('OpeningYIELD 開場',('Opening','YIELD 開場'))])
    if c in k:return k[c]
    i=next(i for i,ch in enumerate(c) if ord(ch)>0x2e80)
    if c.startswith('Can a few'):pass
    return c[:i].strip(),c[i:].strip()
CH3=[(0,'Highlights','本集精華'),(23,'Opening','YIELD 開場'),(43,'Meet Prof. Ray Yang','主題與來賓介紹'),(141,'Why does econometrics make conclusions more reliable?','計量經濟，為什麼能讓結論更可靠？'),(234,'What do marathons and research have in common?','跑馬拉松跟做研究，有什麼共通點？'),(325,'Why do economists study climate change?','為什麼經濟學家，也要研究氣候變遷？'),(493,'How do you measure its effect on the economy?','怎麼量出，氣候變遷對經濟的影響？'),(609,"Isn't warming good for cold countries?",'變溫暖，對冷的國家不是比較好嗎？'),(680,'Taiwan is already hot. What if it gets hotter?','臺灣已經很熱了，再變熱會怎樣？'),(717,'Is the speed of change what matters?','重點是改變的速度？'),(825,'How will it affect our income and prices?','會怎麼影響我們的收入、物價？'),(922,'Which risks should Taiwan watch?','臺灣要特別注意哪些風險？'),(972,'Carbon fee: a cost or an opportunity?','碳費：是成本，還是機會？'),(1084,'One economics book for high schoolers?','推薦高中生看哪一本經濟學的書？'),(1140,'One sentence for a 16-year-old?','對 16 歲說一句話？'),(1200,'Amateur: find what you love','amateur：找到自己的愛好'),(1247,'Wrap-up','結語')]
E={
3:dict(slug='ep3-ray-yang-climate-economics',id='rvtS2yKEklY',len=1276,dt=('23 Dec 2026','2026 年 12 月 23 日'),rec=('20 Dec 2026','2026 年 12 月 20 日'),
 name=('Ray Yang 楊睿中','楊睿中 Ray Yang'),short=('Prof. Yang','楊睿中'),role=('Associate Professor, Department of Economics, National Taiwan University','國立臺灣大學經濟學系副教授'),
 title=('What does climate change have to do with your paycheck? An economist works it out with data from 174 countries.','氣候變遷，關我的薪水什麼事？經濟學者用 174 國的資料算給你看'),
 topics=['macro','careers'],ch=CH3,
 about=('What does one extra degree have to do with your pay, prices and rent? Ray Yang, Associate Professor of Economics at National Taiwan University, uses data from 174 countries to study how climate change affects economic growth. The conversation runs from cause and effect to carbon fees and carbon border taxes, takes in why he runs marathons, and ends with one sentence for 16-year-olds.','氣溫才升高一度，跟你的薪水、物價和房價有什麼關係？臺大經濟系副教授楊睿中，用 174 個國家的資料研究氣候變遷怎麼影響經濟成長。這集從「因果關係」聊到碳費和碳邊境稅，也聊到他為什麼跑馬拉松，最後他想跟 16 歲的你說一句話。'),
 take=[(('Two things happening together does not make one the cause of the other. Graduates of famous universities may earn more, but is that the university, or were they already good at studying? Separating the two is the question economists care about most.','兩件事一起發生，不代表有因果關係。名校畢業的人薪水比較高，是因為「名校」，還是因為他本來就很會念書？把這兩件事分清楚，就是經濟學家最在意的。'),141),
 (('His research puts a size on warming. If temperatures rise slowly, world GDP per person is about 1% lower by 2100. If they rise fast, it is about 7% lower. On a salary of NT$50,000 a month, 7% is NT$3,500. That is a conversion to make the number easy to feel, not a forecast of anyone’s pay.','他的研究算出升溫的代價：升溫慢，到 2100 年全球人均 GDP 大約少 1%；升溫快，大約少 7%。換成月薪 5 萬元，7% 就是 3,500 元。這樣換算只是讓你比較有感，不是在預測誰的薪水。'),825),
 (('Will a carbon fee push up home prices? He says construction is roughly 10% of the price of a home, so even if cement makers passed on the whole fee, it would add about 1%.','收了碳費，房價會漲嗎？他說營建成本大概佔房價的 10%，就算水泥業的碳費全部轉嫁給你，大概也只有 1%。'),972),
 (('His book for high schoolers is The Worldly Philosophers by Robert Heilbroner, on the economists who changed history.','他推薦高中生看海爾布魯諾的《俗世哲學家：改變歷史的經濟學家》。'),1084),
 (('The word “amateur” traces back to Latin and means someone who loves a thing. A hobby won’t help you with exams, applications or money, and he loves his anyway.','amateur 這個字來自拉丁文，意思是「愛好者」。興趣沒辦法幫你考試、申請大學，也賺不了錢，但他就是喜歡。'),1200)],
 say=[(('The secret of university is that nobody knows what they want to do.','大學的秘密就是：大家都不知道自己想要做什麼。'),1140),(('People need to allow themselves to do things that have nothing to do with exams, jobs or achievement.','人需要允許自己，做一些跟升學、就業、成就沒有關係的事情。'),234)],
 src=[(('Kahn, Mohaddes, Ng, Pesaran, Raissi and Yang (2021), “Long-term macroeconomic effects of climate change: A cross-country analysis”, Energy Economics 104, 105624 (working paper)','Kahn、Mohaddes、Ng、Pesaran、Raissi、Yang（2021），〈Long-term macroeconomic effects of climate change: A cross-country analysis〉，Energy Economics 104, 105624（工作論文）'),'https://www.nber.org/papers/w26167')],shorts=[]),
2:dict(slug='ep2-daniel-tseng-corning',id='foA_4WcotL8',len=1095,dt=('26 Oct 2026','2026 年 10 月 26 日'),rec=('24 Oct 2026','2026 年 10 月 24 日'),name=('Daniel Tseng 曾崇凱','曾崇凱 Daniel Tseng'),short=('Daniel Tseng','曾崇凱'),role=('President & General Manager, Corning Display Technologies China','康寧顯示科技中國總裁兼總經理'),
 title=("Does the right major lock in your career? Do you need perfect English? A multinational president's advice to 16-year-olds.",'念對科系就穩了？英文一定要很好？外商總裁給 16 歲的你兩句忠告'),topics=['careers','investing'],
 say=[(('Your degree and your major are just a ticket in.','我覺得學歷、包括科系，只是一張門票。'),529),(("What's the worst thing in life? Having no choices.",'人生最怕什麼？人生最怕沒有選擇。'),733),(("Don't phase out. Don't burn out.","Don't phase out. Don't burn out."),1042)],src=[],
 shorts=[('LsB6PYh69z0','Your phone glass is only 0.25 mm thick…','你的手機玻璃只有 0.25mm…'),('AFExe6ln4lE','The president put his whole first paycheck into stock, and then…','總裁的第一份薪水全拿去買股票，結果…'),('OxpeoZhrkqc','Does the right major mean a stable career?','念對科系，職涯就穩了？'),('rGtr3YvYwlE','For his 55th birthday, he had a Buffett-inspired steak lunch','55 歲生日，他去吃巴菲特的牛排'),('RZoYrfjgGXQ',"How are you? I'm fine, thank you… and then what?","How are you? I'm fine, thank you… 然後呢？"),('RKkQXtpYXkU','If you could tell your 16-year-old self just one thing…','如果只能給 16 歲的自己一句話…')]),
1:dict(slug='ep1-eric-lin-reits',id='kielm_fRvcI',len=1055,dt=('28 Sep 2026','2026 年 9 月 28 日'),rec=('25 Sep 2026','2026 年 9 月 25 日'),name=('Eric Lin 林超驊','林超驊 Eric Lin'),short=('Eric Lin','林超驊'),role=('General Manager, Millerful No.1 REIT','樂富一號 REIT 總經理'),
 title=("Can't afford a house? You can still invest in real estate. A REIT GM explains how, and the risks to know first.",'買不起房，也能投資不動產？REIT 總經理揭密：不用買房就能參與，但這些風險你要先知道！'),topics=['estate','investing','careers'],
 say=[(('Nobody can afford a home at the start. You just have to plan for it, step by step.','大家一開始都買不起房子，但你要慢慢地規劃。'),653),(("So don't fall in love with your investment.",'所以，不要愛上你的投資標的。'),876),(('Whenever an opportunity comes up, I always say: give the other side a chance to say no to you.','遇到任何機會，我都會說：你要給對方一個拒絕你的機會。'),949)],
 src=[(('Taipei house-price-to-income ratio of 14.6: domestic and international statistics cited by the Central Bank of the Republic of China (Taiwan), as reported by udn.com, 13 July 2026','台北市房價所得比 14.6 倍：中央銀行引用之國內外統計，聯合新聞網報導（2026 年 7 月 13 日）'),'https://house.udn.com/house/story/123591/9624677')],
 disc=("This episode is an educational interview, not investment advice. Investing involves risk, so make your own assessment. The guest's views are his own and do not represent his employer.",'本集為教育性質的訪談，不構成任何投資建議，投資有風險，請自行評估。來賓分享為個人觀點，不代表其任職機構立場。'),
 shorts=[('9xam_yXwPHY','Can NT$10,000 make you a shopping-mall landlord?','一萬塊，就能當商場房東？'),('Lg04P1m7OL0','No money yet, but he dared to negotiate a deal worth NT$14 billion','沒錢，也敢談一筆 140 億的交易'),('cC8gBz3ycVY','Does property always go up once you buy it?','房子買了就一定會漲？'),('s2sEBfc8594',"Can't afford a home: is it the government's fault?",'買不起房，是政府的錯？')])}
for n in(1,2):
    x=EX[str(n)];E[n]['about']=(x['en']['about'],x['zh']['about'])
    E[n]['take']=[((a[0],b[0]),a[1]) for a,b in zip(x['en']['take'],x['zh']['take'])]
    E[n]['ch']=[(t,)+split(c) for t,c in x['ch']]
TOP=[('investing','Investing basics','投資入門','Stocks, ETFs and REITs: what you actually own when you buy one, and what can go wrong.','股票、ETF、REIT 買下去，你到底買到了什麼？又有哪些風險？'),
('estate','Real estate & REITs','不動產與 REIT','How property works as an investment, and how people take part without buying a whole building.','不動產怎麼投資？不用買下整棟樓，也有辦法參與。'),
('careers','Careers in finance & business','金融與商管職涯','What the jobs look like day to day, how people got there, and what they would tell a 16-year-old.','這些工作每天在忙什麼、他們怎麼走到今天，還有想對 16 歲的你說什麼。'),
('macro','The big picture','總體經濟','Climate, interest rates, inflation and housing prices: the big numbers that shape your choices.','氣候、利率、通膨、房價，這些大事怎麼影響你的生活。'),
('budget','Budgeting & saving','記帳與存錢','Where your money goes each month, and simple habits for keeping some of it.','每個月的錢都花到哪去了？怎麼養成存錢的習慣？'),
('start','Entrepreneurship','創業','Starting something of your own: the money side, the risks, and the first steps.','自己出來做，錢要怎麼算、風險在哪、第一步怎麼走。'),
('behave','Behavioural economics','行為經濟學',"Why people make money decisions that don't add up on paper, and how to catch yourself doing it.",'為什麼我們老是做出不划算的決定？怎麼發現自己又來了？'),
('fintech','Fintech','金融科技','Apps, digital payments and new ways of moving money, and what to check before you trust one.','理財 App、行動支付這些新工具，用之前該先確認什麼。'),
('consumer','Responsible consumer decisions','聰明消費','Spending with your eyes open: subscriptions, instalments and the true cost of things.','訂閱制、分期付款，還有東西真正的成本：花錢之前先看清楚。'),
('sports','Business of sports, entertainment & arts','運動、娛樂與藝術產業','How teams, shows and artists actually make money.','球隊、表演和創作者，到底靠什麼賺錢？')]
VID=[('free-apps','Why are the apps on your phone free?','reel/Dgcjj-aT5h9/'),('pay-raise','Can a pay raise make you poorer?','reel/Dg-TATdTCht/'),('overbooked','Why do airlines sell more tickets than seats?','reel/DgcjZeETQJB/'),('tomorrow-prices',"What if everyone could see tomorrow's stock prices?",'reel/Dgcjn_ZTJmE/'),('saved-penny','What if you saved one penny 2,000 years ago?',''),('never-paid-off','What if you never paid off your credit card?',''),('bonus-shrink','Why does your bonus shrink before you get it?','')]
FONT='https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&family=Instrument+Sans:wght@400..700&family=Noto+Sans+TC:wght@400..900&family=Press+Start+2P&display=swap'

class P:
    def __init__(s,z,path):
        s.z=z;s.path=path;s.r='../'*((path.count('/'))+z)  # to site root
        s.l=s.r+('zh/' if z else '')
    def t(s,en,zh=None):
        if zh is None and isinstance(en,(tuple,list)):en,zh=en[-2],en[-1]
        return zh if s.z else en
    def u(s,p):return s.l+p
    def mail(s,en,zh):return f'mailto:{MAIL}?subject={quote(s.t(en,zh))}'
def yurl(e,t=0):return f"https://www.youtube.com/watch?v={e['id']}"+(f'&amp;t={t}s' if t else '')
def ext(p):return f'<span class="vh"> {p.t("(opens in a new tab)","（另開新分頁）")}</span>'
B='target="_blank" rel="noopener"'
NAV=[('yield/index.html','YIELD','YIELD'),('8bitmoney/index.html','8.bit.money','8.bit.money'),('10-bucks-says/index.html',SHOW,SHOW),('about/index.html','About','關於我們'),('yield/guests/index.html','For guests','來賓專區'),('schools/index.html','For schools','學校專區'),('contact/index.html','Contact','聯絡我們')]
# Styles and the small pixel covers travel inside each page: far fewer requests, and nothing appears late.
# (A class of 30 opening a page with 60 separate covers at once can look like an attack to the host.)
b64=lambda f:f"data:image/{f.rsplit('.',1)[1]};base64,"+base64.b64encode(open('site/'+f,'rb').read()).decode()
CSS=(open('site/site.css').read()+open('site/motion.css').read()).replace('url(img/city.png)',f"url({b64('img/city.png')})")
assert 'url(img' not in CSS
# The page and its script must match, so a changed site.js gets a new address.
import hashlib
JSV=hashlib.sha1(open('site/site.js','rb').read()).hexdigest()[:8]
# BOOT marks the page (data-pt) while the page change runs. 8.bit.money needs it for its pixel bars, 10 Bucks Says to hold its tape back until the bars are gone.
# Opening 8.bit.money: the site's three-bar page change in pixel colours. The bars exist only while the browser runs that transition.
BOOT='''<script>addEventListener('pagereveal',e=>{const v=e.viewTransition,h=document.documentElement;if(!v)return;h.dataset.pt='on';
const end=()=>{if(h.dataset.pt){delete h.dataset.pt;dispatchEvent(new Event('px-reveal'))}};v.ready.catch(end);v.finished.then(end,end);setTimeout(end,3000)})</script>'''
# Visitor counts: Vercel Web Analytics, no cookies. Works only while Web Analytics is on in the Vercel project; a deploy must follow switching it on.
STATS='''<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>
<script defer src="/_vercel/insights/script.js"></script>'''
BARS='<div class="pt" aria-hidden="true"><i></i><i></i><i></i></div>'
def share(p,title,desc):
    # Search engines and link previews.
    if p.path=='404.html':return '<meta name="robots" content="noindex">\n'
    clean=p.path.replace('index.html','');en,zh=BASE+clean,BASE+'zh/'+clean;me=zh if p.z else en
    ep=next((n for n in E if epath(E[n])==p.path),0)
    pic=f'img/share/ep{ep}.jpg' if ep else 'img/share/og-default.png' if p.path.startswith('yield/') else 'img/share/og-tyea.png'
    w,h=Image.open('site/'+pic).size
    org={'@type':'Organization','@id':BASE+'#org','name':'Taiwan Youth Economics Academy','alternateName':'TYEA','url':BASE,'logo':BASE+'icon.png','founder':{'@type':'Person','name':'Cheng-Hsi Lu','alternateName':['Calix Lu','呂乘曦']},'sameAs':[YT,'https://www.instagram.com/yield_tyea/','https://www.tiktok.com/@yield_tyea','https://www.threads.com/@yield_tyea',IG8]}
    ld=[org]
    if ep:
        e=E[ep];ld=[{'@type':'VideoObject','name':p.t(e['title']),'description':p.t(e['about']),'thumbnailUrl':BASE+pic,'uploadDate':datetime.datetime.strptime(e['dt'][0],'%d %b %Y').strftime('%Y-%m-%dT00:00:00+08:00'),'duration':f"PT{e['len']//60}M{e['len']%60}S",'embedUrl':f"https://www.youtube.com/embed/{e['id']}",'url':me,'publisher':org}]
    j=json.dumps({'@context':'https://schema.org','@graph':ld},ensure_ascii=False).replace('<','\\u003c')
    g=f'<meta name="google-site-verification" content="gK-7-HVVE7ePW5QH8vPAZPMXdXZOGP1MhOgWpFIyvUU">\n<meta name="theme-color" content="#f6f4f1">\n<link rel="canonical" href="{me}">\n<link rel="alternate" hreflang="en" href="{en}">\n<link rel="alternate" hreflang="zh-Hant-TW" href="{zh}">\n<link rel="alternate" hreflang="x-default" href="{en}">\n'
    for k,v in(('type','video.other' if ep else 'website'),('site_name','TYEA'),('title',title),('description',desc),('url',me),('locale','zh_TW' if p.z else 'en_US'),('image',BASE+pic),('image:width',w),('image:height',h)):g+=f'<meta property="og:{k}" content="{esc(str(v))}">\n'
    return g+f'<meta name="twitter:card" content="summary_large_image">\n<script type="application/ld+json">{j}</script>\n'
def page(p,title,desc,body,cls='',dlg=False):
    t=p.t;other=p.r+('' if p.z else 'zh/')+p.path
    if p.path=='404.html':other='/zh/'
    links=''.join(f'<a href="{p.u(h)}"{" aria-current=page" if h==p.path else ""}>{t(a,b)}</a>' for h,a,b in NAV[:-1])+f'<a class="lang" href="{other}" lang="{t("zh-Hant-TW","en")}">{t("中文","English")}</a><a class="cta" href="{p.u("contact/index.html")}"{" aria-current=page" if p.path=="contact/index.html" else ""}>{t("Contact","聯絡我們")}</a>'
    e3=E[3];news='' if p.path==epath(e3) else f'<a class="news" href="{epurl(p,e3)}"><b>{t("New episode","最新一集")}</b><span>{esc(t(e3["title"]).split("? ")[0]+("" if p.z else "?"))}</span><u>{t("Watch","觀看")}</u></a>'
    d=f'''<dialog id="player" aria-label="{t('Video','影片')}"{' class="wideplay"' if dlg=='wide' else ''}><form method="dialog"><button class="btn">{t("Close video","關閉影片")}</button></form><video controls playsinline preload="none"></video></dialog>''' if dlg else ''
    ytl=[('YouTube',YT),('Instagram','https://www.instagram.com/yield_tyea/'),('TikTok','https://www.tiktok.com/@yield_tyea'),('Threads','https://www.threads.com/@yield_tyea')]
    body=pics(body,p.r)
    out=f'''<!DOCTYPE html>
<html{' class="px8"' if cls=='bit' else ''} lang="{t('en','zh-Hant-TW')}">
<head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{esc(desc)}">
{share(p,title,desc)}<link rel="icon" href="{p.r}icon.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONT.replace('&','&amp;')}">
<style>{CSS}</style>
<script>document.documentElement.classList.add('js')</script>{BOOT if cls=='bit' or '10-bucks-says' in p.path else ''}
</head>
<body class="{cls}" data-root="{p.r}">
{BARS if cls=='bit' else ''}<a class="skip" href="#main">{t('Skip to content','跳到主要內容')}</a>
{news}<header class="top"><a class="brand" href="{p.u('index.html')}" aria-label="TYEA, {t('home','首頁')}"><svg viewBox="0 0 562 563" aria-hidden="true">{MARK}</svg><span lang="en">Taiwan Youth<br>Economics Academy</span></a>
<nav aria-label="{t('Main','主選單')}">{links}</nav><a class="cta" href="{p.u('contact/index.html')}">{t('Contact','聯絡我們')}</a><details><summary>{t('Menu','選單')}</summary><nav aria-label="{t('Menu','選單')}">{links}</nav></details></header>
<main id="main">
{body}
</main>
{d}
<footer><svg class="word" viewBox="0 0 950 491" role="img" aria-label="TYEA">{WORD}</svg>
<div class="foot"><div class="stack"><p>{t('Taiwan Youth Economics Academy (TYEA) is a student-led initiative teaching the personal finance and economics school never covers.','Taiwan Youth Economics Academy（TYEA）由學生發起，專門聊學校沒教的理財和經濟。')}</p><a class="mail" href="mailto:{MAIL}">{MAIL}</a></div>
<div><h2>{t('Explore','網站導覽')}</h2><ul>{''.join(f'<li><a href="{p.u(h)}">{t(a,b)}</a></li>' for h,a,b in NAV)}</ul></div>
<div><h2>{t('Follow YIELD','追蹤 YIELD')}</h2><ul>{''.join(f'<li><a href="{h}" {B}>{a}{ext(p)}</a></li>' for a,h in ytl)}</ul></div>
<div><h2>{t('Follow 8.bit.money','追蹤 8.bit.money')}</h2><ul><li><a href="{IG8}" {B}>Instagram{ext(p)}</a></li></ul></div></div>
<div class="legal"><span>{t('For educational purposes only. Not investment advice.','本內容僅供教育分享，不構成任何投資建議。')}</span><span lang="{t('zh-Hant-TW','en')}">{t('本內容僅供教育分享，不構成任何投資建議。','For educational purposes only. Not investment advice.')}</span><span>© 2026 TYEA</span></div></footer>
<script src="{p.r}site.js?v={JSV}"></script>
{STATS}
</body></html>'''
    out=re.sub(r'(href="[^":]*?)index\.html(?=["#])',lambda m:m.group(1) if m.group(1)!='href="' else 'href="./',out)
    f='site/'+('zh/' if p.z else '')+p.path;os.makedirs(os.path.dirname(f),exist_ok=True);open(f,'w').write(out)
def nudge(p):
    a=lambda d:f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" aria-hidden="true"><path d="{d}"/></svg>'
    return f'<div class="nudge"><button type="button" aria-label="{p.t("Previous","上一組")}">{a("M15 4 7 12l8 8")}</button><button type="button" aria-label="{p.t("Next","下一組")}">{a("m9 4 8 8-8 8")}</button></div>'
# Places named in published videos, pinned on the home globe. Only pin what is really said in a video, with its second.
# (id, en, zh, latitude, longitude, label side, moments); a moment is (episode number or 8.bit.money video, second, en, zh).
PLACES=[('taiwan','Taiwan','台灣',23.7,121,'r',[(1,96,'Eric Lin explains what a REIT listed on the Taiwan Stock Exchange is.','林超驊解釋，在臺灣證券交易所上市的 REIT 是什麼。'),(1,486,'Taoyuan: Lin names TaiMall as one of the properties in his fund.','桃園：林超驊提到，台茂購物中心就是基金持有的不動產之一。'),(1,562,'Taipei: Xinyi and Da’an, named as prime districts where a first home is hard to buy.','台北：林超驊點名信義計畫區和大安區是精華區，第一間房很難買在這裡。'),(3,693,'Prof. Yang on dengue fever in Kaohsiung, Tainan and Pingtung, and the worry that it reaches the north as Taiwan warms.','楊睿中聊高雄、台南、屏東的登革熱，還有天氣變熱後，會不會一路傳到北部。'),(3,982,'Why Prof. Yang thinks Taiwan’s carbon fee is too cheap to change much.','楊睿中為什麼覺得台灣的碳費太便宜，很難真的改變什麼。')]),
('hong-kong','Hong Kong','香港',22.32,114.17,'l',[(1,210,'One stop in Eric Lin’s early career.','林超驊剛出社會那幾年，待過這裡。')]),
('new-york','New York','紐約',40.71,-74.01,'r',[(1,572,'Lin compares Taipei’s prime districts with Manhattan, where new graduates can’t buy either.','林超驊拿曼哈頓來比：在那裡，剛畢業的人一樣買不起精華地段。'),(2,235,'Daniel Tseng on starting his day with calls to the US, and the time difference with New York.','曾崇凱聊他一早就要跟美國通話，還有跟紐約的時差。')]),
('united-states','United States','美國',39.5,-98.35,'l',[(1,162,'After university in Taiwan, Eric Lin went to the US.','林超驊在台灣念完大學後，去了美國。'),(3,91,'Prof. Yang did his PhD and postdoc here before returning to Taiwan.','楊睿中在這裡念博士、做博士後研究，後來才回台灣。'),(1,422,'Lin says the REIT idea started in the US.','林超驊說，REIT 的概念最早出現在美國。'),('overbooked',0,'The video explains a US rule on paying passengers who are bumped from a full flight.','機位超賣，害你上不了飛機，美國規定航空公司要怎麼賠？')]),
('europe','Europe','歐洲',50.85,4.35,'l',[(3,430,'Prof. Yang on heat waves, and why the people hit hardest are often not the ones who emit the most.','楊睿中聊熱浪，還有為什麼受害最深的，往往不是排碳最多的人。'),(3,1017,'How the EU’s carbon border tax works, and what it means for Taiwan’s exports.','歐盟的碳邊境稅是怎麼一回事，對台灣的出口又有什麼影響。')]),
('berlin','Berlin','柏林',52.52,13.4,'r',[(3,560,'It was around zero on Prof. Yang’s visit, and nobody felt cold. The buildings explain why heat waves are the harder problem.','楊睿中去的時候大約零度，卻沒有人覺得冷。關鍵在房子，這也是熱浪更難應付的原因。')]),
('pakistan','Pakistan','巴基斯坦',30.4,69.3,'l',[(3,405,'Prof. Yang’s example of rain patterns changing: a month of rain that fell in one week.','楊睿中舉的例子：一個月的雨量，一個禮拜就下完了。')]),
('singapore','Singapore','新加坡',1.35,103.82,'r',[(3,514,'Hot, and still growing well: Prof. Yang on why temperature alone doesn’t decide how an economy does.','天氣很熱，經濟照樣成長得很好。楊睿中解釋，為什麼光看氣溫，看不出一個國家的經濟好不好。')]),
('japan','Japan','日本',36.2,138.25,'r',[(3,246,'Prof. Yang on novelist Haruki Murakami, and what running marathons does for his writing.','楊睿中聊作家村上春樹，還有跑馬拉松對他寫作的幫助。')])]
def pins(p):
    t=p.t
    return ''.join(f'<button type="button" class="pin {side}" data-place="{i}" data-lat="{la}" data-lon="{lo}" aria-label="{t(f"{a}: see where our videos mention it",f"{b}：看看哪些影片提到這裡")}"><span>{t(a,b)}</span></button>' for i,a,b,la,lo,side,m in PLACES)
def places(p):
    t=p.t;o=''
    for i,a,b,la,lo,side,ms in PLACES:
        li=''
        for src,s,en,zh in ms:
            if isinstance(src,int):li+=f'<li><a href="{yurl(E[src],s)}" {B}><small>{t(f"YIELD episode {src}, from {mm(s)}",f"YIELD 第 {src} 集，從 {mm(s)} 開始")}</small>{t(en,zh)}{ext(p)}</a></li>'
            else:li+=f'<li><button type="button" {vbtn(p,src,next(q for k,q,_ in VID if k==src))}><small>{t("8.bit.money video, plays here","8.bit.money 影片，直接在這裡看")}</small>{t(en,zh)}</button></li>'
        o+=f'<div data-for="{i}" hidden><h2>{t(a,b)}</h2><ul>{li}</ul></div>'
    more=''.join(f'<button type="button" data-place="{x[0]}">{t(x[1],x[2])}</button>' for x in PLACES)
    return f'<dialog id="places" aria-label="{t("Places in our videos","影片提到的地方")}"><form method="dialog"><button class="btn">{t("Close","關閉")}</button></form>{o}<div class="more">{more}</div></dialog>'
def hush(p):return f'<button class="hush" type="button" data-off="{p.t("Pause motion","暫停動畫")}" data-on="{p.t("Play motion","播放動畫")}">{p.t("Pause motion","暫停動畫")}</button>'
def vbtn(p,s,title):return f'data-video="{p.r}v/{s}.mp4" data-title="{esc(title)}"'
def epath(e):return f"yield/episodes/{e['slug']}/index.html"
def epurl(p,e):return p.u(epath(e))
def tnames(p,e):return p.t(', ','、').join(p.t(a,b) for k in e['topics'] for i,a,b,_,_ in TOP if i==k)
def shorts(p,items):return ''.join(f'<li><a href="https://www.youtube.com/shorts/{i}" {B}><img src="{p.r}img/shorts/{i}.webp" alt="" loading="lazy" width="405" height="720">{esc(p.t(a,b))}{ext(p)}</a></li>' for i,a,b in items)
def involved(p):
    t=p.t
    return f'''<section class="doors"><div class="f-ink"><h2>{t('Be a guest','來當來賓')}</h2><p class="lead">{t('You work in finance, business or economics. We bring the questions students actually have, and one recorded conversation of about 45–60 minutes covers it.','如果您在金融、商業或經濟領域工作，我們想跟您聊聊。問題都是學生真正想問的，錄一次大約 45–60 分鐘。')}</p><div class="btns"><a class="btn" href="{p.u('yield/guests/index.html')}">{t('See what we ask of guests','來賓須知')}</a></div></div>
<div class="f-orange"><h2>{t('Bring TYEA to your school','把 TYEA 帶進學校')}</h2><p class="lead">{t("10 Bucks Says, a 10-minute news show made for classrooms, is on the way. YIELD is free to play in class today, with English and Traditional Chinese subtitles.",'專為課堂設計的十分鐘新聞節目 10 Bucks Says 快要上線了。YIELD 現在就能在課堂上免費播放，有中英雙語字幕。')}</p><div class="btns"><a class="btn" href="{p.u('schools/index.html')}">{t('See what schools can play','看看上課可以播什麼')}</a></div></div></section>'''

def home(p):
    t=p.t;e=E[3]
    skips=[(t('Compound interest','複利'),'saved-penny',VID[4][1]),(t('Taxes','繳稅'),'bonus-shrink',VID[6][1]),(t('Debt','借錢'),'never-paid-off',VID[5][1])]
    rows=''.join(f'<li><button type="button" {vbtn(p,s,q)}><strong>{a}</strong><span class="q"><span lang="en">{esc(q)}</span><small>{t("Play the 8.bit.money video","播放 8.bit.money 影片（英文）")}</small></span><img src="{p.r}img/covers/{s}.webp" alt="" loading="lazy" width="324" height="381"></button></li>' for a,s,q in skips)
    rows+=f'<li><a href="{epurl(p,E[1])}"><strong>{t("An investment","投資")}</strong><span class="q">{t("Can’t afford a house? You can still invest in real estate.","買不起房，也能投資不動產？")}<small>{t("Open YIELD episode 1","看 YIELD 第 1 集")}</small></span><img src="{p.r}img/ep1.webp" alt="" loading="lazy" width="1280" height="720"></a></li>'
    ch=e['ch'];rail=''
    for i,c in enumerate(ch):
        if 3<=i<=15:rail+=f'<li><a href="{yurl(e,c[0])}" {B} style="--s:{ch[i+1][0]-c[0]}"><time>{mm(c[0])}</time>{esc(t(c[1],c[2]))}{ext(p)}</a></li>'
    cov=''.join(f'<li class="cov"><a href="{p.u("8bitmoney/index.html")}"><img src="{p.r}img/covers/{s}.webp" alt="{esc(q)}" loading="lazy" width="324" height="381"></a></li>' for n,s,q in COV[:26])
    parts=[x for x in WORD.split('/>') if x.strip()];ink=re.search(r' d="([^"]*)"',WORD).group(1);sub=['M'+x for x in ink.split('M')[1:]]
    # The e before its bars: a whole tilted c. In the traced logo the bars are cut out of it, which shows while they slide in.
    ring='M562 284.7A281 281 0 1 0 485 478L366.3 379.8A130 130 0 1 1 411 284.7Z'
    # The trace has bites where the e covers its neighbours, and they show once the letters part. The y's right side is one straight line and the a's left side a circle.
    def mend(d,a,b,c):
        i=d.index(a)+len(a);return d[:i]+c+d[d.index(b,i)+len(b):]
    ty=mend(sub[0],'L478.9 91.0','L292.7 491.0','L292.7 491.0');aa=mend(sub[2],'677.7 257.2','693.0 154.6','A141.5 141.5 0 0 1 693.0 154.6')
    word=f'''<svg class="wm" viewBox="0 0 950 491" role="img" aria-label="TYEA"><g class="w-ty"><path fill="currentColor" d="{ty}"/></g><g class="w-a"><path fill="currentColor" fill-rule="evenodd" d="{aa}{sub[3]}"/></g><svg class="word-e" x="421.2" y="84.1" width="284" height="284.5" viewBox="0 0 562 563">{MARK}</svg></svg>'''
    body=f'''<div class="lab" id="lab"><div class="stage">
<div class="A"><div class="globe" data-src="{p.r}globe.json"><canvas aria-hidden="true"></canvas>{pins(p)}</div>
{word}
<h1>{t('Money lessons school skips.','學校沒教的理財課')}</h1>
<div class="row"><p class="lead">{t('Taiwan Youth Economics Academy is a student-led initiative that teaches them for free, in two series, with a news show on the way.','Taiwan Youth Economics Academy 由學生發起，用兩個免費系列幫你補上這些課，新聞節目也快來了。')}</p><div class="btns"><a class="btn" href="{p.u('yield/index.html')}">{t('Watch YIELD','看 YIELD')}</a><a class="btn alt" href="{p.u('8bitmoney/index.html')}">{t('Play 8.bit.money','看 8.bit.money')}</a></div></div>
{hush(p)}</div>
<div class="B"><h2>{t('Lesson one: money can earn money.','第一課：錢，也能幫你賺錢。')}</h2>
<div class="mark"><svg viewBox="0 0 562 563" aria-hidden="true"><path fill="currentColor" d="{ring}"/></svg>
<div class="bars" data-cur="{t('$','NT$')}" data-month="{t('50','1000')}"><div><i style="--w:58.39%"></i><span><em>{t('You put in','你存的錢')}</em><b>{t('$12,000','NT$240,000')}</b></span></div><div><i style="--w:100%"></i><span><em>{t('You end up with','最後變成')}</em><b>{t('$20,552','NT$411,034')}</b></span></div><div><i style="--w:41.61%"></i><span><em>{t('Your yield','多出來的，就是 yield')}</em><b>{t('$8,552','NT$171,034')}</b></span></div></div></div>
<div class="dials"><label for="yr">{t('Save $50 a month for','每個月存 NT$1,000，存')} <output id="yo" for="yr">20</output> {t('years','年')}<input type="range" id="yr" min="1" max="50" value="20"></label>
<label for="rt">{t('Growing each year by','年報酬率')} <output id="ro" for="rt">5%</output><input type="range" id="rt" min="0" max="10" step="0.5" value="5"></label>
<p>{t('Given enough years, what your money earns can outgrow what you saved. The growth rate is only an example. Real returns go up and down, and can be negative.','只要時間夠長，錢幫你賺到的，可能比你自己存的還多。這裡的報酬率只是舉例，真實的投資有賺也有賠。')}</p></div></div>
</div></div>
<section class="f-orange"><div class="head"><h2 data-lit>{t('Taiwan’s schools spend years on calculus and almost no time on these.','台灣的學校教了好幾年微積分，卻幾乎沒教過這些。')}</h2><p class="lead">{t('Students who learn them usually have a parent who works in finance, or English good enough to follow videos from abroad. TYEA is for everyone else.','懂這些的同學，通常是爸媽剛好在金融業，或是英文好到能直接看國外的影片。TYEA 是做給其他所有人看的。')}</p></div><ul class="skips">{rows}</ul></section>
<section class="f-cream"><div class="split"><div class="deep stack"><h2>{t('YIELD goes deep.','想聊得深，看 YIELD。')}</h2><p class="lead">{t('One professional, about 20 minutes, and the questions students actually have. This is the newest episode, from top to bottom.','找一位專業人士，花 20 分鐘左右，問學生真正想問的事。這是最新一集，從頭到尾聊了這些。')}</p><a class="thumb" href="{epurl(p,e)}"><img src="{p.r}img/ep3.webp" alt="{esc(t('Episode 3 thumbnail with Prof. Ray Yang and host Calix Lu','第 3 集縮圖：楊睿中教授與主持人呂乘曦'))}" width="1280" height="720"><span class="btn">{t('Open episode 3','看第 3 集')}</span></a><p><b>{e['name'][p.z]}</b><br>{esc(t(e['role']))}</p><p><a href="{p.u('yield/index.html')}#episodes">{t('See all three episodes','看全部三集')}</a></p></div><ol class="rail">{rail}</ol></div></section>
<section class="f-night wide" data-strip><div class="head row"><div class="stack"><h2 class="pxh">{t('8.bit.money goes wide.','想看得廣，看8.bit.money。')}</h2><p class="lead">{t('One question about money, drawn in pixels, over in a little over a minute. A new video every day, in English.','一支影片問一個跟錢有關的問題，用像素動畫一分多鐘講完。每天更新，英文發音。')}</p></div>{nudge(p)}</div><ul class="strip" tabindex="0" aria-label="{t('8.bit.money episodes','8.bit.money 影片')}">{cov}</ul></section>
<section class="f-mint tenband taped">{tape(p,"k1")}{tape(p,"k2")}<div class="stack">{soon(p)}<h2 lang="en" class="show10">{SHOW}</h2><p class="tag10">{t(TAG)}</p><p class="when">{due(p)}</p><p class="lead">{t('A news show in English, made for a class to watch together: what happened with money and business, why, and what it means if you’re a teenager.','給全班一起看的英文新聞節目：最近有什麼財經大事、為什麼會發生，又跟你有什麼關係。')}</p><div class="btns"><a class="btn" href="{p.u('10-bucks-says/index.html')}">{t('See what’s in the 10 minutes','看看這 10 分鐘的內容')}</a></div></div><div class="shut">{count(p)}{tape(p,'t1')}{tape(p,'t2')}</div>{tape(p,'t4')}</section>
{involved(p)}{places(p)}'''
    page(p,t('TYEA: Money lessons school skips','TYEA：學校沒教的理財課'),t('A student-led initiative teaching the personal finance and economics school never covers, through two free series.','TYEA 由學生發起，用兩個免費系列，聊學校沒教的理財和經濟。'),body,dlg=True)

def eprows(p):
    t=p.t;o=''
    for n in(3,2,1):
        e=E[n];o+=f'''<li data-t="{' '.join(e['topics'])}"><a class="thumb" href="{epurl(p,e)}" tabindex="-1" aria-hidden="true"><img src="{p.r}img/ep{n}.webp" alt="" loading="lazy" width="1280" height="720"></a><div class="stack"><h3><a href="{epurl(p,e)}">{esc(t(e['title']))}</a></h3><p><b>{e['name'][p.z]}</b><br>{esc(t(e['role']))}</p><p class="small">{t(f"Episode {n}, {round(e['len']/60)} minutes, {e['dt'][0]}",f"第 {n} 集，{round(e['len']/60)} 分鐘，{e['dt'][1]}")}<br>{tnames(p,e)}</p></div></li>'''
    return f'<ul class="eps">{o}</ul>'
def yieldp(p):
    t=p.t;e=E[3]
    have={k for x in E.values() for k in x['topics']}
    chips=f'<button type="button" data-t="all" aria-pressed="true">{t("All topics","全部主題")}</button>'+''.join(f'<button type="button" data-t="{k}" aria-pressed="false">{esc(t(a,b))}</button>' for k,a,b,_,_ in TOP if k in have)
    plan=''.join(f'<li><h3>{esc(t(a,b))}</h3><p>{esc(t(c,d))}</p></li>' for k,a,b,c,d in TOP if k not in have)
    steps=[('Invite','邀請','We write to a professional with a question students actually ask.','挑一個學生真的會問的問題，寫信邀請專業人士來聊。'),('Prepare','準備','The guest gets the questions in advance, so there are no surprises on the day.','題目會先寄給來賓，錄影當天不會突然出題。'),('Record','錄影','45–60 minutes, remotely on Riverside or Zoom at a time that suits the guest, or in person.','大約 45–60 分鐘，用 Riverside 或 Zoom 線上錄，時間配合來賓，想當面錄也可以。'),('Edit and review','剪輯，給來賓看過','Cut to 15–20 minutes with subtitles in both languages. The guest sees the edit before anyone else does.','剪成 15–20 分鐘，加上中英雙語字幕。公開之前，一定先讓來賓看過。'),('Share','上線','The episode goes on YouTube, and 5–6 Shorts go to Reels, TikTok and YouTube Shorts.','完整版放上 YouTube，再剪 5–6 支短影音，發到 Reels、TikTok 和 YouTube Shorts。')]
    faq=[('Is YIELD free?','看 YIELD 要錢嗎？','Yes. Every episode and every Short is free to watch.','不用，每一集、每一支短影音都免費。'),('Which languages are the episodes in?','節目講什麼語言？','Every episode has English and Traditional Chinese subtitles burned in, whatever language the guest speaks. The first three were recorded in Mandarin.','前三集講中文。不管來賓講什麼語言，每一集的畫面上都有中英雙語字幕。'),('Is this investment advice?','這是投資建議嗎？','No. Guests explain how things work and what they have seen in their careers. Nothing in an episode is a recommendation to buy or sell anything.','不是。來賓聊的是事情怎麼運作，還有自己在工作上看到的，沒有要叫你買或賣任何東西。'),('Who makes it?','YIELD 是誰做的？','Cheng-Hsi (Calix) Lu, a student in Taiwan, founded YIELD and hosts it. It is a series by TYEA.','創辦人兼主持人是呂乘曦（Calix Lu），一個台灣的學生。YIELD 是 TYEA 的系列節目。')]
    allsh=[s for n in(2,1) for s in E[n]['shorts']]
    body=f'''<section class="f-terra yhero"><div class="ytop"><h1>YIELD</h1><h2>{t('The return on what you put in.','投入之後，得到的回報。')}</h2></div><div class="ygrid"><div class="stack"><p class="lead">{t('That is what yield means in finance, and it is the point of learning about money. YIELD is a free interview series by TYEA: people who work in finance and business explain money, the economy and their own careers to students aged 13–20 in Taiwan.','這是 yield 在金融裡的意思，學理財也是同樣的道理。YIELD 是 TYEA 的免費訪談節目，我們請金融和商業界的人，跟台灣 13–20 歲的學生聊錢、聊經濟，也聊他們自己的工作。')}</p><div class="btns"><a class="btn" href="{epurl(p,e)}">{t('Watch episode 3','看第 3 集')}</a><a class="btn alt" href="{YT}?sub_confirmation=1" {B}>{t('Subscribe on YouTube','訂閱 YouTube 頻道')}{ext(p)}</a></div></div><a class="thumb" href="{epurl(p,e)}"><img src="{p.r}img/ep3.webp" alt="{esc(t(e['title']))}" width="1280" height="720"></a></div></section>
<section class="film" data-src="{p.r}v/opening-1080.mp4" data-small="{p.r}v/opening-720.mp4" data-stops="3.25,4.9,5.9,6.55,7.65,8.85,10.05,13.18,17.2" aria-label="{t('YIELD opening film','YIELD 片頭')}"><div class="pin2"><img src="{p.r}img/opening.webp" alt="{t('Two people talk while questions fill the space between them. Coins stack up around the word yield, the return on what you put in, and become the YIELD logo.','兩個人對談，問題慢慢填滿中間。硬幣圍著 yield 這個字越疊越高，最後變成 YIELD 的標誌。')}" width="1920" height="1080" loading="lazy"><canvas aria-hidden="true"></canvas><div class="parts" aria-hidden="true"><span class="next">{t('Scroll for the next part','再滑一下，看下一段')}</span><span class="on">{t('Scroll on to the episodes','繼續往下滑，看節目')}</span><ol><li></li><li></li><li></li><li></li><li></li><li></li><li></li><li></li><li></li></ol></div><div class="btns"><a class="btn alt" href="#episodes">{t('Skip to episodes','跳過，直接看節目')}</a><button class="btn" type="button" data-video="{p.r}v/opening-1080.mp4" data-poster="{p.r}img/opening.webp" data-title="{t('YIELD opening film','YIELD 片頭')}">{t('Play the full film','播放完整片頭')}</button></div></div></section>
<section id="episodes"><div class="head"><h2>{t('Real people, real money questions.','找對的人，問真正想問的問題。')}</h2><div class="chips" role="group" aria-label="{t('Filter by topic','依主題篩選')}">{chips}</div></div>{eprows(p)}</section>
<section class="f-esp" data-strip><div class="head row"><div class="stack"><h2>{t('Only have a minute?','只有一分鐘？')}</h2><p class="lead">{t('Each Short is one moment from an episode. They open on YouTube.','都是從節目裡剪出來的片段，點了會開 YouTube。')}</p></div>{nudge(p)}</div><ul class="strip shorts" tabindex="0" aria-label="{t('Shorts','短影音')}">{shorts(p,allsh)}</ul></section>
<section class="f-terra"><h2 style="margin-bottom:clamp(2rem,4vw,3.5rem)">{t('How an episode is made','一集節目怎麼做出來')}</h2><ol class="steps" style="--num:var(--cream)">{''.join(f'<li><h3>{t(a,b)}</h3><p>{t(c,d)}</p></li>' for a,b,c,d in steps)}</ol></section>
<section><div class="head"><h2>{t('Lessons we still need a teacher for','這些主題，還在找人來聊')}</h2><p class="lead">{t('Nobody has covered these yet. If you know someone who could, ','這些都還沒有來賓聊過。如果你認識適合的人，')}<a href="{p.mail('Guest idea for YIELD','YIELD 來賓推薦')}">{t('suggest a guest by email','歡迎寫信推薦給我們')}</a>{t('.','。')}</p></div><ul class="pairs three">{plan}</ul></section>
<section style="padding-top:0"><div class="split"><h2>{t('Before you watch','看之前，你可能想知道')}</h2><div class="faq">{''.join(f'<details><summary>{t(a,b)}</summary><p>{t(c,d)}</p></details>' for a,b,c,d in faq)}</div></div></section>
{involved(p)}'''
    page(p,t('YIELD, by TYEA','YIELD：TYEA 訪談節目'),t('A free, student-led interview series: finance and business professionals explain money, the economy and their careers.','學生自己做的免費訪談節目，請金融和商業界的人聊理財、經濟和工作。'),body,'yield','wide')

def episode(p,n):
    t=p.t;e=E[n];ch=e['ch'];end=[c[0] for c in ch[1:]]+[e['len']]
    w=lambda s:t(f'Watch from {mm(s)}',f'從 {mm(s)} 開始看')
    take=''.join(f'<li><p>{esc(t(x))}</p><a href="{yurl(e,s)}" {B}>{w(s)}{ext(p)}</a></li>' for x,s in e['take'])
    say=''.join(f'<figure><blockquote data-lit>{esc(t(x))}</blockquote><figcaption>{e["name"][p.z]}{t(", ","，")}<a href="{yurl(e,s)}" {B}>{t("in the chapter from "+mm(s),"出自 "+mm(s)+" 開始的段落") if n==3 else w(s)}{ext(p)}</a></figcaption></figure>' for x,s in e['say'])
    near=[k for k in(n+1,n-1) if k in E]
    nx=''.join(f'<li><a class="thumb" href="{epurl(p,E[k])}" tabindex="-1" aria-hidden="true"><img src="{p.r}img/ep{k}.webp" alt="" loading="lazy" width="1280" height="720"></a><h3 style="margin-top:1rem"><a href="{epurl(p,E[k])}">{esc(t(E[k]["title"]))}</a></h3><p>{E[k]["name"][p.z]}</p></li>' for k in near)
    sh=f'<section class="f-esp" data-strip><div class="head row"><h2>{t("Shorts from this episode","這一集的短影音")}</h2>{nudge(p)}</div><ul class="strip shorts" tabindex="0" aria-label="{t("Shorts","短影音")}">{shorts(p,e["shorts"])}</ul></section>' if e['shorts'] else ''
    src=f'<div class="stack"><h3>{t("Sources","資料來源")}</h3>'+''.join(f'<p class="small"><a href="{u}" {B}>{esc(t(x))}{ext(p)}</a></p>' for x,u in e['src'])+'</div>' if e['src'] else ''
    d=e.get('disc',('For educational purposes only. Not investment advice.','本內容僅供教育分享，不構成任何投資建議。'))
    body=f'''<section class="ephead"><h1>{esc(t(e['title']))}</h1>{'' if p.z else f'<p class="alt-t" lang="zh-Hant-TW" style="margin-top:1rem">{esc(e["title"][1])}</p>'}<div class="who"><p><b>{e['name'][p.z]}</b>{esc(t(e['role']))}</p><a class="btn" href="{yurl(e)}" {B}>{t(f"Play on YouTube, {round(e['len']/60)} min",f"在 YouTube 播放，{round(e['len']/60)} 分鐘")}{ext(p)}</a></div></section>
<a class="thumb bigthumb" href="{yurl(e)}" {B}><img src="{p.r}img/ep{n}.webp" alt="{esc(t(f'Episode {n} thumbnail with {e["short"][0]}',f'第 {n} 集縮圖，來賓：{e["short"][1]}'))}" width="1280" height="720"><span class="btn">{t('Play episode','播放這一集')}{ext(p)}</span></a>
<section><div class="head"><h2>{t('Jump to a question','挑你想聽的問題')}</h2><p class="lead">{t('Each block is a chapter, as wide as it is long. Pick one and it opens on YouTube at that moment.','每一格是一個章節，越寬代表聊得越久。點下去會開 YouTube，直接從那一段開始播。')}</p></div><div class="cut" aria-hidden="true">{''.join(f'<a tabindex="-1" href="{yurl(e,c[0])}" {B} title="{esc(t(c[1],c[2]))}" style="--s:{x-c[0]}"></a>' for c,x in zip(ch,end))}</div><div class="chs">{''.join(f'<a href="{yurl(e,c[0])}" {B}><time>{mm(c[0])}</time><span>{esc(t(c[1],c[2]))}{ext(p)}</span></a>' for c in ch)}</div></section>
<section class="f-terra"><div class="says">{say}</div></section>
<section><div class="split"><div class="deep stack"><h2>{t('What you’ll take away','看完你會知道')}</h2><p>{esc(t(e['about']))}</p></div><ul class="takes">{take}</ul></div></section>
{sh}
<section><div class="pairs"><div><dl class="meta"><div><dt>{t('Runtime','片長')}</dt><dd>{mm(e['len'])}</dd></div><div><dt>{t('Published','上線日期')}</dt><dd>{t(e['dt'])}</dd></div><div><dt>{t('Recorded','錄製日期')}</dt><dd>{t(e['rec'])}</dd></div><div><dt>{t('Subtitles','字幕')}</dt><dd>{t('English, 繁中','中英雙語')}</dd></div></dl><p class="small" style="margin-top:1.75rem">{t(d)}</p><p class="small">{d[0] if p.z else d[1]}</p></div>{src}</div></section>
<section style="padding-top:0"><h2 style="margin-bottom:2rem">{t('Keep watching','接著看')}</h2><ul class="pairs">{nx}</ul></section>'''
    page(P(p.z,epath(e)),t(f'YIELD episode {n}: {e["short"][0]}',f'YIELD 第 {n} 集：{e["short"][1]}'),t(e['title']),body,'yield')

def bit(p):
    t=p.t
    plays=''.join(f'<li class="play"><button type="button" {vbtn(p,s,q)}><img src="{p.r}img/covers/{s}.webp" alt="" loading="lazy" width="324" height="381"><span>{t("Play with sound","開聲音看")}</span><span class="vh">: </span>{esc(q)}</button>'+(f'<a href="{IG8}{r}" {B}>{t("Watch on Instagram","到 Instagram 看")}{ext(p)}</a>' if r else '')+'</li>' for s,q,r in VID)
    PL={v[0] for v in VID}
    wall=''.join(f'<li style="--d:{(i*137)%300}"><button type="button" {vbtn(p,s,q)} aria-label="{t("Play","播放")}: {esc(q)}"><img src="{p.r}img/covers/{s}.webp" alt="" loading="lazy" width="324" height="381"></button></li>' if s in PL else f'<li style="--d:{(i*137)%300}"><a href="{IG8}" {B}><img src="{p.r}img/covers/{s}.webp" alt="{esc(q)}" loading="lazy" width="324" height="381"></a></li>' for i,(n,s,q) in enumerate(COV))
    qs=json.dumps([[s,q] for n,s,q in COV if q.lower().startswith('what if') and len(q)<62],ensure_ascii=False)
    lv=[('Research and write','查資料、寫腳本','An AI agent workflow researches the question, writes the script and checks the facts.','AI 代理（AI agent）會先查資料、寫腳本，再核對內容對不對。'),('Draw','畫圖','Python and Pillow draw every frame in code. No drawing app, no stock art.','每一格畫面都是用 Python 和 Pillow 寫程式畫出來的，沒有用繪圖軟體，也沒有用圖庫。'),('Voice','配音','A text-to-speech voice reads the narration. You are hearing a synthetic voice, not a person.','旁白是 AI 唸的，你聽到的是合成語音，不是真人。'),('Render and publish','輸出、發布','ffmpeg joins frames and voice into a vertical video, and the workflow publishes it.','用 ffmpeg 把畫面和聲音合成直式影片，再由系統發布。')]
    tk=''.join(f'<span>{esc(q)}</span>' for n,x,q in COV[:22])
    body=f'''<section class="sky arc"><div class="stars"></div><div class="stars"></div><h1 lang="en">8.bit.money</h1><div class="play1"><div class="stack"><div class="say"><img src="{p.r}img/covers/expiring-money.webp" data-base="{p.r}img/covers/" alt="" width="324" height="381"><p lang="en"><span class="vh" aria-live="polite">What if your money expired like milk?</span><span class="ty" aria-hidden="true">What if your money expired like milk?</span></p></div><p class="lead">{t('One question about money like this every day, told in pixel art in a little over a minute. In English, for teens in the US and everywhere else.','每天問一個像這樣跟錢有關的問題，用像素動畫一分多鐘講完。英文發音，做給美國和世界各地的青少年看。')}</p><div class="btns"><a class="btn" href="{IG8}" {B}>{t('Watch on Instagram','到 Instagram 看')}{ext(p)}</a></div></div><button class="big coin1" type="button"><span class="bank"><img class="pig" src="data:image/png;base64,{base64.b64encode(open('site/img/piggy.png','rb').read()).decode()}" alt="" width="64" height="46"><span class="drop"><img src="data:image/png;base64,{base64.b64encode(open('site/img/coin-pixel.png','rb').read()).decode()}" alt="" width="26" height="27"></span></span><span>{t('Insert coin for another question','投幣，換下一題')}</span></button></div><div class="city"><i></i>{hush(p)}</div></section>
<div class="tick" aria-hidden="true"><div lang="en">{tk}{tk}</div></div>
<section data-strip><div class="head row"><div class="stack"><h2>{t('Play one here','先看一支')}</h2><p class="lead">{t('The narration is an AI voice, and the captions are part of the picture.','旁白是 AI 配音，字幕直接做在畫面上。')}</p></div>{nudge(p)}</div><ul class="strip" tabindex="0" aria-label="{t('Featured videos','精選影片')}">{plays}</ul></section>
<section style="background:#000"><div class="head"><h2>{t('Pick a question','挑一題來看')}</h2><p class="lead">{t('Every tile is an episode. The ones with a play button run right here, and the rest open our Instagram.','每一格都是一支影片。有播放鍵的可以直接在這裡看，其他的會開我們的 Instagram。')}</p></div><ul class="wall pop">{wall}</ul></section>
<section><div class="head"><h2>{t('Drawn in code, voiced by AI','程式畫的圖，AI 配的音')}</h2><p class="lead">{t('Cheng-Hsi (Calix) Lu designed the pipeline that makes every video, and runs it.','每支影片背後的製作流程，都是呂乘曦自己設計、自己在跑的。')}</p></div><ol class="levels">{''.join(f'<li><span class="lv">{t(f"Level {i}",f"第{i}關")}</span><h3>{t(a,b)}</h3><p>{t(c,d)}</p></li>' for i,(a,b,c,d) in enumerate(lv,1))}</ol></section>
<section class="f-cream"><div class="split"><h2 style="font-family:var(--disp);font-weight:800;font-size:clamp(2.1rem,4.6vw,4rem);line-height:1.05">{t('Want the long version?','想聽更深入的？')}</h2><div class="stack"><p class="lead">{t('YIELD is TYEA’s interview series: 15–20 minutes with someone who works in finance or business.','YIELD 是 TYEA 的訪談節目，每集 15–20 分鐘，跟一位金融或商業界的人好好聊。')}</p><a class="btn" href="{p.u('yield/index.html')}">{t('Watch YIELD','看 YIELD')}</a></div></div></section>
<script type="application/json" id="qs">{qs}</script>'''
    page(p,t('8.bit.money, by TYEA','8.bit.money：TYEA 像素短影音'),t('Pixel-art videos that explain one money question in a little over a minute.','用像素動畫，一分多鐘看懂一個跟錢有關的問題。'),body,'bit',True)

def about(p):
    t=p.t
    note=EX_NOTE[p.z]
    vals=[('Free, and in two languages','免費，中英文都看得懂','Everything TYEA makes costs nothing to watch, and every YIELD episode has English and Traditional Chinese subtitles.','看 TYEA 的內容完全不用錢，YIELD 每一集都有中英雙語字幕。'),('Real mechanisms, not hype','把原理講清楚，不誇大','On YIELD, people who do the work explain what a REIT is or where a first paycheck went. On 8.bit.money, it is one mechanism at a time.','在 YIELD，真的在做這行的人會告訴你 REIT 是什麼、他的第一份薪水花到哪去了。在 8.bit.money，一次只講懂一個觀念。'),('A series, not an event','一直做下去，不是辦一次就結束','Every YIELD episode follows the same format, and 8.bit.money posts a new video every day.','YIELD 每一集都照同樣的形式做，8.bit.money 每天都有新影片。'),('Global but grounded','來賓來自世界，節目做給台灣','We aim for about 80% international and 20% Taiwan-based guests, and make every episode for students in Taiwan.','我們希望來賓大約八成來自國外、兩成來自台灣，但每一集都是做給台灣學生看的。')]
    tl=''.join(f'<li><time>{t(E[n]["dt"])}</time><div><h3><a href="{epurl(p,E[n])}">{t(f"Episode {n}: {E[n]["short"][0]}",f"第 {n} 集：{E[n]["short"][1]}")}</a></h3><p>{esc(t(E[n]["role"]))}</p></div></li>' for n in(3,2,1))
    facts=[('2026',t('TYEA started','TYEA 創立')),('3',t('YIELD episodes out','集 YIELD 已上線')),(BIT_OUT,t('8.bit.money episodes out','集 8.bit.money <span style="white-space:nowrap">已上線</span>')),('13–20',t('the ages YIELD is made for','歲，YIELD 設定的觀眾年齡'))]
    body=f'''<section class="phead"><h1>{t('So nobody learns money alone at 22','別等到 22 歲，才一個人摸索怎麼管錢')}</h1><p class="lead">{t('Taiwan Youth Economics Academy (TYEA) is a student-led initiative teaching the personal finance and economics school never covers, in formats teenagers actually watch.','Taiwan Youth Economics Academy（TYEA）由學生發起，用青少年真的會想看的方式，聊學校沒教的理財和經濟。')}</p></section>
<section class="f-orange"><div class="split"><div class="deep stack"><h2>{t('A note from the founder','創辦人的話')}</h2><p><b>{t('Cheng-Hsi (Calix) Lu','呂乘曦 Calix Lu')}</b><br>{t('Founder of TYEA and host of YIELD','TYEA 創辦人、YIELD 主持人')}</p></div><div class="stack">{''.join(f'<p class="note">{x}</p>' for x in note)}</div></div></section>
<section><dl class="facts">{''.join(f'<div><dt>{b}</dt><dd>{a}</dd></div>' for a,b in facts)}</dl></section>
<section style="padding-top:0"><div class="split"><h2>{t('Built one episode at a time','一集一集做出來')}</h2><ol class="line"><li><time>{t('Next','接下來')}</time><div><h3><a href="{p.u('10-bucks-says/index.html')}">{t('10 Bucks Says, a 10-minute money news show','10 Bucks Says：十分鐘財經新聞節目')}</a></h3><p>{t('In English, made for classrooms. ','英文節目，專為課堂設計，')}{due(p)}{t('.','。')}</p></div></li>{tl}<li><time>2026</time><div><h3>{t('TYEA and YIELD begin','TYEA 和 YIELD 開始了')}</h3><p>{t('Calix starts recording conversations with people who work in finance and business. 8.bit.money follows in October.','呂乘曦開始訪問金融和商業界的人，錄成節目。到了 10 月，8.bit.money 也加入了。')}</p></div></li></ol></div></section>
<section class="f-ink"><div class="head"><h2>{t('What we hold to','我們堅持的事')}</h2></div><ul class="pairs">{''.join(f'<li><h3>{t(a,b)}</h3><p>{t(c,d)}</p></li>' for a,b,c,d in vals)}</ul></section>'''
    page(p,t('About TYEA and its founder, Cheng-Hsi (Calix) Lu','關於 TYEA 與創辦人呂乘曦'),t('Why Cheng-Hsi (Calix) Lu started TYEA, YIELD and 8.bit.money.','呂乘曦為什麼要做 TYEA、YIELD 和 8.bit.money。'),body)
EX_NOTE=[["I started YIELD because school spent years on calculus and almost no time on how a loan, a tax bill or an investment actually works, and I didn't want my friends figuring out money for the first time at 22, alone. I was also scared about growing into adulthood and not knowing how to manage my money.","I'm an introvert, so emailing executives and then interviewing them on camera was the hardest part of this project, and the part I learned the most from. What surprised me most is how willing busy people are to answer a student's questions when you ask clearly and do your homework.","Next, I want to bring in more guests from outside Taiwan, widen what we cover, and get these resources into classrooms."],
["我會創辦 YIELD，是因為學校花了好幾年教微積分，卻幾乎沒教過貸款怎麼算、稅怎麼繳、投資到底怎麼運作。我不希望身邊的朋友到了 22 歲，才第一次一個人摸索怎麼管錢。其實我自己也很怕長大以後，還是不知道怎麼管錢。","我個性內向，所以寫信給企業高層，再到鏡頭前訪問他們，對我來說是最難的，但也讓我學到最多。最讓我意外的是，只要問題問得清楚、功課做足，再忙的人也很願意回答學生的問題。","接下來，我想邀請更多台灣以外的來賓，擴展內容，也想讓這些資源走進教室。"]]

def guests(p):
    t=p.t;m=p.mail('Guest on YIELD','擔任 YIELD 來賓')
    st=[('You get the questions first','您會先拿到題目','They come before we record, so you have time to think. A few from past episodes: “What did you do with your first paycheck?” “Will our generation ever afford a home?”','錄影之前就會寄給您，讓您有時間慢慢想。之前問過的像是：「第一份薪水怎麼花？」「我們真的買不起房子嗎？」'),('We record for 45–60 minutes','錄影大約 45–60 分鐘','On Riverside or Zoom, at a time that suits you. Riverside runs in your browser, so there is nothing to install. Calix is in Taiwan (UTC+8) and works around your time zone. In person is possible too.','用 Riverside 或 Zoom 線上錄，時間看您方便。Riverside 開瀏覽器就能用，不必安裝軟體。Calix 人在台灣（UTC+8），會配合您的時區。想當面錄也可以。'),('You see the edit before anyone else','公開之前，先請您看過','We cut the conversation to 15–20 minutes and send it to you. Nothing is published until you have seen it.','我們會把對談剪成 15–20 分鐘，寄給您看。在您看過之前，我們不會公開。'),('One hour becomes a small library','一個小時，變成好幾支影片','A full episode on YouTube, plus 5–6 vertical Shorts for Reels, TikTok and YouTube Shorts, all with English and Traditional Chinese subtitles.','YouTube 上有一集完整節目，再加 5–6 支直式短影音，發到 Reels、TikTok 和 YouTube Shorts，全部都有中英雙語字幕。')]
    faq=[('Who watches?','誰會看？','Students aged 13–20 in Taiwan, starting with Taipei.','台灣 13–20 歲的學生，先從台北開始。'),('What language do we speak?','用什麼語言錄？','The one you prefer. The first three episodes were recorded in Mandarin, and every episode carries subtitles in English and Traditional Chinese.','用您習慣的語言就好。前三集是用中文錄的，每一集都有中英雙語字幕。'),('Is this investment advice?','這算投資建議嗎？','No. YIELD is for education, and every episode page says so.','不算。YIELD 是教育節目，每一集的頁面上都有註明。'),('Who is behind YIELD?','YIELD 是誰做的？','Cheng-Hsi (Calix) Lu, YIELD’s founder and host, who is still a student. YIELD is a series by Taiwan Youth Economics Academy (TYEA).','創辦人兼主持人是呂乘曦（Calix Lu），自己也還是學生。YIELD 是 Taiwan Youth Economics Academy（TYEA）的系列節目。')]
    body=f'''<section class="phead f-terra"><h1>{t('Lend students an hour','能借學生一個小時嗎？')}</h1><p class="lead">{t('YIELD records conversations with people who work in finance and business, for students aged 13–20 in Taiwan. We would like to ask you the questions they can’t ask at school.','YIELD 訪問金融和商業界的人，做成節目給台灣 13–20 歲的學生看。有些問題他們在學校問不到，所以想來請教您。')}</p><div class="btns"><a class="btn" href="{m}">{t('Email Calix','寫信給 Calix')}</a><a class="btn alt" href="{epurl(p,E[3])}">{t('See an episode first','先看一集')}</a></div><p style="margin-top:1rem">{MAIL}</p></section>
<section><div class="head"><h2>{t('From one email to one episode','從一封信，到一集節目')}</h2></div><ol class="steps">{''.join(f'<li><h3>{t(a,b)}</h3><p>{t(c,d)}</p></li>' for a,b,c,d in st)}</ol></section>
<section style="padding-top:0"><div class="head"><h2>{t('Who has said yes so far','已經來聊過的來賓')}</h2></div>{eprows(p)}</section>
<section style="padding-top:0"><div class="split"><h2>{t('Before you say yes','答應之前，您可能想知道')}</h2><div class="faq">{''.join(f'<details><summary>{t(a,b)}</summary><p>{t(c,d)}</p></details>' for a,b,c,d in faq)}</div></div></section>'''
    page(p,t('Be a guest on YIELD','來當 YIELD 的來賓'),t('What being a guest on YIELD involves: 45–60 minutes, questions in advance, and you see the edit first.','來當 YIELD 的來賓：錄影大約 45–60 分鐘，題目會先寄給您，公開之前也會先請您看過。'),body,'yield')

def plan10(p):
    t=p.t
    x=[('It fits at the start of a lesson','剛好當一堂課的開場','10 minutes at most, so there is still a lesson left afterwards.','最多 10 分鐘，看完還有時間上課。'),('One place to pause','有一個地方可以暫停','The main story ends with a question on screen. Pause and discuss it, or keep playing.','「本集焦點」的最後，畫面上會出現一個問題。可以停下來討論，也可以繼續播。'),('A one-page sheet','附一張講義','Key words, the quiz question, two things to discuss, and the sources.','關鍵字、搶答題、兩個討論題，還有資料來源。'),('Clear English, with subtitles','英文好懂，也有字幕','Written for students who may be watching in their second language.','腳本是寫給英文不是母語的學生看的，還有英文字幕。')]
    return '<ul class="pairs">'+''.join(f'<li><h3>{t(a,b)}</h3><p>{t(c,d)}</p></li>' for a,b,c,d in x)+'</ul>'
def news(p):
    t=p.t;at=0;seg=''
    for n,a,b,c,d in RUN:
        k=n/60;ln=t(f'{n} seconds',f'{n} 秒') if n<60 else t('1 minute','1 分鐘') if n<75 else t(f'{round(k)} minutes',f'{round(k)} 分鐘')
        seg+=f'<li data-s="{n}" style="--s:{n}"><span>{t("about ","約 ")}{ln}</span><h3>{t(a,b)}</h3><p>{t(c,d)}</p></li>'
    body=f'''<section class="f-mint tenhead closed taped">{soon(p)}<div class="shut"><h1 lang="en">{SHOW}</h1><p class="tag10">{t(TAG)}</p></div>{count(p)}{tape(p,"x1")}{tape(p,"x2")}{tape(p,"x3")}{tape(p,"x4")}{tape(p,"x5")}{tape(p,"x6")}</section>
<div class="corners" aria-hidden="true">{tape(p,"c1")}{tape(p,"c2")}</div>
<section class="f-mint tenintro"><p class="when">{due(p)}</p><p class="lead">{t('A news show in English for teenagers anywhere, made to be played in class. It covers money and business: what happened, why, and what it changes for you.','做給世界各地青少年看的英文新聞節目，上課就能直接播。只聊錢和商業：發生了什麼事、為什麼，又會怎麼影響你。')}</p><div class="btns"><a class="btn" href="{tell(p)}">{t('Email us to hear when it’s out','寫信給我們，上線就通知你')}</a><a class="btn alt" href="{p.u('schools/index.html')}">{t('For teachers','老師看這裡')}</a></div></section>
<div class="seam" aria-hidden="true">{tape(p,"s1")}{tape(p,"s2")}</div>
<section class="f-green rundown"><div class="split"><div class="hold"><h2>{t('The plan for 10 minutes','10 分鐘怎麼安排')}</h2>{clock()}</div><ol class="segs">{seg}</ol></div></section>
<div class="seam" aria-hidden="true">{tape(p,"s1")}{tape(p,"s2")}</div>
<section><div class="head"><h2>{t('Made to be played in class','專為課堂設計')}</h2></div>{plan10(p)}</section>
<div class="seam" aria-hidden="true">{tape(p,"s1")}{tape(p,"s2")}</div>
<section class="f-cream"><div class="split"><h2>{t('Watch something now','現在就能看')}</h2><div class="stack"><p class="lead">{t('YIELD is a 20-minute conversation with someone who works in finance or business. 8.bit.money is one money question a day, in pixel art.','YIELD 每集花 20 分鐘，跟一位金融或商業界的人好好聊。8.bit.money 每天用像素動畫，講一個跟錢有關的問題。')}</p><div class="btns"><a class="btn" href="{p.u('yield/index.html')}">{t('Watch YIELD','看 YIELD')}</a><a class="btn alt" href="{p.u('8bitmoney/index.html')}">{t('Play 8.bit.money','看 8.bit.money')}</a></div></div></div></section>'''
    page(p,t('10 Bucks Says, coming soon: TYEA','10 Bucks Says，敬請期待：TYEA'),t('A 10-minute money and business news show in English, made for classrooms. Coming '+WHEN[0]+'.','專為課堂設計的十分鐘英文財經新聞節目，'+WHEN[1]+'上線。'),body,'bulletin')

def schools(p):
    t=p.t;m=p.mail('YIELD for my class','想在課堂上播 YIELD')
    st=[('Pick a question','挑一個問題','Choose the chapter that fits your lesson from the list below. It opens on YouTube at that moment.','從下面挑一段跟課程有關的，點下去會開 YouTube，直接從那裡開始播。'),('Watch it together','一起看','Play one chapter or the whole 15–20 minutes. The subtitles are already on screen in both languages.','播一段，或把整集 15–20 分鐘看完。畫面上已經有中英雙語字幕。'),('Talk about it','討論','Ask what surprised them, then use the takeaways on the episode page to guide the discussion.','先問學生哪裡最讓他們意外，再用那一集頁面上的重點帶討論。')]
    skip={'Highlights','Opening','Intro','Outro','Wrap-up','Quick-fire round','Meet Prof. Ray Yang'}
    cols=''.join(f'<div><h3>{t(f"With {E[n]["short"][0]}",f"{E[n]["short"][1]}")}</h3><p class="small">{esc(t(E[n]["role"]))}</p><div class="chs" style="columns:1">'+''.join(f'<a href="{yurl(E[n],c[0])}" {B}><time>{mm(c[0])}</time><span>{esc(t(c[1],c[2]))}{ext(p)}</span></a>' for c in E[n]['ch'] if c[1] not in skip)+f'</div><p><a href="{epurl(p,E[n])}">{t(f"Open the episode {n} page",f"看第 {n} 集的頁面")}</a></p></div>' for n in(3,2,1))
    body=f'''<section class="phead f-mint tenhead taped edge">{tape(p,"t3")}{soon(p)}<h1>{t('Start class with 10 minutes of money news','一堂課，從十分鐘財經新聞開始')}</h1><p class="lead">{t('We’re making 10 Bucks Says, a news show in English for teachers to press play on: a few stories about money and business, one question to discuss, done in 10 minutes. It’s coming in '+WHEN[0]+'. Until then, every YIELD episode is free to show in class.','我們正在做一個英文新聞節目 10 Bucks Says，老師按下播放就能用：幾則財經新聞、一個討論題，10 分鐘內看完。預計 '+WHEN[1]+'上線。在那之前，YIELD 每一集都能在課堂上免費播放。')}</p><div class="btns"><a class="btn" href="{tell(p)}">{t('Email us to hear when it’s out','寫信給我們，上線就通知您')}</a><a class="btn alt" href="#questions">{t('Play YIELD today','現在先播 YIELD')}</a></div></section>
<section><div class="head"><h2>{t('What we’re planning for teachers','我們正在為老師準備')}</h2></div>{plan10(p)}<p class="after"><a href="{p.u('10-bucks-says/index.html')}">{t('See what’s in the 10 minutes','看看這 10 分鐘的內容')}</a></p></section>
<section class="f-terra"><div class="head"><h2>{t('Ready today: a guest speaker on YIELD','現在就能播：YIELD 來賓訪談')}</h2><p class="lead">{t('One question from an episode is enough for a lesson. There is nothing to sign up for.','挑一集裡的一個問題，就夠聊一堂課。不用註冊。')}</p></div><ol class="steps">{''.join(f'<li><h3>{t(a,b)}</h3><p>{t(c,d)}</p></li>' for a,b,c,d in st)}</ol></section>
<section class="f-cream" id="questions"><div class="head"><h2>{t('What should they ask today?','今天想跟學生聊哪一題？')}</h2></div><div class="pairs three">{cols}</div></section>
<section><div class="split"><h2>{t('Be one of the first classes','成為第一批合作班級')}</h2><div class="stack"><p class="lead">{t('TYEA is starting to build partnerships with schools, beginning in Taipei. With partner classes we plan to run a short survey before and after an episode, to measure what students actually learn.','TYEA 正要開始跟學校合作，先從台北開始。我們打算請合作的班級在看影片前後各填一份簡短的問卷，看看學生到底學到了什麼。')}</p><div class="btns"><a class="btn" href="{m}">{t('Email us about your class','寫信聊聊您的班級')}</a></div><p>{MAIL}</p></div></div></section>'''
    page(p,t('For schools and teachers: TYEA','學校與老師專區：TYEA'),t('A 10-minute money news show for classrooms is coming in '+WHEN[0]+'. YIELD interviews are free to play in class today.','專為課堂設計的十分鐘財經新聞節目 '+WHEN[1]+'上線。YIELD 訪談現在就能在課堂上免費播放。'),body)

def contact(p):
    t=p.t
    R=[('Be a guest','來當來賓','For people who work in finance, business or economics.','如果您在金融、商業或經濟領域工作。',[('Your name, role and organisation','您的姓名、職稱與服務單位'),('A topic or question you could talk about','想聊的主題或問題'),('Your time zone and a few times that suit you','您的時區，和幾個方便錄影的時間')],p.mail('Guest on YIELD','擔任 YIELD 來賓'),t('Email about being a guest','寫信聊聊當來賓')),
    ('Use it in class','在課堂上播放','For schools and teachers. It is free.','學校和老師都能免費使用。',[('Your school and the class you teach','您的學校，和您教的班級'),('The topic or episode you have in mind','想播的主題或集數'),('When you would like to use it','大概什麼時候要用')],p.mail('YIELD for my class','想在課堂上播 YIELD'),t('Email about your class','寫信聊聊您的班級')),
    ('Everything else','其他','Questions, ideas, a guest to suggest, or something we should correct.','有問題、有想法、想推薦來賓，或是發現我們哪裡寫錯了。',[('Who you are','簡單介紹一下您自己'),('What it is about','想聊什麼'),('A link, if it helps','相關連結（如果有的話）')],p.mail('Hello from the TYEA website','來自 TYEA 網站'),t('Email about something else','寫信給我們'))]
    body=f'''<section class="phead"><h1>{t('Write to Calix','寫信給 Calix')}</h1><p class="lead">{t('Guests, teachers and everyone else reach the same inbox. TYEA is run by a student, so a reply can take a little while.','不管是來賓、老師，還是想聊別的，都寄到這個信箱。TYEA 是學生在經營，回信可能會慢一點。')}</p></section>
<section class="f-orange" style="padding-block:clamp(2rem,4vw,3.5rem)"><div class="copy"><b id="addr">{MAIL}</b><button class="btn" type="button" data-copy="{MAIL}" data-done="{t('Address copied','已經複製了')}">{t('Copy address','複製信箱')}</button></div></section>
<section><h2 class="vh">{t('What to put in your email','信裡要寫什麼')}</h2><ul class="routes">{''.join(f'<li><div class="stack"><h2>{t(a,b)}</h2><p>{t(c,d)}</p></div><div><p><b>{t("Tell us","請告訴我們")}</b></p><ul>{"".join(f"<li>{t(x)}</li>" for x in l)}</ul></div><div><a class="btn" href="{u}">{lab}</a></div></li>' for a,b,c,d,l,u,lab in R)}</ul></section>'''
    page(p,t('Contact TYEA','聯絡 TYEA'),t('How to reach TYEA.','怎麼聯絡 TYEA。'),body)

for z in(0,1):
    home(P(z,'index.html'))
    for f,h in((yieldp,'yield'),(bit,'8bitmoney'),(news,'10-bucks-says'),(about,'about'),(guests,'yield/guests'),(schools,'schools'),(contact,'contact')):f(P(z,h+'/index.html'))
    for n in E:episode(P(z,epath(E[n])),n)

# 404: served at any address, so its links start from the site root.
p=P(0,'404.html');p.r=p.l='/'
page(p,'Page not found: TYEA','This page does not exist. 這個頁面不存在。',f'''<section class="phead"><h1>Page not found</h1><p class="lead">The link may be old, or the page may have moved.</p><p class="lead" lang="zh-Hant-TW">找不到這個頁面。可能是連結過期了，或是頁面搬家了。</p><div class="btns"><a class="btn" href="/">Go to the home page</a><a class="btn alt" href="/zh/" lang="zh-Hant-TW">回到中文首頁</a></div></section>''')

urls=['index.html','10-bucks-says/index.html','8bitmoney/index.html','about/index.html','contact/index.html','schools/index.html','yield/index.html','yield/guests/index.html']+[epath(E[n]) for n in E]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
for u in urls:
    c=u.replace('index.html','');alt=f'<xhtml:link rel="alternate" hreflang="en" href="{BASE}{c}"/><xhtml:link rel="alternate" hreflang="zh-Hant-TW" href="{BASE}zh/{c}"/>'
    for z in('','zh/'):sm+=f'<url><loc>{BASE}{z}{c}</loc>{alt}</url>\n'
open('site/sitemap.xml','w').write(sm+'</urlset>\n')
open('site/robots.txt','w').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')
