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
  const ty=$('.w-ty',lab),aa=$('.w-a',lab),texts=[$('h1',A),$('.row',A),$('.hush',A)],after=[$('h2',B),$('.dials',B)];
  const yr=$('#yr'),rt=$('#rt'),out=$$('b',bars),fill=$$('i',bars),lbl=$$('span',bars),logoW=[.6014,.8434,.3879];
  const cur=bars.dataset.cur,month=+bars.dataset.month,nt=n=>cur+Math.round(n).toLocaleString('en-US');
  let val=[0,0,0],share=[0,1,0],from={x:0,y:0,s:1},W=1,M=1,p=0,intro=0,raw=0,up={x:0,y:0,s:1};
  // On phones the hero's words make way first, so the whole globe fits under the wordmark and stays a while.
  const small=matchMedia('(max-width:800px)');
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
    const rise=small.matches?ease(ramp(raw,.02,.22)):0;
    globe.style.translate=`calc(${115*go}vw + ${up.x*rise}px) ${up.y*rise}px`;globe.style.scale=1+(up.s-1)*rise;
    texts[1].style.pointerEvents=rise>.5?'none':'';
    texts.forEach(e=>{const f=small.matches&&!e.matches('.hush')?ramp(raw,.02,.14):ramp(p,.02,.28);e.style.opacity=1-f;if(!e.matches('.hush'))e.style.transform=`translateY(${-40*f}px)`});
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
      // Where the globe ends up on a phone: centred between the wordmark and the bottom of the screen.
      const box=stage.getBoundingClientRect(),g=globe.offsetWidth,free=box.bottom-w.bottom-20,d=Math.min(free,box.width*.94);
      up={x:box.width/2-globe.offsetLeft-g/2,y:w.bottom-box.top+4+free/2-globe.offsetTop-g/2,s:d/g};
    }else{mark.style.transform='';[ty,aa,globe,...texts,...after,...lbl].forEach(e=>e.removeAttribute('style'));place()}
  };
  const update=()=>{raw=live.matches?through(lab,stage):1;p=live.matches&&small.matches?ramp(raw,.42,1):raw;paint()};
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
  A.addEventListener('focusin',e=>{
    if(!live.matches)return;
    if(small.matches&&globe.contains(e.target)){if(raw<.2||raw>.45)scrollTo(0,top()+(lab.offsetHeight-stage.offsetHeight)*.32)}
    else if(p>.2||small.matches&&raw>.1&&!e.target.matches('.hush'))scrollTo(0,Math.max(0,top()-44));
  });
  jobs.push(update);draw();measure();update();lab.classList.add('up');
  // On load the bars slide in, and a plain c becomes the e.
  if(calm)intro=1,update();
  else{const t0=performance.now(),run=t=>{intro=clamp((t-t0-250)/900);update();if(intro<1)requestAnimationFrame(run)};requestAnimationFrame(run);setTimeout(()=>{if(intro<1){intro=1;update()}},2500)}
  // Keep the slider positions when a new version of the page loads.
  const hot=window.claude&&window.claude.hot;
  if(hot&&hot.snapshot&&hot.ready){hot.snapshot(()=>({y:yr.value,r:rt.value}));hot.ready(d=>{if(d&&d.y){yr.value=d.y;rt.value=d.r;draw()}})}

  // Dotted globe: turns slowly from Taiwan, and you can drag it. Each pin opens the moments our videos mention that place.
  const cv=$('canvas',globe),cx=cv.getContext('2d'),R=Math.PI/180,box=$('#places');
  const pins=$$('.pin',globe).map(el=>{const la=el.dataset.lat*R,lo=el.dataset.lon*R;return{el,l:el.classList.contains('l'),at:[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)]}});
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
      for(const{el,at,l}of pins){const[x,y,z]=turn(at,a,t);if(small.matches)el.classList.toggle('l',x<-.45?false:x>.45||l);el.style.visibility=z>.16?'visible':'hidden';el.style.transform=`translate(${(c+x*r)/d}px,${(c-y*r)/d}px)`}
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

