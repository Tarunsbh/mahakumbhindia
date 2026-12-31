(()=>{const d=document,root=d.documentElement;
const onScroll=()=>root.classList.toggle('scrolled',scrollY>24);addEventListener('scroll',onScroll,{passive:true});onScroll();
d.addEventListener('click',e=>{if(e.target.closest('nav a')){const m=d.getElementById('menu');if(m)m.checked=false;}
 const f=e.target.closest('[data-filter]');if(f){d.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===f));d.querySelectorAll('.pack[data-cat]').forEach(c=>c.hidden=!!f.dataset.filter&&c.dataset.cat!==f.dataset.filter);}});
d.addEventListener('keydown',e=>{const m=d.getElementById('menu');if(e.key==='Escape'&&m)m.checked=false;});
/* Where the visitor came from: page addresses and campaign tags only, kept in this tab. No personal data. */
const store=(k,v)=>{try{if(v!==undefined)sessionStorage.setItem(k,v);return sessionStorage.getItem(k)||'';}catch{return'';}};
if(!store('landing')){const q=new URLSearchParams(location.search),tags=['utm_source','utm_medium','utm_campaign'].map(k=>q.get(k)).filter(Boolean).join(' / ');
 let ref='';try{const h=new URL(d.referrer).host;if(h!==location.host)ref=h;}catch{}
 store('landing',location.pathname);store('ref',ref);store('utm',tags.slice(0,120));}
const source=()=>[['Page',location.pathname],['Landing page',store('landing')],['Came from',store('ref')||'Direct or not shared'],['Campaign',store('utm')]].filter(x=>x[1]).map(x=>x[0]+': '+x[1]);
/* Analytics runs by default once a measurement ID is set. The privacy page has a switch that turns it off; an earlier "No thanks" stays off. */
const track=(n,p)=>{if(window.gtag)window.gtag('event',n,p);};
function analytics(){const id=d.querySelector('[data-ga]')?.dataset.ga;if(!id)return;
 let off=false;try{off=localStorage.getItem('consent')==='no';}catch{}
 const h=[...d.querySelectorAll('h2')].find(x=>x.textContent==='Analytics and cookies');
 if(h&&!h.parentElement.querySelector('.ga-switch')){const b=d.createElement('button');b.type='button';b.className='btn ga-switch';
  const label=()=>{b.textContent=off?'Turn analytics on':'Turn analytics off';};label();
  b.onclick=()=>{off=!off;try{localStorage.setItem('consent',off?'no':'yes');}catch{}window['ga-disable-'+id]=off;label();if(!off)analytics();};h.parentElement.append(b);}
 if(off||window.gtag)return;
 window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};window.gtag('js',new Date());window.gtag('config',id);
 const s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);d.head.append(s);}
/* Only the event name, page and fixed button labels are sent. Never link addresses or typed text: draft links carry the visitor's details. */
d.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const h=a.getAttribute('href')||'',page=location.pathname;
 if(h.startsWith('https://wa.me/'))track('whatsapp_click',{page});else if(h.startsWith('tel:'))track('call_click',{page});else if(h.startsWith('mailto:'))track('email_click',{page});
 else if(a.classList.contains('btn'))track('cta_click',{page,label:a.textContent.trim().slice(0,60)});});
d.addEventListener('focusin',e=>{const f=e.target.closest('form[data-send]');if(f&&!f.dataset.started){f.dataset.started='1';track('enquiry_start',{form:f.dataset.send});}});
d.addEventListener('submit',async e=>{const form=e.target.closest('form[data-send]');if(!form)return;e.preventDefault();
 const btn=form.querySelector('button.btn'),status=form.querySelector('[role=status]');if(btn.disabled)return;
 const data=new URLSearchParams();['name','phone','email','consent'].forEach(n=>{const i=form.elements[n];data.set(n,i.type==='checkbox'?(i.checked?'on':''):i.value);});
 const box=form.querySelector('.cf-turnstile'),token=form.elements['cf-turnstile-response']?.value||'';
 data.set('captcha',token);data.set('website',form.elements.ky_hp.checked?'1':'');data.set('form',form.dataset.send);
 const lines=[...form.querySelectorAll('[data-label]')].filter(i=>i.value&&(i.type!=='checkbox'||i.checked)&&!(i.closest('.more-fields')&&/^(No preference|Not sure yet)$/.test(i.value))).map(i=>i.dataset.label+': '+i.value);
 data.set('details',[...lines,...source()].join('\n'));
 const wa=form.querySelector('.wa-fallback'),link=wa?.querySelector('a');if(wa)wa.hidden=true;
 const offer=()=>{if(!link?.dataset.wa)return;link.href='https://wa.me/'+link.dataset.wa+'?text='+encodeURIComponent(['KumbhYatra enquiry: '+form.dataset.send,'Name: '+form.elements.name.value,...lines].join('\n'));wa.hidden=false;};
 if(box&&!token){if(box.dataset.failed){status.textContent=CAPTCHA_FAILED;offer();}else status.textContent='Please complete the captcha, then send again.';return;}
 btn.disabled=true;status.textContent='Sending…';
 try{const r=await(await fetch(form.dataset.url,{method:'POST',body:data})).json();if(!r.ok)throw new Error(r.error);
  if(!r.ref)offer();else{form.reset();track('generate_lead',{form:form.dataset.send});}status.textContent=r.ref?'Enquiry sent. Reference: '+r.ref+'. Check your email, including spam.':'Your enquiry was not sent. Please reload the page and try again.';}
 catch(x){offer();track('enquiry_error',{form:form.dataset.send});status.textContent=x.message&&x.name==='Error'?x.message:'Could not confirm that it was sent. Please check your email before trying again.';}
 btn.disabled=false;if(box)window.turnstile?.reset(box);});
