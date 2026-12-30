{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const root=document.documentElement,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),ease=t=>t<.5?4*t**3:1-(-2*t+2)**3/2;

// One switch for everything that moves by itself.
let still=calm;try{still=still||localStorage.getItem('tyea-still')==='1'}catch{}
const quiet=()=>{root.classList.toggle('still',still);$$('.hush').forEach(b=>b.textContent=still?b.dataset.on:b.dataset.off)};
$$('.hush').forEach(b=>b.addEventListener('click',()=>{still=!still;try{localStorage.setItem('tyea-still',still?'1':'0')}catch{}quiet()}));quiet();

// Scroll-linked effects share one frame loop and only run after a scroll or resize.
const jobs=[];let due=false;
const tick=()=>{due=false;jobs.forEach(f=>f())},ask=()=>{if(!due){due=true;requestAnimationFrame(tick)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
// How far a tall section has scrolled past its pinned screen, 0 to 1.
const through=(el,pin)=>{const r=el.getBoundingClientRect(),t=el.offsetHeight-pin.offsetHeight;return t>0?clamp((72-r.top)/t):1};

// Home: the e of the wordmark lifts out and its bars become a savings chart.
const lab=$('#lab');
if(lab){
  const live=matchMedia('(min-height:560px) and (prefers-reduced-motion:no-preference)');
  const stage=$('.stage',lab),A=$('.A',lab),B=$('.B',lab),wm=$('.wm',lab),mark=$('.mark',lab),bars=$('.bars',lab),globe=$('.globe',lab);
  const ty=$('.w-ty',lab),aa=$('.w-a',lab),full=$('.full',lab),texts=[$('h1',A),$('.row',A),$('.hush',A)],after=[$('h2',B),$('.dials',B)];
  const yr=$('#yr'),rt=$('#rt'),out=$$('b',bars),fill=$$('i',bars),lbl=$$('span',bars),logoW=[.6014,.8434,.3879];
  const cur=bars.dataset.cur,month=+bars.dataset.month,nt=n=>cur+Math.round(n).toLocaleString('en-US');
  let val=[0,0,0],share=[0,1,0],from={x:0,y:0,s:1},W=1,M=1,p=0,intro=0;
  // Keep each label clear of its bar's end: inside when it fits, just past it when it doesn't.
  const place=()=>{
    lbl.forEach(s=>s.style.left='');
    const at=lbl.map((s,k)=>{
      const x=parseFloat(getComputedStyle(s).left),w=Math.max(...[...s.children].map(c=>c.offsetLeft+c.offsetWidth)),e=share[k]*W;
      return e<x+w+12&&e>x-14&&e+14+w<=W?e+14:null;
    });
    lbl.forEach((s,k)=>{if(at[k]!==null)s.style.left=at[k]+'px'});
  };
  const paint=()=>{
    if(!live.matches){fill.forEach((f,k)=>{f.style.width='';f.style.setProperty('--w',share[k]*100+'%')});out.forEach((o,k)=>o.textContent=nt(val[k]));return}
    const go=ease(ramp(p,.04,.6)),grow=ease(ramp(p,.38,.82)),show=ramp(p,.7,.88);
    const s=from.s+(1-from.s)*go;
    mark.style.transform=`translate(${from.x*(1-go)}px,${from.y*(1-go)}px) scale(${s})`;
    ty.style.transform=`translateX(${-900*go}px)`;aa.style.transform=`translateX(${1500*go}px)`;
    globe.style.translate=`${115*go}vw 0`;
    full.style.opacity=ramp(p,.3,.6);
    texts.forEach(e=>{const f=ramp(p,.02,.28);e.style.opacity=1-f;if(!e.matches('.hush'))e.style.transform=`translateY(${-40*f}px)`});
    after.forEach(e=>e.style.opacity=show);
    fill.forEach((f,k)=>{const l=M*logoW[k]*ease(clamp(intro*1.5-k*.25));f.style.width=l+(share[k]*W-l)*grow+'px'});
    lbl.forEach(e=>e.style.opacity=show);
    const n=ease(ramp(p,.55,.95));out.forEach((o,k)=>o.textContent=nt(val[k]*n));
    lab.classList.toggle('on',p>.6);
  };
  const measure=()=>{
    W=bars.clientWidth;M=mark.offsetHeight;place();
    if(live.matches){
      mark.style.transform='none';const b=mark.getBoundingClientRect(),w=wm.getBoundingClientRect(),k=w.width/950;
      from={x:w.left+421.2*k-b.left,y:w.top+84.1*k-b.top,s:284*k/M};
    }else{mark.style.transform='';[ty,aa,globe,full,...texts,...after,...lbl].forEach(e=>e.removeAttribute('style'));place()}
  };
  const update=()=>{p=live.matches?through(lab,stage):1;paint()};
  const draw=()=>{
    const n=yr.value*12,i=rt.value/1200,put=month*n,end=i?month*(((1+i)**n-1)/i):put;
    val=[put,end,end-put];share=val.map(v=>v/end);$('#yo').textContent=yr.value;$('#ro').textContent=rt.value+'%';place();paint();
  };
  yr.addEventListener('input',draw);rt.addEventListener('input',draw);
  const again=()=>{measure();update()};
  addEventListener('resize',again);if(document.fonts)document.fonts.ready.then(again);
  // Tabbing to something that isn't showing yet scrolls to it.
  const top=()=>lab.getBoundingClientRect().top+scrollY-72;
  B.addEventListener('focusin',()=>{if(live.matches&&p<.88)scrollTo(0,top()+lab.offsetHeight-stage.offsetHeight)});
  A.addEventListener('focusin',()=>{if(live.matches&&p>.2)scrollTo(0,Math.max(0,top()-44))});
  jobs.push(update);draw();measure();update();lab.classList.add('up');
  // On load the bars slide in, and a plain c becomes the e.
  if(calm)intro=1,update();
  else{const t0=performance.now(),run=t=>{intro=clamp((t-t0-250)/900);update();if(intro<1)requestAnimationFrame(run)};requestAnimationFrame(run);setTimeout(()=>{if(intro<1){intro=1;update()}},2500)}
  // Keep the slider positions when a new version of the page loads.
  const hot=window.claude&&window.claude.hot;
  if(hot&&hot.snapshot&&hot.ready){hot.snapshot(()=>({y:yr.value,r:rt.value}));hot.ready(d=>{if(d&&d.y){yr.value=d.y;rt.value=d.r;draw()}})}

  // Dotted globe: turns slowly from Taiwan, and you can drag it. Each pin opens the moments our videos mention that place.
  const cv=$('canvas',globe),cx=cv.getContext('2d'),R=Math.PI/180,box=$('#places');
  const pins=$$('.pin',globe).map(el=>{const la=el.dataset.lat*R,lo=el.dataset.lon*R;return{el,at:[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)]}});
  fetch(globe.dataset.src).then(r=>r.json()).then(g=>{
    const bits=atob(g.land),pts=[],gold=Math.PI*(3-Math.sqrt(5));
    for(let i=0;i<g.points;i++){if(!(bits.charCodeAt(i>>3)&1<<(i&7)))continue;const y=1-(2*i+1)/g.points,r=Math.sqrt(1-y*y),c=i*gold;pts.push([r*Math.sin(c),y,r*Math.cos(c)])}
    let lon=112,tilt=16,fly=null,drag=null,last=0,size=0;
    const turn=([x,y,z],a,t)=>{const X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a);return[X,y*Math.cos(t)-Z*Math.sin(t),y*Math.sin(t)+Z*Math.cos(t)]};
    const show=()=>{
      const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth;if(!w)return;
      if(size!==w*d){size=w*d;cv.width=cv.height=size}
      cx.clearRect(0,0,size,size);const r=size*.485,c=size/2,a=lon*R,t=tilt*R;
      cx.fillStyle='#fff';cx.beginPath();cx.arc(c,c,r,0,7);cx.fill();cx.strokeStyle='#0a0a0a';cx.lineWidth=2*d;cx.stroke();
      cx.fillStyle='#0a0a0a';
      for(const q of pts){const[x,y,z]=turn(q,a,t);if(z<.02)continue;const k=(1.1+1.5*z)*d*w/560;cx.fillRect(c+x*r-k/2,c-y*r-k/2,k,k)}
      for(const{el,at}of pins){const[x,y,z]=turn(at,a,t);el.style.visibility=z>.16?'visible':'hidden';el.style.transform=`translate(${(c+x*r)/d}px,${(c-y*r)/d}px)`}
    };
    const loop=t=>{const dt=Math.min(50,t-last);last=t;if(!document.hidden&&p<.6&&stage.getBoundingClientRect().bottom>0){const wait=drag||fly||box.open||globe.querySelector('.pin:is(:hover,:focus-visible)');
      if(fly){fly.k=Math.min(1,fly.k+dt/900);const e=ease(fly.k);lon=fly.a+(fly.b-fly.a)*e;tilt=fly.s+(fly.t-fly.s)*e;if(fly.k===1)fly=null;show()}
      else if(!still&&!wait){lon=(lon+dt*.0045)%360;tilt+=(16-tilt)*dt/2500}
      if(drag||!still||size!==cv.clientWidth*Math.min(2,devicePixelRatio||1))show()}requestAnimationFrame(loop)};
    show();if(!calm)requestAnimationFrame(loop);
    cv.addEventListener('pointerdown',e=>{fly=null;drag={x:e.clientX,s:lon};cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{if(drag){lon=drag.s-(e.clientX-drag.x)/cv.clientWidth*137;if(calm)show()}});
    for(const e of['pointerup','pointercancel'])cv.addEventListener(e,()=>drag=null);
    // Turn to a place the short way round, and show its moments.
    const go=id=>{
      const el=pins.find(q=>q.el.dataset.place===id).el,to=+el.dataset.lon+(innerWidth<800?14:0),b=lon+((to-lon)%360+540)%360-180,t=Math.min(30,+el.dataset.lat);
      if(calm){lon=b;tilt=t;show()}else fly={a:lon,b,s:tilt,t,k:0};
      $$('[data-for]',box).forEach(x=>x.hidden=x.dataset.for!==id);$$('.more button',box).forEach(x=>x.setAttribute('aria-pressed',x.dataset.place===id));
      if(!box.open)box.showModal();
    };
    [...pins.map(q=>q.el),...$$('.more button',box)].forEach(x=>x.addEventListener('click',()=>go(x.dataset.place)));
    box.addEventListener('click',e=>{if(e.target===box)box.close()});
  }).catch(()=>{globe.hidden=true});
}

// Words light up as they scroll into reading position.
if(!calm)$$('[data-lit]').forEach(el=>{
  const zh=root.lang.startsWith('zh'),text=el.textContent;el.textContent='';
  const w=(zh?text.match(/[A-Za-z0-9’'.]+ ?|./gu):text.split(/(?<= )/)).map(x=>{const i=document.createElement('i');i.textContent=x;el.append(i);return i});
  jobs.push(()=>{const r=el.getBoundingClientRect(),n=ramp(innerHeight*.92-r.top,0,innerHeight*.42+r.height*.5)*w.length;w.forEach((x,k)=>x.classList.toggle('on',k<n))});
});

// Home: the episode rail plays as you scroll past it.
const rail=$('.rail');
if(rail&&!calm){const li=$$('li',rail);jobs.push(()=>{const r=rail.getBoundingClientRect(),y=innerHeight*.55-r.top;rail.style.setProperty('--play',clamp(y/r.height));let now=-1;li.forEach((x,k)=>{if(x.offsetTop<=y)now=k});if(y>r.height+40)now=-1;li.forEach((x,k)=>x.classList.toggle('now',k===now))})}

// YIELD: a short film you play by scrolling.
const film=$('.film');
if(film){
  const cv=$('canvas',film),cx=cv.getContext('2d'),pin=$('.pin2',film),N=+film.dataset.frames,fr=[];let started=false,shown=-1;
  const paint=()=>{
    const want=calm?N-1:Math.round(clamp(through(film,pin)*1.06-.02)*(N-1));
    // Frames are stacked eight to a picture.
    const ok=i=>fr[i]&&fr[i].complete&&fr[i].naturalWidth;
    let k=want;while(k>0&&!ok(k>>3))k--;
    const im=fr[k>>3],iw=1120,ih=630;if(!ok(k>>3))return;
    const d=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d),key=k+'/'+w+'/'+h;if(key===shown)return;shown=key;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    const cover=Math.max(w/iw,h/ih),fit=Math.min(w/iw,h/ih),s=cover/fit<1.18?cover:fit;
    cx.fillStyle='#fcfae7';cx.fillRect(0,0,w,h);cx.drawImage(im,0,(k&7)*ih,iw,ih,(w-iw*s)/2,(h-ih*s)/2,iw*s,ih*s);
  };
  const load=()=>{if(started)return;started=true;for(let i=calm?(N-1)>>3:0;i*8<N;i++){const im=new Image();im.onload=ask;im.src=film.dataset.src+String(i).padStart(2,'0')+'.webp';fr[i]=im}};
  load();
  jobs.push(paint);
}

// 8.bit.money: skyline slides, covers pop in.
const city=$('.city i');if(city&&!calm)jobs.push(()=>city.style.setProperty('--x',Math.round(scrollY*-.35/4)*4+'px'));
const wall=$('.wall');if(wall)new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){wall.classList.add('in');o.disconnect()}},{rootMargin:'0px'}).observe(wall);
ask();

