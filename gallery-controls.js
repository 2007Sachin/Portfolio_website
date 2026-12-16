(() => {
  "use strict";
  const gallery=document.querySelector(".gallery"),stage=document.querySelector("#gallery-stage"),canvas=document.querySelector("#gallery-canvas");
  const cards=Array.from(document.querySelectorAll(".station"));
  const jumps=Array.from(document.querySelectorAll("[data-jump]"));
  const last=cards.length-1;
  if(!gallery||!stage||!canvas||!last)return;
  const previous=document.querySelector("#previous"),next=document.querySelector("#next"),counter=document.querySelector("#counter");
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
  const scene=window.createPortfolioScene?.(canvas);
  // A complete list of chapters remains visible without WebGL or JavaScript.
  if(!scene)return;
  gallery.hidden=false;
  let at=0,pos=0,target=0,frame=0,drag=null,lastDrag=-Infinity;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function currentText(){
    const title=cards[at].querySelector(".station-title").textContent.trim();
    counter.textContent=`Chapter ${at+1} of ${last+1} · ${title}`;
  }
  function state(){
    previous.disabled=at===0;next.disabled=at===last;
    jumps.forEach((el,i)=>el.setAttribute("aria-current",i===at?"step":"false"));
    cards.forEach((el,i)=>{
      const link=el.querySelector("a");
      link.draggable=false;link.tabIndex=i===at?0:-1;el.toggleAttribute("data-active",i===at);
      if(i===at)el.removeAttribute("aria-hidden");else el.setAttribute("aria-hidden","true");
    });
    currentText();
  }
  function render(){
    scene.draw(pos,at);
    const width=stage.clientWidth, height=stage.clientHeight;
    const compact=width<540;
    cards.forEach((el,i)=>{
      const distance=i-pos;
      const [x,y,z]=scene.station(i);
      const point=scene.project(x,y,z,pos);
      const scale=clamp(1-Math.abs(distance)*.29,.35,1);
      const angle=clamp(distance*-21,-53,53);
      const opacity=clamp(1-Math.abs(distance)*.37,0,1);
      const xPos=compact?50+distance*66:clamp(point.x, -60,160);
      el.hidden=Math.abs(distance)>1.72;
      el.style.left=xPos+"%";
      el.style.top=(50+Math.min(1.55,Math.abs(distance))*4)+"%";
      el.style.opacity=opacity;
      el.style.zIndex=String(20-Math.round(Math.abs(distance)*10));
      el.style.transform=`translate(-50%,-50%) perspective(900px) rotateY(${angle}deg) scale(${scale})`;
    });
  }
  function tick(){
    frame=0;
    const distance=target-pos;
    pos=(reduce.matches||Math.abs(distance)<.003)?target:pos+distance*.18;
    render();
    if(pos!==target)frame=requestAnimationFrame(tick);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(tick);}
  function select(i){
    at=clamp(Math.round(i),0,last);target=at;if(reduce.matches)pos=at;state();schedule();
  }
  function key(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"||e.key==="Home"||e.key==="End"){
      e.preventDefault();
      if(e.target.closest(".station"))stage.focus({preventScroll:true});
      if(e.key==="Home")select(0);else if(e.key==="End")select(last);else select(at+(e.key==="ArrowRight"?1:-1));
    }
  }
  previous.addEventListener("click",()=>select(at-1));
  next.addEventListener("click",()=>select(at+1));
  jumps.forEach((el,i)=>el.addEventListener("click",()=>select(i)));
  gallery.addEventListener("keydown",key);
  stage.addEventListener("dragstart",e=>e.preventDefault());
  stage.addEventListener("pointerdown",e=>{
    if(e.button!==0)return;
    drag={origin:e.clientX,start:pos,id:e.pointerId,moved:false};
  });
  stage.addEventListener("pointermove",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const delta=e.clientX-drag.origin;
    if(Math.abs(delta)>8&&!drag.moved){
      drag.moved=true;stage.setPointerCapture(e.pointerId);stage.setAttribute("data-dragging","");
      document.getSelection()?.removeAllRanges();
    }
    if(drag.moved&&!reduce.matches){
      const divisor=Math.max(155,Math.min(400,stage.clientWidth*.37));
      target=clamp(drag.start-delta/divisor,-.12,last+.12);
      pos=target;schedule();
    }
  });
  function end(e){
    if(!drag||drag.id!==e.pointerId)return;
    const delta=e.clientX-drag.origin,moved=drag.moved;
    drag=null;stage.removeAttribute("data-dragging");
    if(moved){
      lastDrag=performance.now();
      const nextIndex=Math.abs(delta)>25&&Math.round(pos)===at ? at+(delta<0?1:-1):Math.round(pos);
      select(nextIndex);
    }
  }
  stage.addEventListener("pointerup",end);
  stage.addEventListener("pointercancel",e=>{if(drag?.id===e.pointerId){drag=null;stage.removeAttribute("data-dragging");select(at);}});
  stage.addEventListener("click",e=>{
    if(performance.now()-lastDrag<180){e.preventDefault();return;}
    const card=e.target.closest("[data-station]");
    if(!card)return;
    const index=Number(card.dataset.station);
    if(index!==at){e.preventDefault();select(index);}
  });
  addEventListener("resize",schedule,{passive:true});
  reduce.addEventListener("change",()=>{if(reduce.matches){pos=target;schedule();}});
  canvas.addEventListener("webglcontextlost",e=>{
    e.preventDefault();gallery.hidden=true;
    if(frame)cancelAnimationFrame(frame);
    frame=0;
  });
  select(0);
})();