d.addEventListener('submit',e=>{const form=e.target.closest('form[data-draft]');if(!form)return;e.preventDefault();
 const lines=['KumbhYatra enquiry: '+form.dataset.draft];form.querySelectorAll('[data-label]').forEach(i=>{if(i.value)lines.push(i.dataset.label+': '+i.value);});lines.push('(Enquiry only, not a booking)');
 const text=lines.join('\n'),box=form.querySelector('.summary'),row=box.querySelector('.row'),status=box.querySelector('[role=status]');
 box.querySelector('pre').textContent=text;row.textContent='';status.textContent='';
 const add=(label,href)=>{const a=d.createElement(href?'a':'button');a.className='btn';a.textContent=label;if(href){a.href=href;a.target='_blank';a.rel='noreferrer';}else a.type='button';row.append(a);return a;};
 if(form.dataset.wa)add('Send on WhatsApp','https://wa.me/'+form.dataset.wa+'?text='+encodeURIComponent(text));
 if(form.dataset.email)add('Send by email','mailto:'+form.dataset.email+'?subject='+encodeURIComponent('Travel enquiry')+'&body='+encodeURIComponent(text));
 add('Copy summary').onclick=()=>navigator.clipboard.writeText(text).then(()=>status.textContent='Copied.',()=>status.textContent='Select the text above to copy it.');
 track('enquiry_draft',{form:form.dataset.draft});box.hidden=false;box.scrollIntoView({block:'nearest'});});
/* Carry the home search into the packages banner and enquiry forms. Trip details only, no personal data. */
function init(){const q=new URLSearchParams(location.search);const today=new Date().toLocaleDateString('en-CA');
 d.querySelectorAll('input[type=date]').forEach(i=>i.min=today);
 if(!q.has('destination'))return;try{sessionStorage.setItem('trip',q.toString());}catch{}}
function fill(){let q;try{q=new URLSearchParams(location.search||'?'+(sessionStorage.getItem('trip')||''));}catch{q=new URLSearchParams(location.search);}
 if(!q.has('destination'))return;
 d.querySelectorAll('form[data-draft] [name]').forEach(i=>{const v=q.get(i.name)??(i.name==='date'?q.get('checkin'):i.name==='guests'?q.get('travellers'):null);if(v&&(i.tagName!=='SELECT'||[...i.options].some(o=>o.value===v)))i.value=v;});
 const b=d.querySelector('[data-trip]');if(b){b.querySelector('p').textContent='Your search: '+['destination','checkin','checkout','travellers','stay','travel'].map(k=>q.get(k)&&(k==='travellers'?q.get(k)+' travellers':q.get(k))).filter(Boolean).join(' · ');b.hidden=false;}}
