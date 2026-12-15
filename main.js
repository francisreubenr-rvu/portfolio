(() => {
  const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const gallery=q('.gallery'), stage=q('.gallery-stage');
  const cards=qa('[data-card]'), names=cards.map(a=>q('strong',a).textContent);
  const count=q('[data-gallery-count]'), dest=q('[data-gallery-link]');
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const pointer=matchMedia('(hover:hover) and (pointer:fine)');
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  let current=-1,scrollQueued=false;
  function renderGallery(){
    gallery.classList.toggle('is-scroll-gallery',motion.matches);
    if(!motion.matches){
      cards.forEach((a,i)=>{a.removeAttribute('data-active');a.removeAttribute('aria-hidden');a.removeAttribute('tabindex')});
      count.textContent='09 PROJECTS';
      current=-1;return;
    }
    const rect=gallery.getBoundingClientRect(), pin=q('.gallery-pin',gallery);
    const sticky=parseFloat(getComputedStyle(pin).top)||0;
    const span=Math.max(1,gallery.offsetHeight-pin.offsetHeight);
    const progress=clamp((sticky-rect.top)/span,0,1);
    const pos=progress*(cards.length-1), active=Math.round(pos);
    const w=stage.clientWidth, spacing=w*(w<560?.26:.152);
    const fan=(1-clamp((sticky-rect.top+innerHeight*.16)/(innerHeight*.16),0,1))*.75;
    cards.forEach((a,i)=>{
      let x=i-pos;
      if(x>cards.length/2)x-=cards.length;
      if(x<-cards.length/2)x+=cards.length;
      const d=Math.abs(x), v=Math.sign(x), front=Math.max(0,1-d), selected=i===active;
      const vars={dx:x*spacing,dy:d*4-15*front-16*fan*(1-d*.19),dz:58*front+d*7,ry:v*(23+Math.min(d,4)*5)*(1-front)*(1-fan*.45),rz:x*8*fan,size:.76+Math.min(4,d)*.085+front*.37,op:clamp(4.4-d,0,1),order:20-Math.round(d*3)};
      for(const [k,val] of Object.entries(vars))a.style.setProperty('--'+k,val);
      a.toggleAttribute('data-active',selected);
      if(a!==document.activeElement){a.tabIndex=selected?0:-1;a.setAttribute('aria-hidden',selected?'false':'true');}
    });
    if(active!==current){
      current=active;
      count.textContent=String(active+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
      dest.href=cards[active].getAttribute('href');
      dest.firstChild.nodeValue=names[active]+' ';
    }
  }
  motion.addEventListener('change',renderGallery);
  const wrap=q('.venom-wrap'),cta=q('.venom-cta'),web=q('.venom-thread'),hero=q('.hero');
  const ns='http://www.w3.org/2000/svg';
  const set=(node,attrs)=>{for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));};
  const make=(tag,cls,parent=web)=>{const n=document.createElementNS(ns,tag);if(cls)n.setAttribute('class',cls);parent.append(n);return n};
  const defs=make('defs'),resin=make('linearGradient',null,defs);
  set(resin,{id:'field-resin',x1:'6%',y1:'8%',x2:'90%',y2:'98%'});
  [[0,'#08090b'],[.2,'#303337'],[.38,'#090a0c'],[1,'#020304']].forEach(([offset,color])=>set(make('stop',null,resin),{offset,'stop-color':color}));
  const base=make('path','resin-membrane');
  const strands=Array.from({length:7},()=>({body:make('path','resin-limb'),shine:make('path','resin-shine')}));
  const drops=Array.from({length:8},()=>make('ellipse','resin-drop'));
  const liquidCursor=make('path','resin-arrow');
  const rim=make('path','resin-arrow-light');
  let mouse=null,frame=0,fx=0,fy=0,charge=0,grip=0,mx=0,my=0,press=null,release=null,heldClick=false;
  let last=0;
  const mix=(a,b,t)=>a+(b-a)*t, ease=t=>1-Math.pow(1-t,3);
  const cap=(v,min,max)=>Math.max(min,Math.min(max,v));
  const pair=(x,y)=>x.toFixed(1)+' '+y.toFixed(1);
  const nowMs=()=>performance.now();
  const clearNative=()=>{wrap.classList.remove('ink-captured');hero.classList.remove('ink-cursor-override');};
  function ribbon(a,b,bend,width){
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
    const n=(x,y,o)=>pair(x+nx*o,y+ny*o);
    const c1={x:a.x+dx*.23,y:a.y+dy*.23},c2={x:a.x+dx*.76,y:a.y+dy*.76};
    return {
      shape:'M '+n(a.x,a.y,width*.65)+' C '+n(c1.x,c1.y,bend+width*.52)+' '+n(c2.x,c2.y,bend*.66+width*.21)+' '+n(b.x,b.y,0)+' C '+n(c2.x,c2.y,bend*.66-width*.29)+' '+n(c1.x,c1.y,bend-width*.38)+' '+n(a.x,a.y,-width*.46)+'Z',
      shine:'M '+n(a.x,a.y,width*.12)+' C '+n(c1.x,c1.y,bend+width*.17)+' '+n(c2.x,c2.y,bend*.66+width*.05)+' '+n(a.x+dx*.93,a.y+dy*.93,0)
    };
  }
  function draw(now){
    frame=0;
    const f=cap((now-(last||now-16))/16,0.6,2.2);last=now;
    const r=wrap.getBoundingClientRect(),w=r.width,h=r.height;
    const eligible=Boolean(mouse&&motion.matches&&pointer.matches&&!document.documentElement.dataset.canvasIntro);
    const x=eligible?mouse.x-r.left:w/2,y=eligible?mouse.y-r.top:h/2;
    const near=Math.hypot(x-cap(x,0,w),y-cap(y,0,h));
    const target=eligible?ease(cap(1-near/134,0,1)):0;
    const smoothing=(n,t,s)=>mix(n,t,1-Math.pow(1-s,f));
    charge=smoothing(charge,target,.19);
    const wantsGrip=eligible&&(near<52||(grip>.08&&near<104));
    grip=smoothing(grip,wantsGrip?1:0,wantsGrip?.21:.15);
    const bite=press?ease(cap((now-press.time)/360,0,1)):0;
    const rebound=release?cap((now-release.time)/430,0,1):1;
    const snap=release&&rebound<1;
    if(rebound===1)release=null;
    const tx=target*cap((x-w*.5)*.19,-20,20)*(1-bite*.49),ty=target*cap((y-h*.5)*.21,-11,11)*(1-bite*.49);
    mx=smoothing(mx,tx,.19);my=smoothing(my,ty,.19);
    cta.style.setProperty('--mx',mx.toFixed(2)+'px');cta.style.setProperty('--my',my.toFixed(2)+'px');
    cta.style.setProperty('--bite',String(1-bite*.13));
    const cx=w*.5+mx,cy=h*.5+my,dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
    const wx=fx+(x-fx)*.22, wy=fy+(y-fy)*.22;
    fx=eligible?wx:cx;fy=eligible?wy:cy;
    const tail={x:cap(cx+ux*w*.48,mx+8,mx+w-8),y:cap(cy+uy*h*.47,my+6,my+h-6)};
    const phase=now*.0065;
    const visible=charge>.014||snap;
    const coating=eligible&&grip>.5&&!snap;
    const eject=eligible&&snap&&rebound<.43;
    wrap.classList.toggle('ink-in-play',charge>.16);
    wrap.classList.toggle('is-latched',charge>.16);
    wrap.classList.toggle('ink-captured',coating||eject);
    hero.classList.toggle('ink-cursor-override',coating||eject);
    wrap.classList.toggle('ink-holding',bite>.05);
    web.style.opacity=visible?'1':'0';
    if(visible){
      const cx2=mix(x,cx,bite*.88),cy2=mix(y,cy,bite*.88);
      const neckAim=snap&&rebound<.43?{x:mix(cx,release.x,ease(rebound/.43)),y:mix(cy,release.y,ease(rebound/.43))}:{x:mix(tail.x,cx2,Math.max(.12,charge)),y:mix(tail.y,cy2,Math.max(.12,charge))};
      alphaFor(base,charge*.8);
      set(base,{d:'M '+pair(tail.x-15,tail.y-6)+' Q '+pair(tail.x-22*uy,tail.y+22*ux)+' '+pair(tail.x+ux*16,tail.y+uy*16)+' Q '+pair(tail.x+26*uy,tail.y-26*ux)+' '+pair(tail.x+15,tail.y-6)+' Z'});
      strands.forEach(({body,shine},i)=>{
        const slot=i-3,s=slot*(i===3?0:4.8),anchor={x:cap(tail.x-uy*s,mx+4,mx+w-4),y:cap(tail.y+ux*s,my+4,my+h-4)};
        const loosen=(1-grip)*slot*4;
        const p={x:neckAim.x-uy*loosen,y:neckAim.y+ux*loosen};
        const lag=cap(Math.hypot(fx-x,fy-y)*.15,0,16);
        const bend=(slot*6.7+Math.sin(phase+i*1.49)*4+lag*.3)*charge;
        const width=(i===3?10.3:i===2||i===4?4.5:1.9)*charge*(snap?Math.max(.18,1-rebound):1);
        const z=ribbon(anchor,p,bend,width);
        const level=snap?(rebound<.43?1-rebound:0):charge*(i===3?.99:.77);
        set(body,{d:z.shape,opacity:level});
        set(shine,{d:z.shine,opacity:level*(i===3?.48:.29)});
      });
      const shape='M0 0 Q -.8 -1 1.4 .7 L 13.6 8.7 Q 16.5 11 13 11.5 L 9.1 11.8 L 11.6 18.8 Q 12.1 21.3 9.3 21.1 L 5.6 13.3 L 2.2 16.1 Q -.4 18.1 -.6 14.2Z';
      const ax=eject?neckAim.x:cx2,ay=eject?neckAim.y:cy2;
      const ratio=eject?ease(rebound/.43):Math.max(.03,grip*(1-bite*.84));
      set(liquidCursor,{d:shape,transform:'translate('+pair(ax,ay)+') scale('+ratio.toFixed(3)+')',opacity:coating?(1-bite*.5):eject?1:0});
      set(rim,{d:'M 1 1 Q 2 9 2 13 M 2 1 L 12 8',transform:'translate('+pair(cx2,cy2)+') scale('+Math.max(.03,grip*(1-bite*.84)).toFixed(3)+')',opacity:coating?(1-bite):0});
      drops.forEach((node,i)=>{
        const a=i/8*Math.PI*2,k=snap?rebound:0;
        const stretch=release?Math.hypot(release.x-cx,release.y-cy):0;
        const seed={x:snap?mix(cx,release.x,.75):neckAim.x,y:snap?mix(cy,release.y,.75):neckAim.y};
        const off=k*(20+(i%4)*6+stretch*.12);
        set(node,{cx:seed.x+Math.cos(a)*off,cy:seed.y+Math.sin(a)*off+k*k*50,rx:2.9*(1-k)+.65,ry:1.7*(1-k)+.7+k*1.8,opacity:snap?(1-k)*.92:0});
      });
    }
    if(target>.007||charge>.014||Math.abs(mx)+Math.abs(my)>.05||snap){frame=requestAnimationFrame(draw);}
    else{last=0;charge=0;grip=0;mx=0;my=0;clearNative();cta.style.removeProperty('--mx');cta.style.removeProperty('--my');}
  }
  function alphaFor(n,x){n.setAttribute('opacity',String(x));}
  function cue(){if(!frame)frame=requestAnimationFrame(draw);}
  function dismiss(){mouse=null;press=null;release=null;heldClick=false;clearNative();cue();}
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY};cue();}},{passive:true});
  document.addEventListener('pointerleave',dismiss);hero.addEventListener('pointerleave',dismiss);addEventListener('blur',dismiss);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)dismiss();});
  cta.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&motion.matches&&pointer.matches&&e.button===0){press={time:nowMs()};heldClick=false;cue();}
  });
  addEventListener('pointerup',e=>{
    if(!press)return;
    const lasting=nowMs()-press.time;
    if(lasting>=170){
      const r=wrap.getBoundingClientRect();
      release={time:nowMs(),x:e.clientX-r.left,y:e.clientY-r.top};heldClick=cta.contains(e.target);
    }
    press=null;cue();
  },{passive:true});
  cta.addEventListener('click',e=>{
    if(!heldClick||!e.detail||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    heldClick=false;e.preventDefault();
    setTimeout(()=>{location.hash='work';},390);
  });
  addEventListener('pointercancel',dismiss,{passive:true});motion.addEventListener('change',dismiss);pointer.addEventListener('change',dismiss);
  function filter(label,update=true){
    let visible=0;
    qa('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===label?'true':'false'));
    qa('.build').forEach(c=>{c.hidden=label!=='all'&&!c.dataset.cat.split(' ').includes(label);if(!c.hidden)visible++});
    if(update)q('[data-filter-status]').textContent=visible+' projects shown';
  }
  qa('[data-filter]').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));
  function revealHidden(hash){
    if(!/^#[A-Za-z][\w-]*$/.test(hash))return false;
    const found=document.getElementById(hash.slice(1));
    if(found?.hidden){filter('all');return true}
    return false;
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');if(a)revealHidden(a.getAttribute('href'));
  });
  addEventListener('hashchange',()=>{if(revealHidden(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView()});
  const nav=qa('.rail nav a'), navTargets=nav.map(a=>document.getElementById(a.hash.substring(1))).filter(Boolean);
  function onScroll(){
    scrollQueued=false;
    const root=document.documentElement,max=root.scrollHeight-innerHeight;
    root.style.setProperty('--reading',String(max>0?scrollY/max:0));
    let active=navTargets[0], edge=-Infinity;
    navTargets.forEach(s=>{const t=s.getBoundingClientRect().top;if(t<130&&t>edge){edge=t;active=s}});
    nav.forEach(a=>{if(a.hash==='#'+active?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
    renderGallery();
    if(mouse)cue();
  }
  addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(onScroll)}},{passive:true});
  addEventListener('resize',onScroll,{passive:true});
  if('IntersectionObserver' in window){
    const seen=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal-in');seen.unobserve(e.target)}}),{threshold:.13});
    qa('[data-reveal]').forEach(e=>seen.observe(e));
  }
  onScroll();
})();