// YIELD: a short film in nine parts. One scroll plays one part at its own speed, however hard you scroll.
const film=$('.film'),saver=navigator.connection&&navigator.connection.saveData;
if(film&&!still&&!saver){
  const cv=$('canvas',film),cx=cv.getContext('2d'),pin=$('.pin2',film),li=$$('.parts li',film),stops=[0,...film.dataset.stops.split(',').map(Number)],last=stops.length-1;
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=innerWidth*Math.min(2,devicePixelRatio||1)>1300?film.dataset.src:film.dataset.small;
  let at=0,playing=false,queued=false,on=false,seen=false,jump=-1e9,before=null,input=-1e9,ended=-1e9,idle=0,leaving=false;
  film.classList.add('live');root.style.overflowAnchor='none';
  const paint=()=>{
    if(v.readyState<2)return;
    const d=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d),iw=v.videoWidth,ih=v.videoHeight;if(!w||!h)return;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    // Fill the screen when that only trims a little; otherwise show the whole picture and stretch its edges outward.
    const wide=w/iw,tall=h/ih,s=wide>=tall?(wide/tall<1.16?wide:tall):(tall/wide<1.03?tall:wide),W=Math.ceil(iw*s),H=Math.ceil(ih*s),x=Math.floor((w-W)/2),y=Math.floor((h-H)/2);
    cx.imageSmoothingQuality='high';cx.drawImage(v,x,y,W,H);
    if(y>0){cx.drawImage(v,0,2,iw,1,x,0,W,y+1);cx.drawImage(v,0,ih-3,iw,1,x,y+H-1,W,h-y-H+1)}
    if(x>0){cx.drawImage(v,2,0,1,ih,0,y,x+1,H);cx.drawImage(v,iw-3,0,1,ih,x+W-1,y,w-x-W+1,H)}
  };
  const bars=()=>li.forEach((x,k)=>x.style.setProperty('--f',clamp((v.currentTime-stops[k])/(stops[k+1]-stops[k]-.05))));
  const settle=()=>{film.classList.toggle('wait',on&&!playing);film.classList.toggle('end',at===last);bars()};
  const run=()=>{
    if(!playing)return;paint();bars();
    if(v.currentTime>=stops[at]-.02){
      if(queued&&at<last){queued=false;at++}else{queued=false;playing=false;ended=performance.now();v.pause();settle();return}
    }
    requestAnimationFrame(run);
  };
  const play=()=>{playing=true;settle();v.play().then(()=>requestAnimationFrame(run)).catch(()=>{if(!document.hidden)giveUp()})};
  // No film to show (blocked or failed): a still picture, and the page scrolls as normal.
  const giveUp=()=>{playing=false;film.classList.remove('live');unlock()};
  const lock=()=>{
    if(on||seen||!film.classList.contains('live'))return;on=true;root.classList.add('film-on');
    const start=()=>{leaving=false;if(!on)return;if(at===0){at=1;play();setTimeout(()=>{if(on&&v.readyState<3&&v.currentTime<.05)giveUp()},6000)}else settle()};
    // Caught just before the film fills the screen: glide the rest of the way first.
    const gap=film.getBoundingClientRect().top,from=scrollY,t0=performance.now();if(gap<=0)return start();
    leaving=true;const go=t=>{if(!on){leaving=false;return}const k=clamp((t-t0)/320);scrollTo({top:from+gap*(1-(1-k)**3),behavior:'instant'});if(k<1)requestAnimationFrame(go);else start()};requestAnimationFrame(go);
  };
  const unlock=()=>{on=false;root.classList.remove('film-on');film.classList.remove('wait')};
  const finish=()=>{if(seen)return;const y=film.getBoundingClientRect(),extra=film.offsetHeight;seen=true;film.classList.add('seen');if(y.top<0){const k=extra-film.offsetHeight;scrollTo({top:scrollY-Math.min(k,-y.top),behavior:'instant'})}playing=false;v.pause();v.currentTime=stops[last]};
  // Glide the page off the film, down to what follows or back up to what came before.
  const leave=dir=>{
    if(leaving)return;leaving=true;const a=scrollY+film.getBoundingClientRect().top;
    if(dir>0){at=last;finish()}
    const from=dir>0?scrollY:a,to=dir>0?scrollY+film.getBoundingClientRect().bottom-72:a-innerHeight*.55,t0=performance.now();
    if(dir<0)root.classList.remove('film-on');
    const go=t=>{const k=clamp((t-t0)/650);scrollTo({top:from+(to-from)*ease(k),behavior:'instant'});if(k<1)requestAnimationFrame(go);else{before=film.getBoundingClientRect().top;unlock();leaving=false;if(dir<0){v.pause();playing=false;queued=false;at=0;v.currentTime=0}}};
    requestAnimationFrame(go);
  };
  const step=dir=>{
    if(!on||leaving||$('dialog[open]'))return;
    if(dir>0){
      if(playing){if((v.currentTime-stops[at-1])/(stops[at]-stops[at-1])>.5)queued=true;return}
      if(at>=last)return leave(1);
      at++;play();
    }else{
      if(at<=1)return leave(-1);
      playing=false;queued=false;v.pause();at--;v.currentTime=stops[at];
    }
  };
  v.addEventListener('seeked',()=>{paint();settle()});v.addEventListener('loadeddata',paint);v.addEventListener('error',giveUp);
  addEventListener('resize',()=>{if(!playing)paint()});
  document.addEventListener('visibilitychange',()=>{if(!playing)return;if(document.hidden)v.pause();else play()});

  // One push of a wheel or trackpad is one step. Its glide afterwards doesn't count, until it stops, turns, or clearly speeds up again.
  // A wheel that keeps being turned moves on after a short rest at each stop; a trackpad's glide fades, so it doesn't.
  let heard=0,force=0,peak=0,push=0,way=0,began=0;
  addEventListener('wheel',e=>{
    if(e.ctrlKey)return;const now=performance.now(),d=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?innerHeight:1),size=Math.abs(d);input=now;
    // Speeding up counts only after the glide had faded, and twice running: browsers merge fast wheel events into double-size ones.
    push=force<peak*.5&&size>force*1.8+12?push+1:0;
    const fresh=now-heard>200||(d&&Math.sign(d)!==way)||(now-began>400&&push>1)||(!playing&&now-ended>450&&now-began>700&&size>=90&&size>=force*.97);
    heard=now;if(push!==1||fresh)force=fresh?size:force*.7+size*.3;peak=fresh?size:Math.max(peak,force);if(fresh)push=0;if(d)way=Math.sign(d);if(fresh)began=now;
    if(!on)return;if(e.cancelable)e.preventDefault();if(fresh&&size>1)step(way);
  },{passive:false});
  let ty=null;
  addEventListener('touchstart',e=>{ty=e.touches.length===1?e.touches[0].clientY:null},{passive:true});
  addEventListener('touchmove',e=>{input=performance.now();if(on&&e.touches.length===1&&e.cancelable)e.preventDefault()},{passive:false});
  addEventListener('touchend',e=>{if(on&&ty!==null){const d=ty-e.changedTouches[0].clientY;if(Math.abs(d)>30)step(Math.sign(d))}ty=null},{passive:true});
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;const k=e.key,button=e.target.closest&&e.target.closest('a,button,input,dialog'),dir=k===' '&&!button?(e.shiftKey?-1:1):{PageDown:1,ArrowDown:1,PageUp:-1,ArrowUp:-1}[k];
    if(dir){input=performance.now();if(on&&!document.querySelector('dialog[open]')){e.preventDefault();if(!e.repeat)step(dir)}}
    else if(on&&(k==='End'||k==='Home'||k==='Escape')&&!document.querySelector('dialog[open]')){jump=performance.now();finish();unlock()}
    else if(k==='End')jump=performance.now();
  });
  // A link to another spot on the page, or tabbing out of the film, always gets through.
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href*="#"]');if(a&&a.pathname===location.pathname){jump=performance.now();if(on){at=last;finish();unlock()}}},true);
  document.addEventListener('focusin',e=>{if(on&&!leaving&&!film.contains(e.target)&&!e.target.closest('.top,dialog')){finish();unlock()}});

  // Scrolling down onto the film starts it, from just before it fills the screen. Once it has been passed, or reached
  // from below or by a link, it never starts: it just shows the finished logo.
  const look=()=>{
    const r=film.getBoundingClientRect(),h=innerHeight,was=before;before=r.top;if(seen||on||leaving||!film.classList.contains('live'))return;
    if((was===null&&r.top<-8)||r.bottom<h-2){clearTimeout(idle);finish();return}
    if(was!==null&&was<r.top)return;
    const now=performance.now();if(now-jump<2000)return;
    if(now-input<3000){if(r.top<=h*.4)lock()}
    else if(r.top<=0){clearTimeout(idle);idle=setTimeout(()=>{const q=film.getBoundingClientRect();if(q.top<=0&&q.bottom>=innerHeight-2)lock()},150)}
  };
  addEventListener('scroll',look,{passive:true});requestAnimationFrame(look);
  const goal=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(goal){finish();goal.scrollIntoView({behavior:'instant'})}
}