const artBase=new URL('art/',document.currentScript.src).href;
const fail=i=>{if(!i.hasAttribute('data-fallback'))return i.classList.add('failed');i.removeAttribute('data-fallback');i.removeAttribute('srcset');i.alt='';i.src=artBase+'backdrop.svg';};
d.addEventListener('error',e=>{if(e.target.classList?.contains('pic'))fail(e.target);},true);
d.querySelectorAll('img.pic').forEach(i=>{if(i.complete&&!i.naturalWidth)fail(i);});
/* Depth and reveals. Transform and clip only; off for reduced motion; simplified on small screens. */
const calm=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 900px) and (min-height: 600px)');
let io,ticking=false;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const docTop=el=>{let y=0;for(;el;el=el.offsetParent)y+=el.offsetTop;return y;};
const RISE='.pack,.room,.panel-way,.shot,.tile,.card.cat';
function frame(){ticking=false;const vh=innerHeight,vw=innerWidth,off=calm.matches,k=wide.matches?1:.55,y=scrollY,end=y+vh>=root.scrollHeight-4;
 /* camera push into the opening image while the headline tips away */
 d.querySelectorAll('.opening,.hero').forEach(sec=>{const img=sec.querySelector('.layer.back,.bg'),copy=sec.querySelector('.opening-copy,.wrap');if(!img)return;
  if(off){img.style.transform=copy.style.transform=copy.style.opacity='';return;}const h=clamp(y/sec.offsetHeight,0,1);
  img.style.transform=`translate3d(0,${(h*sec.offsetHeight*.28*k).toFixed(1)}px,0) scale(${(1.06+h*.34*k).toFixed(3)})`;
  copy.style.transform=h?`perspective(900px) translate3d(0,${(-h*60*k).toFixed(1)}px,${(-h*220*k).toFixed(0)}px) rotateX(${(h*22*k).toFixed(2)}deg)`:'';copy.style.opacity=h?clamp(1-h*1.25,0,1).toFixed(3):'';});
 /* cards swing up out of depth as they arrive */
 d.querySelectorAll(RISE).forEach(el=>{const p=off||end?1:clamp((y+vh-docTop(el))/(vh*.35),0,1),q=Math.pow(1-p,2);
  if(q<.002){el.style.transform='';return;}const side=el.offsetWidth<vw*.6?(el.offsetLeft+el.offsetWidth/2<el.offsetParent.offsetWidth/2?1:-1):0;
  el.style.transform=`perspective(1100px) translate3d(0,${(q*90*k).toFixed(1)}px,${(-q*180*k).toFixed(0)}px) rotateX(${(q*16*k).toFixed(2)}deg) rotateY(${(q*6*side*k).toFixed(2)}deg)`;});
 d.querySelectorAll('[data-depth]').forEach(el=>{if(el.classList.contains('back')&&el.closest('.opening'))return;if(off){el.style.transform='';return;}const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
  const back=el.classList.contains('back'),t=(back?-r.top:r.top+r.height/2-vh/2)*el.dataset.depth*k;el.style.transform=`translate3d(0,${t.toFixed(1)}px,0)`+(back?' scale(1.14)':'');});
 d.querySelectorAll('[data-expand]').forEach(el=>{const r=el.getBoundingClientRect();const p=off?1:clamp((vh-r.top)/(vh*.85),0,1);el.style.setProperty('--open',p.toFixed(3));});
 d.querySelectorAll('[data-rail]').forEach(el=>{const track=el.querySelector('.rail-track'),win=el.querySelector('.rail-window');
  if(!el.classList.contains('pinned'))track.style.transform='';else{const r=el.getBoundingClientRect();const p=clamp(-r.top/(r.height-vh),0,1);track.style.transform=`translate3d(${(-p*(track.scrollWidth-win.clientWidth)).toFixed(1)}px,0,0)`;}
  /* destinations turn like a gallery wall around the centre */
  el.querySelectorAll('.scene').forEach(c=>{if(off){c.style.transform='';return;}const r=c.parentElement.getBoundingClientRect(),x=r.left+c.offsetLeft-c.parentElement.offsetLeft+c.offsetWidth/2,o=clamp((x-vw/2)/vw,-1,1);
   c.style.transform=`perspective(1200px) translateZ(${(-Math.abs(o)*220*k).toFixed(0)}px) rotateY(${(-o*42*k).toFixed(2)}deg)`;const im=c.querySelector('.pic');im.style.translate=`${(-o*50).toFixed(0)}px 0`;});});}
const queue=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame);}};
addEventListener('scroll',queue,{passive:true});d.addEventListener('scroll',queue,{passive:true,capture:true});addEventListener('resize',()=>{pin();queue();});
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
const CAPTCHA_FAILED='The captcha could not verify this browser. Please send your enquiry on WhatsApp, or open this page in Chrome or Safari.';
const captcha=(box,failed)=>{const st=box.closest('form')?.querySelector('[role=status]');if(failed)box.dataset.failed='1';else delete box.dataset.failed;if(st&&(failed||st.textContent===CAPTCHA_FAILED))st.textContent=failed?CAPTCHA_FAILED:'';};
d.querySelectorAll('.cf-turnstile').forEach((box,i)=>{window['kyFail'+i]=()=>{captcha(box,true);return true;};window['kyOk'+i]=()=>captcha(box,false);box.dataset.errorCallback='kyFail'+i;box.dataset.callback='kyOk'+i;});
if(d.querySelector('.cf-turnstile')){const s=d.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js';s.async=true;d.head.append(s);}
window.kySite={init:()=>{analytics();init();fill();motion();pin();queue();}};window.kySite.init();})();
