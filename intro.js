(() => {
  const root=document.documentElement, state=root.dataset;
  if(state.canvasIntro!=='pending')return;
  const key='fieldNotesCanvasSeen', q=(sel)=>document.querySelector(sel), all=(sel)=>[...document.querySelectorAll(sel)];
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const ease='cubic-bezier(.22,1,.36,1)', animations=[], cleanup=[];
  let stage,skip,frameId=0,deadline=0,completed=false;
  const finish=(e)=>{
    if(completed)return;
    completed=true;
    const returnFocus=e?.type==='click'&&e.currentTarget===skip || document.activeElement===skip;
    delete state.canvasIntro;
    cancelAnimationFrame(frameId);
    clearTimeout(deadline);
    for(const a of animations)a.cancel();
    for(const off of cleanup)off();
    stage?.remove();skip?.remove();
    if(returnFocus)q('.brand')?.focus({preventScroll:true});
  };
  const listen=(el,event,handler,options)=>{
    el.addEventListener(event,handler,options);
    cleanup.push(()=>el.removeEventListener(event,handler,options));
  };
  const clamp=(v)=>Math.max(0,Math.min(1,v));
  const frac=(t,a,b)=>clamp((t-a)/(b-a));
  const soft=(u)=>u*u*(3-2*u);
  const lerp=(a,b,u)=>a+(b-a)*u;
  // Shared cue map: give placement, type, and artwork their own reading time.
  const cues=[[0,0],[150,310],[650,1380],[1250,2670],[1900,4330],[2200,5000]];
  const DUR=cues.at(-1)[1];
  function remap(t,from,to){
    for(let i=1;i<cues.length;i++){
      if(t<=cues[i][from])return lerp(cues[i-1][to],cues[i][to],frac(t,cues[i-1][from],cues[i][from]));
    }
    return cues.at(-1)[to];
  }
  const clock=(cue)=>remap(cue,0,1), choreo=(elapsed)=>remap(elapsed,1,0);
  const point=(x,y)=>({x,y});
  const path=(a,b,u,arc=0)=>{u=soft(u);return point(lerp(a.x,b.x,u),lerp(a.y,b.y,u)-Math.sin(Math.PI*u)*arc)};
  const rect=(node)=>node.getBoundingClientRect();
  const move=(el,p)=>{el.style.transform='translate3d('+p.x+'px,'+p.y+'px,0)'};
  const fade=(el,value)=>{el.style.opacity=String(clamp(value))};
  function el(cls){
    const n=document.createElement('div');n.className=cls;stage.append(n);return n;
  }
  function frame(){
    const ns='http://www.w3.org/2000/svg', n=document.createElementNS(ns,'svg');
    n.setAttribute('class','canvas-frame');
    const guide=document.createElementNS(ns,'rect'); guide.setAttribute('class','canvas-guide');n.append(guide);
    const handles=[];
    for(let i=0;i<4;i++){
      const h=document.createElementNS(ns,'rect');h.setAttribute('class','canvas-handle');h.setAttribute('width','6');h.setAttribute('height','6');n.append(h);handles.push(h);
    }
    stage.append(n);return {n,guide,handles};
  }
  function draw(f,x,y,w,h,alpha){
    move(f.n,point(x,y));fade(f.n,alpha);
    f.n.setAttribute('width',String(Math.max(w,1)));f.n.setAttribute('height',String(Math.max(h,1)));
    for(const [k,v] of Object.entries({x:.5,y:.5,width:Math.max(w-1,0),height:Math.max(h-1,0)}))f.guide.setAttribute(k,String(v));
    const corners=[[0,0],[w,0],[0,h],[w,h]];
    f.handles.forEach((n,i)=>{n.setAttribute('x',String(corners[i][0]-3));n.setAttribute('y',String(corners[i][1]-3));});
  }
  function cursor(name,color,ink){
    const n=el('canvas-pointer');
    n.style.setProperty('--role',color);if(ink)n.style.setProperty('--role-ink',ink);
    n.innerHTML='<svg viewBox="0 0 22 26" xmlns="http://www.w3.org/2000/svg"><path d="M1.9 1.9 20 13.6l-8 .9-4.4 8.2Z" fill="'+color+'" stroke="white" stroke-width="1.45" stroke-linejoin="round"/></svg><span>'+name+'</span>';
    return n;
  }
  function reveal(node,delay,duration,from,to,easing=ease){
    if(!node)return;
    animations.push(node.animate([from,to],{duration:clock(delay+duration)-clock(delay),delay:clock(delay),easing,fill:'both'}));
  }
  function run(){
    if(state.canvasIntro!=='pending'||mq.matches||location.hash||scrollY>4||document.hidden){finish();return;}
    const nav=q('.rail'), name=q('.nameplate'), line=q('.hero-line'), button=q('.venom-wrap');
    if(!nav||!name||!line||!button){finish();return;}
    state.canvasIntro='active';state.canvasDidRun='';
    const navBox=rect(nav), nameBox=rect(name), ctaBox=rect(button);
    const W=document.documentElement.clientWidth,H=innerHeight;
    const plate=q('.plate[data-active]'), plateRect=plate&&rect(plate);
    const coverInView=plateRect&&plateRect.top>0&&plateRect.top+Math.min(plateRect.height,100)<H-12;
    const media=coverInView?plate:(W>=700?q('.sticker-a'):null);
    const plateBox=media&&rect(media),showMedia=Boolean(plateBox);
    const maxX=W-105;
    const blueStart=point(-110,30), purpleStart=point(W+46,H*.63), greenStart=point(W+12,H+28);
    const navTip=point(Math.min(maxX,navBox.left+Math.min(185,navBox.width*.28)),navBox.top+7);
    const nameTip=point(Math.min(maxX,nameBox.right-18),nameBox.bottom-10);
    const buttonTip=point(Math.min(maxX,ctaBox.right-5),ctaBox.top+6);
    const mStart=showMedia?point(plateBox.left+20,plateBox.top+20):null;
    const mHandle=showMedia?point(plateBox.right,plateBox.bottom):null;
    stage=document.createElement('div');stage.className='canvas-overlay';stage.setAttribute('aria-hidden','true');document.body.append(stage);
    skip=document.createElement('button');skip.type='button';skip.className='canvas-skip';skip.textContent='Skip intro';
    document.body.prepend(skip);
    listen(skip,'click',finish);
    listen(window,'keydown',e=>{if(e.key==='Escape')finish(e)});
    listen(window,'focusin',e=>{if(e.target!==skip)finish(e)});
    listen(window,'scroll',finish,{passive:true,once:true});
    listen(window,'wheel',finish,{passive:true,once:true});
    listen(window,'touchmove',finish,{passive:true,once:true});
    listen(window,'hashchange',finish);
    listen(window,'pagehide',finish);
    listen(window,'resize',finish);
    listen(document,'visibilitychange',()=>{if(document.hidden)finish()});
    listen(mq,'change',e=>{if(e.matches)finish()});
    const blue=cursor('UI Designer','#0D99FF','#102442');
    const purple=showMedia?cursor('Motion','#9747FF'):null;
    const green=cursor('Product','#14AE5C','#10251b');
    const blueBox=frame(), purpleBox=showMedia?frame():null, greenBox=frame();
    const ghost=showMedia?el('canvas-ghost'):null, caret=el('canvas-caret'), click=el('canvas-click');
    const colorVanish=(t,a,b)=>1-frac(t,a,b);
    const animFrom={opacity:0,transform:'translate3d(0,22px,0)'};
    const animTo={opacity:1,transform:'translate3d(0,0,0)'};
    reveal(nav,148,435,{opacity:.22,transform:'translate3d(0,-60px,0)'},animTo);
    reveal(q('.hello'),590,305,animFrom,animTo);
    reveal(name,650,560,{opacity:0,clipPath:'inset(100% -12px -12px -12px)',translate:'0 18px'},{opacity:1,clipPath:'inset(-12px -12px -12px -12px)',translate:'0 0'});
    reveal(line,730,480,{opacity:0,clipPath:'inset(100% -4px -4px -4px)',translate:'0 15px'},{opacity:1,clipPath:'inset(-4px -4px -4px -4px)',translate:'0 0'});
    const tap=(n,delay)=>{if(n)animations.push(n.animate([
      {opacity:0,translate:'0 20px',scale:'.92'},
      {opacity:1,translate:'0 -4px',scale:'1.018',offset:.67},
      {opacity:1,translate:'0 0',scale:'1'}],{duration:clock(delay+440)-clock(delay),delay:clock(delay),easing:'cubic-bezier(.28,.77,.32,1)',fill:'both'}));};
    tap(button,1250);all('.sticker').forEach((n,i)=>tap(n,n===media?1250:1280+i*48));
    for(const n of [q('.hero-edge'),q('.gallery-heading'),q('.gallery-caption')])reveal(n,1440,410,{opacity:0},{opacity:1});
    all('.plate').forEach((n,i)=>reveal(n,n===plate?(coverInView?1250:1590):1480+(i%4)*30,350,{opacity:0},{opacity:n.style.getPropertyValue('--op')||1}));
    const t0=performance.now();
    try{sessionStorage.setItem(key,'1')}catch(_){}
    deadline=setTimeout(finish,DUR+160);
    function tick(now){
      if(completed)return;
      const elapsed=now-t0;
      if(elapsed>=DUR){finish();return;}
      const t=choreo(elapsed);
      try{
        const end=colorVanish(t,1860,2200);
        let b=t<555?path(blueStart,point(navTip.x,navTip.y-55),frac(t,85,325),25):
          t<650?path(navTip,nameTip,frac(t,555,650),20):
          t<1740?nameTip:path(nameTip,point(W+32,nameTip.y-100),frac(t,1740,2200),45);
        if(t>=325&&t<555)b=point(navTip.x,lerp(navTip.y-55,navTip.y,soft(frac(t,325,555))));
        move(blue,b);fade(blue,frac(t,85,190)*end);
        if(t<590){
          const r=rect(nav);draw(blueBox,r.left,r.top,r.width,r.height,frac(t,160,240)*colorVanish(t,542,590));
        }else draw(blueBox,nameBox.left,nameBox.top,nameBox.width,nameBox.height,frac(t,625,700)*colorVanish(t,1530,2140));
        move(caret,point(nameTip.x-14,nameTip.y-24));
        fade(caret,(t>=678&&t<1070&&Math.floor((t-678)/130)%2===0)?1:0);
        const ripple=frac(t,650,825);
        move(click,point(nameTip.x-10,nameTip.y-10));
        click.style.scale=String(.42+ripple*.85);fade(click,(t<650?0:1-ripple)*.9);
        if(showMedia){
          const expand=soft(frac(t,280,850)), w=lerp(20,plateBox.width,expand),h=lerp(20,plateBox.height,expand);
          let p=t<285?path(purpleStart,mStart,frac(t,140,285),30):point(plateBox.left+w,plateBox.top+h);
          if(t>920&&t<1250)p=path(mHandle,point(plateBox.left+plateBox.width*.55,plateBox.top+plateBox.height*.45),frac(t,920,1250),16);
          if(t>=1250)p=path(point(plateBox.left+plateBox.width*.55,plateBox.top+plateBox.height*.45),point(W+32,plateBox.top+20),frac(t,1650,2200),40);
          move(purple,p);fade(purple,frac(t,141,250)*end);
          move(ghost,point(plateBox.left,plateBox.top));ghost.style.width=w+'px';ghost.style.height=h+'px';fade(ghost,frac(t,230,315)*colorVanish(t,1250,1600));
          draw(purpleBox,plateBox.left,plateBox.top,w,h,frac(t,230,315)*colorVanish(t,1470,1810));
        }
        const g=t<1250?path(greenStart,buttonTip,frac(t,934,1250),54):
          path(buttonTip,point(W+36,buttonTip.y+90),frac(t,1680,2200),18);
        move(green,g);fade(green,frac(t,936,1060)*end);
        {const r=rect(button);draw(greenBox,r.left,r.top,r.width,r.height,frac(t,1205,1340)*colorVanish(t,1760,2130))}
        if(t>1900)stage.style.opacity=String(colorVanish(t,1900,2200));
        frameId=requestAnimationFrame(tick);
      }catch(_){finish();}
    }
    tick(t0);
  }
  try{
    requestAnimationFrame(()=>{try{run()}catch(_){finish()}});
  }catch(_){finish();}
})();
