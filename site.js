(()=>{const d=document,root=d.documentElement;
const onScroll=()=>root.classList.toggle('scrolled',scrollY>24);addEventListener('scroll',onScroll,{passive:true});onScroll();
d.addEventListener('click',e=>{if(e.target.closest('nav a')){const m=d.getElementById('menu');if(m)m.checked=false;}
 const f=e.target.closest('[data-filter]');if(f){d.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===f));d.querySelectorAll('.pack[data-cat]').forEach(c=>c.hidden=!!f.dataset.filter&&c.dataset.cat!==f.dataset.filter);}});
d.addEventListener('keydown',e=>{const m=d.getElementById('menu');if(e.key==='Escape'&&m)m.checked=false;});
d.addEventListener('submit',e=>{const form=e.target.closest('form[data-draft]');if(!form)return;e.preventDefault();
 const lines=['KumbhYatra enquiry: '+form.dataset.draft];form.querySelectorAll('[data-label]').forEach(i=>{if(i.value)lines.push(i.dataset.label+': '+i.value);});lines.push('(Enquiry only, not a booking)');
 const text=lines.join('\n'),box=form.querySelector('.summary'),row=box.querySelector('.row'),status=box.querySelector('[role=status]');
 box.querySelector('pre').textContent=text;row.textContent='';status.textContent='';
 const add=(label,href)=>{const a=d.createElement(href?'a':'button');a.className='btn';a.textContent=label;if(href){a.href=href;a.target='_blank';a.rel='noreferrer';}else a.type='button';row.append(a);return a;};
 if(form.dataset.wa)add('Send on WhatsApp','https://wa.me/'+form.dataset.wa+'?text='+encodeURIComponent(text));
 if(form.dataset.email)add('Send by email','mailto:'+form.dataset.email+'?subject='+encodeURIComponent('Travel enquiry')+'&body='+encodeURIComponent(text));
 add('Copy summary').onclick=()=>navigator.clipboard.writeText(text).then(()=>status.textContent='Copied.',()=>status.textContent='Select the text above to copy it.');
 box.hidden=false;box.scrollIntoView({block:'nearest'});});
/* Carry the home search into the packages banner and enquiry forms. Trip details only, no personal data. */
function init(){const q=new URLSearchParams(location.search);const today=new Date().toLocaleDateString('en-CA');
 d.querySelectorAll('input[type=date]').forEach(i=>i.min=today);
 if(!q.has('destination'))return;try{sessionStorage.setItem('trip',q.toString());}catch{}}
function fill(){let q;try{q=new URLSearchParams(location.search||'?'+(sessionStorage.getItem('trip')||''));}catch{q=new URLSearchParams(location.search);}
 if(!q.has('destination'))return;
 d.querySelectorAll('form[data-draft] [name]').forEach(i=>{const v=q.get(i.name)??(i.name==='date'?q.get('checkin'):i.name==='guests'?q.get('travellers'):null);if(v&&(i.tagName!=='SELECT'||[...i.options].some(o=>o.value===v)))i.value=v;});
 const b=d.querySelector('[data-trip]');if(b){b.querySelector('p').textContent='Your search: '+['destination','checkin','checkout','travellers','stay','travel'].map(k=>q.get(k)&&(k==='travellers'?q.get(k)+' travellers':q.get(k))).filter(Boolean).join(' · ');b.hidden=false;}}
const fail=i=>i.classList.add('failed');
d.addEventListener('error',e=>{if(e.target.classList?.contains('pic'))fail(e.target);},true);
d.querySelectorAll('img.pic').forEach(i=>{if(i.complete&&!i.naturalWidth)fail(i);});
/* Depth and reveals. Transform and clip only; off for reduced motion; simplified on small screens. */
const calm=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 900px) and (min-height: 600px)');
let io,ticking=false;
function frame(){ticking=false;const vh=innerHeight;
 d.querySelectorAll('[data-depth]').forEach(el=>{if(calm.matches||!wide.matches){el.style.transform='';return;}const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
  const back=el.classList.contains('back');const y=back?-r.top*el.dataset.depth:(r.top+r.height/2-vh/2)*el.dataset.depth;el.style.transform=`translate3d(0,${y.toFixed(1)}px,0)`+(back?' scale(1.12)':'');});
 d.querySelectorAll('[data-expand]').forEach(el=>{const r=el.getBoundingClientRect();const p=calm.matches?1:Math.min(1,Math.max(0,(vh-r.top)/(vh*.85)));el.style.setProperty('--open',p.toFixed(3));});
 d.querySelectorAll('[data-rail]').forEach(el=>{const track=el.querySelector('.rail-track'),win=el.querySelector('.rail-window');
  if(!el.classList.contains('pinned')){track.style.transform='';return;}const r=el.getBoundingClientRect();const p=Math.min(1,Math.max(0,-r.top/(r.height-vh)));track.style.transform=`translate3d(${(-p*(track.scrollWidth-win.clientWidth)).toFixed(1)}px,0,0)`;});}
const queue=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame);}};
addEventListener('scroll',queue,{passive:true});addEventListener('resize',()=>{pin();queue();});
function pin(){d.querySelectorAll('[data-rail]').forEach(el=>{const on=wide.matches&&!calm.matches;el.classList.toggle('pinned',on);const t=el.querySelector('.rail-track');
  el.style.height=on?(innerHeight+t.scrollWidth-el.querySelector('.rail-window').clientWidth)+'px':'';});}
/* keyboard users: bring a focused destination into view inside the pinned rail */
d.addEventListener('focusin',e=>{const a=e.target.closest('.pinned .scene');if(!a)return;const el=a.closest('[data-rail]'),t=a.parentElement,max=t.scrollWidth-t.parentElement.clientWidth;t.parentElement.scrollLeft=0;
  scrollTo({top:el.offsetTop+Math.min(1,a.offsetLeft/max)*(el.offsetHeight-innerHeight),behavior:'auto'});});
d.addEventListener('pointermove',e=>{if(calm.matches||e.pointerType!=='mouse')return;const c=e.target.closest('[data-tilt]');if(!c)return;const r=c.getBoundingClientRect();
  c.style.setProperty('--rx',(((e.clientY-r.top)/r.height-.5)*-3).toFixed(2)+'deg');c.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*3).toFixed(2)+'deg');},{passive:true});
d.addEventListener('pointerout',e=>{const c=e.target.closest('[data-tilt]');if(c&&!c.contains(e.relatedTarget)){c.style.removeProperty('--rx');c.style.removeProperty('--ry');}});
function motion(){io?.disconnect();if(calm.matches||!('IntersectionObserver'in window)){root.classList.remove('motion');return;}
  io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}}),{rootMargin:'0px 0px -8% 0px'});
  d.querySelectorAll('.reveal').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight)el.classList.add('in');else io.observe(el);});root.classList.add('motion');}
window.kySite={init:()=>{init();fill();motion();pin();queue();}};window.kySite.init();})();
