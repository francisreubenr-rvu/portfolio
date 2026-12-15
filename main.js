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
  const wrap=q('.venom-wrap'), cta=q('.venom-cta'), web=q('.venom-thread');
  const paths=qa('path',web);
  let mouse=null,latchFrame=0,mx=0,my=0,phase=0;
  function animateLatch(){
    latchFrame=0;
    const box=wrap.getBoundingClientRect(), w=box.width,h=box.height;
    const x=mouse?mouse.x-box.left:w/2,y=mouse?mouse.y-box.top:h/2;
    const gap=Math.hypot(x-clamp(x,0,w),y-clamp(y,0,h));
    const strength=mouse&&motion.matches&&pointer.matches?clamp(1-gap/72,0,1):0;
    const tx=strength*clamp((x-w/2)*.23,-17,17),ty=strength*clamp((y-h/2)*.24,-13,13);
    mx+=(tx-mx)*.23;my+=(ty-my)*.23;
    cta.style.setProperty('--mx',mx+'px');cta.style.setProperty('--my',my+'px');
    const latched=gap>2&&strength>.015;
    wrap.classList.toggle('is-latched',latched);
    web.style.opacity=latched?String(Math.min(.96,.25+strength)):0;
    if(latched){
      phase+=.11;
      const px=clamp(x,mx+2,w+mx-2),py=clamp(y,my+2,h+my-2),len=Math.hypot(x-px,y-py)||1;
      const nx=-(y-py)/len,ny=(x-px)/len;
      paths.forEach((path,i)=>{
        const off=(i-1)*7,bend=Math.sin(phase+i*1.33)*(4+i*2)+off;
        const sx=px+nx*off,sy=py+ny*off;
        path.setAttribute('d','M '+sx+' '+sy+' C '+(sx+(x-sx)*.34+nx*bend)+' '+(sy+(y-sy)*.34+ny*bend)+' '+(sx+(x-sx)*.76-nx*bend)+' '+(sy+(y-sy)*.76-ny*bend)+' '+x+' '+y);
      });
    }
    if(latched||Math.abs(tx-mx)+Math.abs(ty-my)>.06)latchFrame=requestAnimationFrame(animateLatch);
  }
  function cueLatch(){if(!latchFrame)latchFrame=requestAnimationFrame(animateLatch);}
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mouse={x:e.clientX,y:e.clientY};cueLatch()},{passive:true});
  document.addEventListener('pointerleave',()=>{mouse=null;cueLatch()});
  addEventListener('blur',()=>{mouse=null;cueLatch()});
  motion.addEventListener('change',cueLatch);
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
    if(mouse)cueLatch();
  }
  addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(onScroll)}},{passive:true});
  addEventListener('resize',onScroll,{passive:true});
  if('IntersectionObserver' in window){
    const seen=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal-in');seen.unobserve(e.target)}}),{threshold:.13});
    qa('[data-reveal]').forEach(e=>seen.observe(e));
  }
  onScroll();
})();
