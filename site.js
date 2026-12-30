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
/* Analytics is off until a measurement ID is set and the visitor agrees. */
const track=(n,p)=>{if(window.gtag)window.gtag('event',n,p);};
function analytics(){const id=d.querySelector('[data-ga]')?.dataset.ga;if(!id||window.gtag||d.querySelector('.consent'))return;
 const load=()=>{window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};window.gtag('js',new Date());window.gtag('config',id);
  const s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);d.head.append(s);};
 let c='';try{c=localStorage.getItem('consent')||'';}catch{}
 if(c==='yes')return load();if(c==='no')return;
 const bar=d.createElement('div');bar.className='consent';bar.setAttribute('role','region');bar.setAttribute('aria-label','Analytics consent');
 const p=d.createElement('p');p.textContent='May we use Google Analytics cookies to see which pages help visitors?';bar.append(p);
 [['Allow','yes'],['No thanks','no']].forEach(([t,v])=>{const b=d.createElement('button');b.type='button';b.className='btn'+(v==='no'?' outline':'');b.textContent=t;b.onclick=()=>{try{localStorage.setItem('consent',v);}catch{}bar.remove();if(v==='yes')load();};bar.append(b);});
 d.body.append(bar);}
d.addEventListener('click',e=>{const a=e.target.closest('a[href^="https://wa.me/"],a[href^="tel:"]');if(a)track(a.href.startsWith('tel:')?'call_click':'whatsapp_click',{page:location.pathname});});
d.addEventListener('focusin',e=>{const f=e.target.closest('form[data-send]');if(f&&!f.dataset.started){f.dataset.started='1';track('form_start',{form:f.dataset.send});}});
d.addEventListener('submit',async e=>{const form=e.target.closest('form[data-send]');if(!form)return;e.preventDefault();
 const btn=form.querySelector('button.btn'),status=form.querySelector('[role=status]');if(btn.disabled)return;
 const data=new URLSearchParams();['name','phone','email','consent'].forEach(n=>{const i=form.elements[n];data.set(n,i.type==='checkbox'?(i.checked?'on':''):i.value);});
 const box=form.querySelector('.cf-turnstile'),token=form.elements['cf-turnstile-response']?.value||'';
 if(box&&!token){status.textContent='Please complete the captcha, then send again.';return;}
 data.set('captcha',token);data.set('website',form.elements.ky_hp.checked?'1':'');data.set('form',form.dataset.send);
 const lines=[...form.querySelectorAll('[data-label]')].filter(i=>i.value&&(i.type!=='checkbox'||i.checked)&&!(i.closest('.more-fields')&&/^(No preference|Not sure yet)$/.test(i.value))).map(i=>i.dataset.label+': '+i.value);
 data.set('details',[...lines,...source()].join('\n'));
 const wa=form.querySelector('.wa-fallback'),link=wa?.querySelector('a');if(wa)wa.hidden=true;
 const offer=()=>{if(!link?.dataset.wa)return;link.href='https://wa.me/'+link.dataset.wa+'?text='+encodeURIComponent(['KumbhYatra enquiry: '+form.dataset.send,'Name: '+form.elements.name.value,...lines].join('\n'));wa.hidden=false;};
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
 box.hidden=false;box.scrollIntoView({block:'nearest'});});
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
const RISE='.pack,.room,.panel-way,.planner-card,.reasons li,.shot,.tile,.card.cat,.steps li,.event';
function frame(){ticking=false;const vh=innerHeight,vw=innerWidth,off=calm.matches,k=wide.matches?1:.55,y=scrollY,end=y+vh>=root.scrollHeight-4;
 /* camera push into the opening image while the headline tips away */
 d.querySelectorAll('.opening,.hero').forEach(sec=>{const img=sec.querySelector('.layer.back,.bg'),copy=sec.querySelector('.opening-copy,.wrap');if(!img)return;
  if(off){img.style.transform=copy.style.transform=copy.style.opacity='';return;}const h=clamp(y/sec.offsetHeight,0,1);
  img.style.transform=`translate3d(0,${(h*sec.offsetHeight*.28*k).toFixed(1)}px,0) scale(${(1.06+h*.34*k).toFixed(3)})`;
  copy.style.transform=h?`perspective(900px) translate3d(0,${(-h*60*k).toFixed(1)}px,${(-h*220*k).toFixed(0)}px) rotateX(${(h*22*k).toFixed(2)}deg)`:'';copy.style.opacity=h?clamp(1-h*1.25,0,1).toFixed(3):'';});
 /* cards swing up out of depth as they arrive */
 d.querySelectorAll(RISE).forEach(el=>{const p=off||end?1:clamp((y+vh-docTop(el))/(vh*.5),0,1),q=Math.pow(1-p,2);
  if(q<.002){el.style.transform='';return;}const side=el.offsetWidth<vw*.6?(el.offsetLeft+el.offsetWidth/2<el.offsetParent.offsetWidth/2?1:-1):0;
  el.style.transform=`perspective(1100px) translate3d(0,${(q*90*k).toFixed(1)}px,${(-q*180*k).toFixed(0)}px) rotateX(${(q*38*k).toFixed(2)}deg) rotateY(${(q*14*side*k).toFixed(2)}deg)`;});
 /* headings lean in */
 d.querySelectorAll('.band h2,.transport h2,.spirit h2,.finale h2').forEach(el=>{const p=off||end?1:clamp((y+vh-docTop(el))/(vh*.35),0,1),q=Math.pow(1-p,2);
  el.style.transformOrigin='0 100%';el.style.transform=q<.002?'':`perspective(700px) rotateX(${(q*55*k).toFixed(2)}deg) translate3d(0,${(q*30).toFixed(1)}px,0)`;});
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
if(d.querySelector('.cf-turnstile')){const s=d.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js';s.async=true;d.head.append(s);}
const SKY={clearsky:['☀️','Clear sky'],fair:['🌤️','Fair'],partlycloudy:['⛅','Partly cloudy'],cloudy:['☁️','Cloudy'],fog:['🌫️','Fog']};
const sky=code=>{const c=(code||'').split('_')[0];if(SKY[c])return SKY[c];if(c.includes('thunder'))return['⛈️','Thunderstorms'];if(c.includes('snow')||c.includes('sleet'))return['🌨️','Sleet or snow'];if(c.includes('rain'))return['🌧️','Rain'];return['🌡️',''];};
const codeOf=p=>(p.data.next_1_hours||p.data.next_6_hours||p.data.next_12_hours)?.summary?.symbol_code;
const ist=t=>new Date(Date.parse(t)+198e5).toISOString();
async function weather(){const boxes=d.querySelectorAll('[data-weather]');if(!boxes.length)return;
 let j;try{const c=JSON.parse(localStorage.getItem('wx'));if(c&&Date.now()-c.at<6e5)j=c.j;}catch{}
 try{if(!j){const r=await fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=29.9457&lon=78.1642');if(!r.ok)return;j=await r.json();try{localStorage.setItem('wx',JSON.stringify({at:Date.now(),j}));}catch{}}
 const series=j.properties.timeseries,days={};
 for(const p of series){const at=ist(p.time),k=at.slice(0,10),o=days[k]||(days[k]={t:[],rain:0,code:'',gap:99});
  o.t.push(p.data.instant.details.air_temperature);o.rain+=(p.data.next_1_hours||p.data.next_6_hours)?.details?.precipitation_amount||0;
  const gap=Math.abs(Number(at.slice(11,13))-12);if(gap<o.gap&&codeOf(p)){o.gap=gap;o.code=codeOf(p);}}
 /* a day needs several readings, or its high and low would be wrong */
 const full=Object.entries(days).filter(([,o])=>o.t.length>=4),byDate=Object.fromEntries(full);
 const temp=o=>Math.round(Math.max(...o.t))+'° / '+Math.round(Math.min(...o.t))+'°';
 const cur=[...series].reverse().find(p=>Date.parse(p.time)<=Date.now())||series[0],x=cur.data.instant.details,[icon,words]=sky(codeOf(cur));
 boxes.forEach(box=>{const q=s=>box.querySelector(s);
  q('[data-wx-icon]').textContent=icon;q('[data-wx-deg]').textContent=Math.round(x.air_temperature)+'°C';q('[data-wx-sky]').textContent=words;
  q('[data-wx-more]').textContent=[x.relative_humidity!=null&&'Humidity '+Math.round(x.relative_humidity)+'%',x.wind_speed!=null&&'Wind '+Math.round(x.wind_speed*3.6)+' km/h'].filter(Boolean).join(' · ');
  q('[data-wx-now]').hidden=false;
  q('[data-wx-checked]').textContent='Live estimate · '+new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST';
  const list=q('[data-wx-days]');list.textContent='';full.slice(0,5).forEach(([k,o])=>{const li=d.createElement('li');
   [['span',k===ist(new Date().toISOString()).slice(0,10)?'Today':new Date(k+'T00:00:00Z').toLocaleDateString('en-GB',{weekday:'short',timeZone:'UTC'})],['i',sky(o.code)[0]],['strong',temp(o)],['small',o.rain>=.5?Math.round(o.rain)+' mm':'Dry']].forEach(([t,v])=>{const e=d.createElement(t);e.textContent=v;li.append(e);});li.title=sky(o.code)[1];list.append(li);});
  list.hidden=!full.length;
  box.querySelectorAll('[data-wx]').forEach(li=>{const o=byDate[li.dataset.wx];if(!o)return;li.querySelector('[data-wx-temp]').textContent=temp(o);li.querySelector('[data-wx-note]').textContent=sky(o.code)[0]+' Forecast';});});}catch{}}
/* keep it current while the page stays open */
setInterval(()=>{if(!d.hidden)weather();},6e5);d.addEventListener('visibilitychange',()=>{if(!d.hidden)weather();});
window.kySite={init:()=>{analytics();weather();init();fill();motion();pin();queue();}};window.kySite.init();})();