// 8.bit.money: skyline slides, covers pop in.
const city=$('.city i');if(city&&!calm)jobs.push(()=>city.style.setProperty('--x',Math.round(scrollY*-.35/4)*4+'px'));
// Home: the tape goes up when you reach the show.
const shut=$('.tenband');if(shut)new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){shut.classList.add('in');o.disconnect()}},{rootMargin:'0px 0px -20% 0px'}).observe(shut);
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

// Insert coin: the coin drops into the piggy bank, and the next question types itself out.
const coin=$('.coin1');
if(coin){
  const list=JSON.parse($('#qs').textContent),q=$('.say .vh'),ty=$('.say .ty'),im=$('.say img'),ci=$('.drop img',coin),pig=$('.pig',coin),bank=$('.bank',coin);let bag=[],timer,busy=false;
  const type=t=>{clearInterval(timer);if(calm||still){ty.textContent=t;return}let n=0;timer=setInterval(()=>{ty.textContent=t.slice(0,++n);if(n>=t.length)clearInterval(timer)},32)};
  if(root.dataset.pt){ty.textContent='';addEventListener('px-reveal',()=>type(q.textContent),{once:true})}else type(q.textContent);
  const next=()=>{
    if(!bag.length)bag=list.map((_,i)=>i).filter(i=>list[i][1]!==q.textContent).sort(()=>Math.random()-.5);
    const [s,t]=list[bag.pop()];q.textContent=t;im.style.backgroundImage='none';im.src=im.dataset.base+s+'.webp';type(t)};
  coin.addEventListener('click',()=>{
    if(calm||still)return next();
    if(busy)return;busy=true;
    const y=n=>`translateY(calc(var(--u)*${n}))`;
    // up a little, then down through the slot
    ci.animate([{transform:y(0)},{transform:y(-6),offset:.3},{transform:y(38)}],{duration:420,easing:'steps(14)',fill:'forwards'}).onfinish=e=>{
      next();
      pig.animate([{transform:'none'},{transform:'scale(1.06,.9)',offset:.3},{transform:'scale(.97,1.05)',offset:.65},{transform:'none'}],{duration:340,easing:'steps(9)'});
      for(let i=0;i<14;i++){const b=document.createElement('i'),a=Math.PI*(1+i/13),r=70+Math.random()*130;b.className='bitty';bank.append(b);
        b.animate([{transform:'translate(0,0)'},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px)`,offset:.45},{transform:`translate(${Math.cos(a)*r*1.4}px,220px)`,opacity:0}],{duration:750+Math.random()*250,easing:'steps(16)'}).onfinish=()=>b.remove()}
      // a new coin comes down for the next go
      const again=ci.animate([{transform:y(-42)},{transform:y(-42),offset:.4},{transform:y(0)}],{duration:480,easing:'steps(12)'});
      e.target.cancel();again.onfinish=()=>busy=false}
  });
}

// The 10-minute clock follows the rundown as you scroll.
$$('.clock').forEach(c=>{
  if(calm)return;
  const t=$('b',c),i=$$('i',c),li=$$('.segs li'),set=s=>{s=Math.round(s);t.textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');i.forEach((x,k)=>x.style.setProperty('--f',clamp(s/60-k)))};
  jobs.push(()=>{const y=innerHeight*.6;let s=0;for(const x of li){const r=x.getBoundingClientRect(),n=+x.dataset.s,f=clamp((y-r.top)/r.height);s+=n*f;x.classList.toggle('now',f>0&&f<1)}set(s)});ask();
});

// The countdown to the show: days, hours, minutes, seconds. It stops at zero.
const count=$('.count');
if(count){
  const b=$$('b',count),tick=()=>{
    const s=Math.max(0,Math.ceil(count.dataset.ends-Date.now()/1000));
    [s/86400,s/3600%24,s/60%60,s%60].forEach((n,k)=>{n=String(n|0).padStart(2,'0');if(b[k].textContent!==n)b[k].textContent=n});
    if(s)setTimeout(tick,1000-Date.now()%1000+5)};
  tick();
}

// Once this page is done, quietly fetch the pictures the next page opens with.
addEventListener('load',()=>{
  if(navigator.connection&&navigator.connection.saveData)return;
  const r=document.body.dataset.root;
  setTimeout(()=>['img/ep3-s.webp','img/ep2-s.webp','img/ep1-s.webp','globe.json'].forEach(f=>{if(f.endsWith('json'))fetch(r+f).catch(()=>{});else new Image().src=r+f}),600);
});

// Fetch 8.bit.money as soon as someone points at a link to it, so its page change starts right away.
if(!calm){
  const warm=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||a.origin!==location.origin||!a.pathname.endsWith('/8bitmoney/')||a.pathname===location.pathname||$('link[rel=prefetch][href="'+a.href+'"]'))return;const l=document.createElement('link');l.rel='prefetch';l.href=a.href;document.head.append(l)};
  addEventListener('pointerover',warm,{passive:true});addEventListener('focusin',warm);
}

$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent=b.dataset.done}
  catch{getSelection().selectAllChildren($('#addr'))}
}));
const m=$('.top details');
if(m){
  // The panel stays in the page until it has rolled back up, and a tap halfway turns it around.
  let t,closing=false;$$('a',m).forEach((a,i)=>a.style.setProperty('--i',i));
  const show=()=>{clearTimeout(t);closing=false;m.open=true;m.offsetHeight;m.classList.add('on')};
  const hide=()=>{clearTimeout(t);closing=true;m.classList.remove('on');if(calm)m.open=false;else t=setTimeout(()=>m.open=false,250)};
  $('summary',m).addEventListener('click',e=>{e.preventDefault();m.classList.contains('on')?hide():show()});
  // Opened some other way, such as the browser's own page search.
  m.addEventListener('toggle',()=>{if(m.open&&!closing&&!m.classList.contains('on'))show()});
  m.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.open){hide();$('summary',m).focus()}});
  $$('a',m).forEach(a=>a.addEventListener('click',hide));
}
}
