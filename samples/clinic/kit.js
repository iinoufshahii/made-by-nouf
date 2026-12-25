/* Small interaction kit shared by the sites. Plain JavaScript on top of Motion (motion.dev, MIT).
   Patterns adapted for these pages:
   - pill:     Animated Background, motion-primitives (MIT)
   - panel:    Transition Panel, motion-primitives (MIT)
   - count:    Animated Number, motion-primitives (MIT)
   - carousel: Carousel, motion-primitives (MIT), rebuilt on native scrolling
   - compare:  Image Comparison, motion-primitives (MIT), and Smooth BeforeAfter, Framer Marketplace
   - sheet:    bottom drawer that follows your finger
   Everything still works if Motion does not load. */
const K=(()=>{
const M=window.Motion,calm=matchMedia('(prefers-reduced-motion:reduce)').matches||!M;
const $=i=>document.getElementById(i);
const go=(el,kf,o)=>calm||!el?null:M.animate(el,kf,o);
const spring={type:'spring',bounce:.12,duration:.42};
const rs=n=>'₹'+n.toLocaleString('en-IN');
const hm=m=>[m>=60?(m/60|0)+' hr':'',m%60?m%60+' min':''].filter(Boolean).join(' ');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');

// A highlight that slides to the chosen option inside a group
function pill(box){
  const on=box.querySelector('[aria-pressed=true],[aria-selected=true],[aria-checked=true]');
  let p=box.querySelector(':scope>.pill-bg');const first=!p;
  if(first){p=document.createElement('i');p.className='pill-bg';p.setAttribute('aria-hidden','true');box.prepend(p)}
  if(!on){p.style.opacity=0;return}
  const to={x:on.offsetLeft,y:on.offsetTop,width:on.offsetWidth,height:on.offsetHeight};
  const set=()=>Object.assign(p.style,{opacity:1,transform:`translate(${to.x}px,${to.y}px)`,width:to.width+'px',height:to.height+'px'});
  if(first||calm||p.style.opacity==='0')set();else M.animate(p,to,spring);
}
addEventListener('resize',()=>document.querySelectorAll('.pill-bg').forEach(p=>{const b=p.parentNode;p.remove();pill(b)}));
document.fonts&&document.fonts.ready.then(()=>dispatchEvent(new Event('resize')));

// New content slides in from the side you are heading to
const panel=(el,dir=1)=>go(el,{x:[28*dir,0],opacity:[0,1]},{duration:.3,ease:[.23,1,.32,1]});
const pop=el=>go(el,{scale:[.94,1]},spring);

// A number that counts to its new value
const last=new WeakMap();
function count(el,to,fmt=rs){
  if(!el)return;const from=last.get(el)??to;last.set(el,to);
  if(calm||from===to){el.textContent=fmt(to);return}
  M.animate(from,to,{duration:.45,ease:'easeOut',onUpdate:v=>{if(last.get(el)===to)el.textContent=fmt(Math.round(v))},onComplete:()=>{if(last.get(el)===to)el.textContent=fmt(to)}});
}

// Native scroller with previous and next buttons
function carousel(root){
  const t=root.querySelector('.track'),[a,b]=['.prev','.next'].map(s=>root.querySelector(s));
  const step=d=>t.scrollBy({left:d*(t.children[0].offsetWidth+16),behavior:calm?'auto':'smooth'});
  const sync=()=>{a.disabled=t.scrollLeft<8;b.disabled=t.scrollLeft>t.scrollWidth-t.clientWidth-8;const none=a.disabled&&b.disabled;a.hidden=b.hidden=none};
  a.onclick=()=>step(-1);b.onclick=()=>step(1);t.addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync();
}

// Drag to compare. A range input underneath gives keyboard control.
function compare(root,start=50){
  const r=root.querySelector('input[type=range]'),set=v=>{root.style.setProperty('--cut',v+'%');r.value=v};
  const at=e=>{const b=root.getBoundingClientRect();return Math.max(4,Math.min(96,(e.clientX-b.left)/b.width*100))};
  let drag=false,run=null;
  root.addEventListener('pointerdown',e=>{drag=true;root.setPointerCapture(e.pointerId);const v=+r.value,to=at(e);run&&run.stop();run=calm?set(to):M.animate(v,to,{...spring,onUpdate:set})});
  root.addEventListener('pointermove',e=>{if(drag){if(run){run.stop();run=null}set(at(e))}});
  for(const n of ['pointerup','pointercancel'])root.addEventListener(n,()=>drag=false);
  r.oninput=()=>set(+r.value);set(start);
}

// Bottom sheet on phones, side drawer on wide screens
function sheet(d){
  const body=d.querySelector('.sheet'),side=()=>innerWidth>760;let back=null,closing=false;
  const open=()=>{if(d.open)return;back=document.activeElement;d.showModal();document.documentElement.style.overflow='hidden';closing=false;
    go(body,side()?{x:['100%','0%'],y:'0%'}:{y:['100%','0%'],x:'0%'},{type:'spring',bounce:0,duration:.45})};
  const done=()=>{closing=false;d.close()};
  const close=()=>{if(!d.open||closing)return;closing=true;const a=go(body,side()?{x:'100%'}:{y:'100%'},{duration:.22,ease:'easeIn'});a?a.then(done):done()};
  d.addEventListener('close',()=>{document.documentElement.style.overflow='';body.style.transform='';back&&back.isConnected&&back.focus({preventScroll:true})});
  d.addEventListener('cancel',e=>{e.preventDefault();close()});
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))close()});
  const g=d.querySelector('.grab');let y0=null;
  if(g){g.addEventListener('pointerdown',e=>{if(side()||e.target.closest('button'))return;y0=e.clientY;g.setPointerCapture(e.pointerId)});
    g.addEventListener('pointermove',e=>{if(y0!==null)body.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`});
    const up=e=>{if(y0===null)return;const dy=e.clientY-y0;y0=null;if(dy>90)close();else if(calm)body.style.transform='';else M.animate(body,{y:[Math.max(0,dy),0]},spring)};
    g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up)}
  return {open,close,el:d};
}

async function copy(text,say,ok='Copied.'){let y=true;try{await navigator.clipboard.writeText(text)}catch{y=false}say.textContent=y?ok:'Your browser blocked copying. Press and hold the message to copy it.'}
const mobile=v=>{const p=v.replace(/\D/g,'').replace(/^(91|0)(?=\d{10}$)/,'');return /^[6-9]\d{9}$/.test(p)?p:null};

// Days and times are worked out in Indian time, wherever the page is opened
const D=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],Mo=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const ist=new Date(Date.now()+(new Date().getTimezoneOffset()+330)*6e4),mins=ist.getHours()*60+ist.getMinutes();
const day=i=>{const d=new Date(ist.getFullYear(),ist.getMonth(),ist.getDate()+i);return{d,i,w:d.getDay(),n:d.getDate(),m:Mo[d.getMonth()],name:D[d.getDay()],label:i===0?'Today':i===1?'Tomorrow':D[d.getDay()],short:i===0?'Today':D[d.getDay()].slice(0,3),date:`${d.getDate()} ${Mo[d.getMonth()]}`}};
const clock=m=>`${(m/60|0)%12||12}:${String(m%60).padStart(2,'0')} ${m<720?'AM':'PM'}`;

// Keeps what someone typed if the page is updated while it is open
function keep(get,start){const h=window.claude&&window.claude.hot;if(h&&h.snapshot)h.snapshot(get);if(h&&h.ready)h.ready(start);else start((h&&h.data)||{})}
return{M,calm,$,go,spring,rs,hm,esc,pill,panel,pop,count,carousel,compare,sheet,copy,mobile,D,ist,mins,day,clock,keep};
})();