// Sideways strips: buttons and arrow keys.
$$('[data-strip]').forEach(box=>{
  const s=$('.strip',box),by=d=>s.scrollBy({left:d*s.clientWidth*.75,behavior:calm?'auto':'smooth'});
  $$('.nudge button',box).forEach((b,k)=>b.addEventListener('click',()=>by(k?1:-1)));
  s.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();by(e.key==='ArrowRight'?1:-1)}});
});

// 8.bit.money videos play in a dialog.
const dlg=$('#player');
if(dlg){
  const v=$('video',dlg);
  $$('[data-video]').forEach(b=>b.addEventListener('click',()=>{
    const pic=$('img',b);v.poster=b.dataset.poster||(pic?pic.currentSrc:'');v.src=b.dataset.video;v.setAttribute('aria-label',b.dataset.title);dlg.showModal();v.play().catch(()=>{});
  }));
  dlg.addEventListener('close',()=>{v.pause();v.removeAttribute('src');v.removeAttribute('poster');v.load()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
}

// Topic filter on the episode list.
$$('.chips button').forEach(b=>b.addEventListener('click',()=>{
  $$('.chips button').forEach(o=>o.setAttribute('aria-pressed',o===b));
  $$('.eps>li').forEach(li=>li.hidden=b.dataset.t!=='all'&&!li.dataset.t.split(' ').includes(b.dataset.t));
}));

// Episode chapters: the bar and the list point at each other.
const cut=$('.cut');
if(cut){
  const a=$$('a',cut),l=$$('.chs a'),set=(k,on)=>[a[k],l[k]].forEach(x=>x.classList.toggle('on',on));
  [a,l].forEach(g=>g.forEach((x,k)=>{for(const e of['mouseenter','focus'])x.addEventListener(e,()=>set(k,true));for(const e of['mouseleave','blur'])x.addEventListener(e,()=>set(k,false))}));
}

// Insert coin: the coin spins, bursts into bits, and the next question types itself out.
const coin=$('.coin1');
if(coin){
  const list=JSON.parse($('#qs').textContent),q=$('.say .vh'),ty=$('.say .ty'),im=$('.say img'),ci=$('img',coin);let bag=[],timer;
  const type=t=>{clearInterval(timer);if(calm||still){ty.textContent=t;return}let n=0;timer=setInterval(()=>{ty.textContent=t.slice(0,++n);if(n>=t.length)clearInterval(timer)},32)};
  if(root.dataset.pt==='arrive'){ty.textContent='';addEventListener('px-reveal',()=>setTimeout(()=>type(q.textContent),450),{once:true})}else type(q.textContent);
  coin.addEventListener('click',()=>{
    if(!bag.length)bag=list.map((_,i)=>i).filter(i=>list[i][1]!==q.textContent).sort(()=>Math.random()-.5);
    const [s,t]=list[bag.pop()];q.textContent=t;im.style.backgroundImage='none';im.src=im.dataset.base+s+'.webp';type(t);
    if(calm||still)return;
    ci.animate([{scale:'1 1'},{scale:'0 1'},{scale:'1 1'},{scale:'0 1'},{scale:'1 1'}],{duration:480,easing:'steps(12)'});
    for(let i=0;i<16;i++){const b=document.createElement('i'),a=Math.PI*(1+i/15),r=130+Math.random()*130;b.className='bitty';coin.append(b);
      b.animate([{transform:'translate(0,0)'},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px)`,offset:.45},{transform:`translate(${Math.cos(a)*r*1.4}px,260px)`,opacity:0}],{duration:850+Math.random()*250,easing:'steps(16)'}).onfinish=()=>b.remove()}
  });
}

// The 10-minute clock: runs once when it comes into view, or follows the rundown as you scroll.
$$('.clock').forEach(c=>{
  if(calm)return;
  const t=$('b',c),i=$$('i',c),set=s=>{s=Math.round(s);t.textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');i.forEach((x,k)=>x.style.setProperty('--f',clamp(s/60-k)))};
  if(c.dataset.clock==='scroll'){
    const li=$$('.segs li');
    jobs.push(()=>{const y=innerHeight*.6;let s=0;for(const x of li){const r=x.getBoundingClientRect(),n=+x.dataset.s,f=clamp((y-r.top)/r.height);s+=n*f;x.classList.toggle('now',f>0&&f<1)}set(s)});ask();
  }else if(!still){
    set(0);new IntersectionObserver((e,o)=>{if(!e.some(x=>x.isIntersecting))return;o.disconnect();const t0=performance.now(),run=n=>{const p=clamp((n-t0)/1500);set(600*(1-(1-p)**3));if(p<1)requestAnimationFrame(run)};requestAnimationFrame(run)},{threshold:.4}).observe(c);
  }
});

// Once this page is done, quietly fetch the pictures the next page opens with.
addEventListener('load',()=>{
  if(navigator.connection&&navigator.connection.saveData)return;
  const r=document.body.dataset.root;
  setTimeout(()=>['img/ep3-s.webp','img/ep2-s.webp','img/ep1-s.webp','reel/00.webp','globe.json'].forEach(f=>{if(f.endsWith('json'))fetch(r+f).catch(()=>{});else new Image().src=r+f}),600);
});

// Going to 8.bit.money: a night-sky sheet drops in frames, and lifts off the new page (its half is in that page's head).
if(!calm){
  const to=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||a.origin!==location.origin||!a.pathname.endsWith('/8bitmoney/')||a.pathname===location.pathname)return null;return a.href};
  const warm=e=>{const u=to(e);if(u&&!$('link[rel=prefetch][href="'+u+'"]')){const l=document.createElement('link');l.rel='prefetch';l.href=u;document.head.append(l)}};
  addEventListener('pointerover',warm,{passive:true});addEventListener('focusin',warm);
  addEventListener('click',e=>{
    const u=to(e);if(!u||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();if(root.dataset.pt)return;
    warm(e);root.dataset.pt='cover';
    setTimeout(()=>{root.dataset.pt='hold';try{sessionStorage.setItem('tyea-px',Date.now())}catch{}location.href=u},760);
    setTimeout(()=>{if(root.dataset.pt==='hold')delete root.dataset.pt},9000);
  });
  addEventListener('pageshow',e=>{if(e.persisted)delete root.dataset.pt});
}

$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent=b.dataset.done}
  catch{getSelection().selectAllChildren($('#addr'))}
}));
const m=$('.top details');
if(m){m.addEventListener('keydown',e=>{if(e.key==='Escape'){m.open=false;$('summary',m).focus()}});$$('a',m).forEach(a=>a.addEventListener('click',()=>m.open=false))}
}
