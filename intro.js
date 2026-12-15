(() => {
  const root=document.documentElement, state=root.dataset;
  if(state.canvasIntro!=='pending'&&state.canvasIntro!=='armed')return;
  const manual=Object.hasOwn(state,'canvasManual');
  const key='fieldNotesCanvasSeen', q=(s)=>document.querySelector(s), all=(s)=>[...document.querySelectorAll(s)];
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  let stage, skip, raf=0, watchdog=0, ended=false;
  const remove=[], altered=[];
  const DURATION=5000;
  const clamp=(x)=>Math.max(0,Math.min(1,x));
  const u=(t,a,b)=>clamp((t-a)/(b-a));
  const smooth=(x)=>x*x*(3-2*x);
  const ease=(x)=>1-Math.pow(1-x,3);
  const mix=(a,b,k)=>a+(b-a)*k;
  const pt=(x,y)=>({x,y});
  const plus=(p,x,y)=>pt(p.x+x,p.y+y);
  const arc=(a,b,k,bow=0)=>{k=smooth(k);return pt(mix(a.x,b.x,k),mix(a.y,b.y,k)-Math.sin(Math.PI*k)*bow)};
  const rect=(n)=>n.getBoundingClientRect();
  const xy=(n,p)=>{n.style.transform='translate3d('+p.x+'px,'+p.y+'px,0)'};
  const alpha=(n,a)=>{n.style.opacity=String(clamp(a));};
  const paint=(n,a,x=0,y=0)=>{if(!n)return;alpha(n,a);n.style.translate=x+'px '+y+'px';};
  const at=(r,x,y)=>pt(r.left+r.width*x,r.top+r.height*y);
  function listen(n,event,fn,options){n.addEventListener(event,fn,options);remove.push(()=>n.removeEventListener(event,fn,options));}
  function own(n,...names){if(n)for(const prop of names)altered.push([n,prop,n.style.getPropertyValue(prop),n.style.getPropertyPriority(prop)]);}
  function end(e){
    if(ended)return;
    ended=true;
    const focus=document.activeElement===skip||(e?.type==='click'&&e.currentTarget===skip);
    delete state.canvasIntro;
    delete state.canvasManual;
    cancelAnimationFrame(raf);clearTimeout(watchdog);
    for(const [n,k,v,p] of altered){if(v)n.style.setProperty(k,v,p);else n.style.removeProperty(k);}
    for(const cleanup of remove)cleanup();
    stage?.remove();skip?.remove();
    if(focus)q('.brand')?.focus({preventScroll:true});
  }
  function layer(cls){
    const n=document.createElement('div');n.className=cls;stage.append(n);return n;
  }
  const ns='http://www.w3.org/2000/svg';
  function svg(tag){return document.createElementNS(ns,tag);}
  function attrs(n,values){for(const [k,v] of Object.entries(values))n.setAttribute(k,String(v));}
  function frame(color){
    const n=svg('svg'),r=svg('rect'),handles=[];
    n.setAttribute('class','canvas-frame crew-frame');
    n.style.setProperty('--guide',color);
    r.setAttribute('class','canvas-guide');n.append(r);
    for(let i=0;i<4;i++){const h=svg('rect');attrs(h,{class:'canvas-handle',width:6,height:6,rx:1});n.append(h);handles.push(h);}
    stage.append(n);return {n,r,handles};
  }
  function box(f,p,w,h,a){
    xy(f.n,p);alpha(f.n,a);
    attrs(f.n,{width:Math.max(1,w),height:Math.max(1,h)});
    attrs(f.r,{x:.5,y:.5,width:Math.max(0,w-1),height:Math.max(0,h-1),rx:1});
    [[0,0],[w,0],[0,h],[w,h]].forEach(([x,y],i)=>attrs(f.handles[i],{x:x-3,y:y-3}));
  }
  const icons={
    arrow:'<path d="M3 2.5 18.1 15l-6.2.4 2.6 6-3.5 1.5-2.6-6L3 21Z" fill="#20222a" stroke="#fff" stroke-width="1.45" stroke-linejoin="round"/>',
    grab:'<path d="M7 12V6.6a1.5 1.5 0 0 1 3 0v3.7-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v4-1.4a1.5 1.5 0 0 1 3 0v6.5c0 3.2-2 5.4-5.4 5.4H12a5.5 5.5 0 0 1-4.5-2.5L4 13.2a1.55 1.55 0 0 1 2.5-1.8l2.2 2.3" fill="#fff" stroke="#20222a" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    resize:'<path d="M5.5 5.5h5m-5 0v5m0-5 13 13m0 0h-5m5 0v-5" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><path d="M5.5 5.5h5m-5 0v5m0-5 13 13m0 0h-5m5 0v-5" fill="none" stroke="#20222a" stroke-width="1.7" stroke-linecap="round"/>',
    type:'<path d="M7 4h3.3l1.7 2 1.7-2H17M7 20h3.3l1.7-2 1.7 2H17M12 6v12" fill="none" stroke="#fff" stroke-width="3.8" stroke-linecap="round"/><path d="M7 4h3.3l1.7 2 1.7-2H17M7 20h3.3l1.7-2 1.7 2H17M12 6v12" fill="none" stroke="#20222a" stroke-width="1.6" stroke-linecap="round"/>'
  };
  const hotspots={arrow:[3,3],grab:[11,11],resize:[12,12],type:[12,12]};
  function worker(name,color,ink){
    const n=layer('canvas-pointer crew-pointer'),role=document.createElement('span'),glyph=svg('svg');
    attrs(glyph,{viewBox:'0 0 24 24',width:23,height:23});
    n.style.setProperty('--role',color);n.style.setProperty('--role-ink',ink);
    role.className='crew-label';role.textContent=name;n.append(glyph,role);
    return {n,glyph,mode:''};
  }
  function act(w,p,mode,a){
    if(mode!==w.mode){w.mode=mode;w.glyph.innerHTML=icons[mode];w.n.dataset.mode=mode;}
    const [x,y]=hotspots[mode];xy(w.n,plus(p,-x,-y));alpha(w.n,a);
  }
  function ping(n,p,t,start,color){
    const k=u(t,start,start+300);xy(n,plus(p,-9,-9));
    n.style.scale=String(mix(.48,1.35,k));n.style.borderColor=color;
    alpha(n,t<start?0:(1-k)*.94);
  }
  function carry(node,className){
    const dst=layer(className);
    const span=document.createElement('span');span.className=node.className;
    if(node.matches('a')){for(const child of node.childNodes)span.append(child.cloneNode(true));}else span.textContent=node.textContent;
    dst.append(span);return {dst,span};
  }
  function start(){
    if((state.canvasIntro!=='pending'&&state.canvasIntro!=='armed')||document.hidden||(!manual&&(mq.matches||location.hash||scrollY>4))){end();return;}
    if(manual){
      const url=new URL(location.href);
      url.searchParams.delete('replay');
      if(url.hash)url.hash='';
      try{history.replaceState(history.state,'',url)}catch(_){}
      if(scrollY>4)window.scrollTo({top:0,behavior:'instant'});
    }
    const nav=q('.rail'), name=q('.nameplate'), title=q('#name'), line=q('.hero-line'), button=q('.venom-wrap'), link=q('.venom-cta');
    if(!nav||!name||!title||!line||!button||!link){end();return;}
    state.canvasIntro='active';state.canvasDidRun='';
    const W=document.documentElement.clientWidth,H=innerHeight;
    const navR=rect(nav),nameR=rect(name),titleR=rect(title),buttonR=rect(button);
    const featured=q('.plate[data-active]'), candidate=featured&&rect(featured);
    const cover=Boolean(candidate&&candidate.top>=0&&candidate.bottom<H-32);
    const stickers=all('.hero .sticker');
    const media=cover?featured:stickers.find((n)=>{const r=rect(n);return r.left>3&&r.right<W-3&&r.top>85&&r.bottom<H-55;});
    const mr=media&&rect(media);
    const rest=[q('.hero-edge'),q('.gallery-heading'),q('.gallery-caption')].filter(Boolean);
    const plates=all('.plate');
    for(const n of [nav,name,title,line,button,q('.hello'),...rest,...stickers,...plates])own(n,'opacity','translate','clip-path','scale');
    stage=document.createElement('div');stage.className='canvas-overlay canvas-crew';stage.setAttribute('aria-hidden','true');document.body.append(stage);
    skip=document.createElement('button');skip.type='button';skip.className='canvas-skip';skip.textContent='Skip intro';document.body.prepend(skip);
    listen(skip,'click',end);
    listen(window,'keydown',e=>{if(e.key==='Escape')end(e)});
    listen(window,'focusin',e=>{if(e.target!==skip)end(e)});
    const mountedScroll=window.scrollY;
    listen(window,'scroll',()=>{if(Math.abs(window.scrollY-mountedScroll)>4)end()},{passive:true});listen(window,'wheel',end,{passive:true,once:true});
    listen(window,'touchmove',end,{passive:true,once:true});listen(window,'hashchange',end);
    listen(window,'pagehide',end);listen(window,'resize',end);listen(document,'visibilitychange',()=>{if(document.hidden)end();});
    listen(mq,'change',e=>{if(e.matches&&!manual)end()});
    const f1=frame('#0d99ff'),f2=frame('#9747ff'),f3=frame('#14ae5c');
    const ghost=layer('canvas-ghost crew-media');
    const caret=layer('canvas-caret');
    const rings=[layer('canvas-click'),layer('canvas-click'),layer('canvas-click')];
    const cargo=carry(link,'crew-cargo');
    cargo.dst.style.width=buttonR.width+'px';
    const blue=worker('UI Designer','#0d99ff','#0b2945'),purple=worker('Motion','#9747ff','#fff'),green=worker('Product','#14ae5c','#0f2c20');
    const navPick=at(navR,.24,.65), navSeed=plus(navPick,0,-62);
    const editStart=at(titleR,.02,.54), editStop=at(titleR,.97,.54);
    const blueStart=pt(-45,navPick.y+119), blueExit=pt(W+48,Math.max(25,editStop.y-106));
    const mediaStart=mr?pt(mr.left+15,mr.top+15):pt(W+80,H*.63);
    const mediaFinal=mr?pt(mr.right,mr.bottom):mediaStart;
    const mediaCenter=mr?at(mr,.52,.52):mediaStart;
    const purpleStart=pt(W+52,Math.min(H-80,mediaStart.y+88));
    const purpleExit=pt(W+56,Math.max(25,mediaCenter.y-70));
    const ctaStart=pt(W-62,H+30), ctaDrop=at(buttonR,.83,.53);
    const greenExit=pt(W+55,Math.min(H+40,ctaDrop.y+108));
    const stickerTasks=stickers.filter(n=>n!==media);
    const greenTargets=stickerTasks.slice(0,2).map(n=>at(rect(n),.78,.48));
    const begin=performance.now();
    try{sessionStorage.setItem(key,'1')}catch(_){}
    watchdog=setTimeout(end,DURATION+160);
    function draw(now){
      if(ended)return;
      const t=now-begin;
      if(t>=DURATION){end();return;}
      try{
        const exit=1-u(t,4450,4999);
        const navDY=-62*(1-smooth(u(t,520,1240)));
        paint(nav,ease(u(t,430,760)),0,navDY);
        const typography=u(t,1670,2460), revealed=Math.floor(typography*22)/22;
        paint(name,ease(u(t,1440,1680)));
        title.style.clipPath='inset(-3px '+(100*(1-revealed))+'% -3px -3px)';
        paint(line,smooth(u(t,2140,2620)),0,11*(1-smooth(u(t,2140,2620))));
        paint(q('.hello'),ease(u(t,2240,2560)),0,8*(1-ease(u(t,2240,2560))));
        const bp=t<520?arc(blueStart,navSeed,u(t,100,520),24):
          t<1240?plus(navPick,0,navDY):
          t<1660?arc(navPick,editStart,u(t,1320,1660),34):
          t<2450?pt(mix(editStart.x,editStop.x,revealed),editStart.y):
          arc(editStop,blueExit,u(t,4080,4980),61);
        const bm=t>=510&&t<1250?'grab':t>=1640&&t<2530?'type':'arrow';
        act(blue,bp,bm,u(t,120,335)*exit);
        if(t<1390)box(f1,pt(navR.left,navR.top+navDY),navR.width,navR.height,u(t,450,535)*(1-u(t,1250,1390)));
        else box(f1,pt(nameR.left,nameR.top),nameR.width,nameR.height,u(t,1470,1640)*(1-u(t,2600,2940)));
        xy(caret,plus(bp,-.75,-12));
        alpha(caret,t>1660&&t<2500&&(t<2390||Math.floor(t/105)%2===0)?1:0);
        ping(rings[0],t<1300?navSeed:editStart,t,t<1300?512:1650,'#0d99ff');

        if(mr){
          const grow=smooth(u(t,1070,2090)), mw=mix(15,mr.width,grow),mh=mix(15,mr.height,grow);
          const hh=pt(mr.left+mw,mr.top+mh);
          const mp=t<1070?arc(purpleStart,mediaStart,u(t,540,1070),29):
            t<2090?hh:t<2600?arc(mediaFinal,mediaCenter,u(t,2170,2600),14):
            arc(mediaCenter,purpleExit,u(t,3660,4870),36);
          act(purple,mp,t>=1060&&t<2120?'resize':t>=2480&&t<2720?'grab':'arrow',u(t,590,805)*exit);
          const selection=u(t,1020,1130)*(1-u(t,2880,3280));
          box(f2,pt(mr.left,mr.top),mw,mh,selection);
          xy(ghost,pt(mr.left,mr.top));ghost.style.width=mw+'px';ghost.style.height=mh+'px';
          alpha(ghost,u(t,1020,1190)*(1-u(t,2640,3030)));
          paint(media,ease(u(t,2630,3060)));
          ping(rings[1],t<2300?mediaStart:mediaCenter,t,t<2300?1060:2630,'#9747ff');
        }else{alpha(purple.n,0);alpha(f2.n,0);alpha(ghost,0);alpha(rings[1],0);}

        const gp=t<3210?arc(ctaStart,ctaDrop,u(t,2190,3210),66):
          !greenTargets.length?arc(ctaDrop,greenExit,u(t,4080,4990),22):
          t<3690?arc(ctaDrop,greenTargets[0],u(t,3340,3690),15):
          greenTargets.length===1?arc(greenTargets[0],greenExit,u(t,4140,4980),20):
          t<4140?arc(greenTargets[0],greenTargets[1],u(t,3750,4140),15):arc(greenTargets[1],greenExit,u(t,4270,4980),20);
        act(green,gp,t<3230?'grab':'arrow',u(t,2200,2420)*exit);
        const carried=plus(gp,-buttonR.width*.83,-buttonR.height*.53);
        xy(cargo.dst,carried);alpha(cargo.dst,u(t,2210,2460)*(1-u(t,3200,3315)));
        box(f3,carried,buttonR.width,buttonR.height,u(t,2270,2470)*(1-u(t,3250,3490)));
        const land=u(t,3200,3500);
        paint(button,ease(land),0,-4*Math.sin(land*Math.PI));
        ping(rings[2],t<3490?ctaDrop:t<3950?(greenTargets[0]||ctaDrop):(greenTargets[1]||ctaDrop),t,t<3490?3210:t<3950?3690:4140,'#14ae5c');
        stickerTasks.forEach((n,i)=>{const delay=[3650,4110,3800,3960][i]||3980;const k=ease(u(t,delay,delay+325));paint(n,k,6*(1-k),-8*(1-k));});
        rest.forEach(n=>paint(n,smooth(u(t,3720,4410))));
        plates.forEach((n,i)=>{if(n!==media){const v=parseFloat(n.style.getPropertyValue('--op'));paint(n,smooth(u(t,3760+(i%3)*65,4520))*(Number.isFinite(v)?v:1));}});
        if(t>=4520){stage.style.opacity=String(1-u(t,4520,5000));}
        raf=requestAnimationFrame(draw);
      }catch(_){end();}
    }
    draw(begin);
  }
  const queue=()=>{try{requestAnimationFrame(()=>{try{start()}catch(_){end()}})}catch(_){end()}};
  if(manual&&document.hidden){
    const onVisible=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',onVisible);queue();}};
    listen(document,'visibilitychange',onVisible);
  }else queue();
})();
