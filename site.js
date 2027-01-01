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
 const from=form.elements.arrival,to=form.elements.departure;if(from?.value&&to?.value&&to.value<from.value){status.textContent='Departure date cannot be before arrival date.';to.focus();return;}
 const data=new URLSearchParams();['name','phone','email','consent'].forEach(n=>{const i=form.elements[n];data.set(n,i.type==='checkbox'?(i.checked?'on':''):i.value);});
 const box=form.querySelector('.cf-turnstile'),token=form.elements['cf-turnstile-response']?.value||'';
 data.set('captcha',token);data.set('website',form.elements.ky_hp.checked?'1':'');data.set('form',form.dataset.send);
 const lines=[...form.querySelectorAll('[data-label]')].filter(i=>i.value&&(i.type!=='checkbox'||i.checked)&&!(i.closest('.more-fields')&&/^(No preference|Not sure yet)$/.test(i.value))).map(i=>i.dataset.label+': '+i.value);
 data.set('details',[...lines,...source()].join('\n'));
 const wa=form.querySelector('.wa-fallback'),link=wa?.querySelector('a');if(wa)wa.hidden=true;
 const offer=()=>{if(!link?.dataset.wa)return;link.href='https://wa.me/'+link.dataset.wa+'?text='+encodeURIComponent(['Mahakumbh India enquiry: '+form.dataset.send,'Name: '+form.elements.name.value,...lines].join('\n'));wa.hidden=false;};
 if(box&&!token){if(box.dataset.failed){status.textContent=CAPTCHA_FAILED;offer();}else status.textContent='Please complete the captcha, then send again.';return;}
 btn.disabled=true;status.textContent='Sending…';
 try{const r=await(await fetch(form.dataset.url,{method:'POST',body:data})).json();if(!r.ok)throw new Error(r.error);
  if(!r.ref)offer();else{form.reset();track('generate_lead',{form:form.dataset.send});}status.textContent=r.ref?'Enquiry sent. Reference: '+r.ref+'. Check your email, including spam.':'Your enquiry was not sent. Please reload the page and try again.';}
 catch(x){offer();track('enquiry_error',{form:form.dataset.send});status.textContent=x.message&&x.name==='Error'?x.message:'Could not confirm that it was sent. Please check your email before trying again.';}
 btn.disabled=false;if(box)window.turnstile?.reset(box);});
d.addEventListener('submit',e=>{const form=e.target.closest('form[data-draft]');if(!form)return;e.preventDefault();
 const lines=['Mahakumbh India enquiry: '+form.dataset.draft];form.querySelectorAll('[data-label]').forEach(i=>{if(i.value)lines.push(i.dataset.label+': '+i.value);});lines.push('(Enquiry only, not a booking)');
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
/* Help Centre search: hides answers that do not contain every typed word. */
function help(q){const words=q.toLowerCase().split(/\s+/).filter(Boolean);let shown=0;
 d.querySelectorAll('.help-group').forEach(g=>{let n=0;g.querySelectorAll('details').forEach(x=>{const hit=words.every(w=>x.textContent.toLowerCase().includes(w));x.hidden=!hit;x.open=hit&&words.length>0;if(hit)n++;});g.hidden=!n;shown+=n;});
 const e=d.querySelector('[data-help-empty]');if(e)e.hidden=shown>0;}
d.addEventListener('input',e=>{if(e.target.matches('[data-help]'))help(e.target.value);});
/* Countdowns, filters and editorial updates. */
function countdowns(){const today=new Date(new Date().toLocaleDateString('en-CA'));
 d.querySelectorAll('[data-countdown]').forEach(el=>{const next=el.dataset.countdown.split('|').map(v=>new Date(v)).find(x=>x>=today);if(!next){el.textContent='All listed dates have passed';return;}
  const n=Math.round((next-today)/864e5);el.textContent=next.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})+(n===0?' (today)':' (in '+n+(n===1?' day)':' days)'));});}
const picked={};
function applyPicks(){d.querySelectorAll('li[data-dest]').forEach(li=>li.hidden=Object.entries(picked).some(([k,v])=>v&&li.dataset[k]&&li.dataset[k]!==v));}
d.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(!b)return;picked[b.dataset.pick]=b.dataset.value;d.querySelectorAll('[data-pick="'+b.dataset.pick+'"]').forEach(x=>x.setAttribute('aria-pressed',x===b));applyPicks();});
/* updates.json can be edited in GitHub without rebuilding. Text only, never HTML; links must be https. */
async function updates(){const box=d.querySelector('[data-updates]');if(!box)return;try{const list=await(await fetch(box.dataset.updates,{cache:'no-cache'})).json();
 const items=list.filter(u=>u.title&&u.text).map(u=>{const li=d.createElement('li');li.dataset.dest=u.destination||'';const add=(tag,text,cls)=>{const x=d.createElement(tag);x.textContent=text;if(cls)x.className=cls;li.append(x);return x;};
  add('p',[u.destination,u.category].filter(Boolean).join(' · '),'eyebrow');add('h3',u.title);add('p',u.text);const m=add('p','Updated '+u.date+' ','muted');
  if(/^https:\/\//.test(u.source||'')){const a=d.createElement('a');a.href=u.source;a.target='_blank';a.rel='noreferrer';a.textContent='Official source';m.append(a);}return li;});
 if(items.length){box.replaceChildren(...items);applyPicks();}}catch{}}
/* A Nashik trip goes to the Nashik plans, not the Haridwar list. */
d.addEventListener('submit',e=>{const f=e.target.closest('[data-search]');if(f&&/Nashik/.test(f.elements.destination.value))f.action='/nashik-kumbh-packages/';else if(f)f.action='/packages/';},true);
/* Prefill: trip details from the planner or a package link. No personal data is read or written. */
function fill(){let q;try{q=new URLSearchParams(location.search||'?'+(sessionStorage.getItem('trip')||''));}catch{q=new URLSearchParams(location.search);}
 const alias={arrival:['arrival','checkin','date'],departure:['departure','checkout','return'],adults:['adults','travellers'],checkin:['checkin','arrival'],checkout:['checkout','departure'],date:['date','arrival'],return:['return','departure'],travellers:['travellers','adults'],guests:['guests','adults'],passengers:['passengers','adults'],mode:['mode','travel']};
 d.querySelectorAll('form[data-send] [name],form[data-draft] [name]').forEach(i=>{const key=(alias[i.name]||[i.name]).find(k=>q.get(k));if(!key||['name','phone','email','consent','ky_hp'].includes(i.name))return;const v=q.get(key);
  if(i.tagName!=='SELECT'){i.value=v;return;}const o=[...i.options].find(o=>o.value===v||o.dataset.slug===v);if(o)i.value=o.value;});
 const b=d.querySelector('[data-trip]');if(!b||!q.has('destination'))return;
 const a=q.get('arrival'),z=q.get('departure'),nights=a&&z?Math.round((new Date(z)-new Date(a))/864e5):null;
 b.querySelector('p').textContent='Your search: '+[q.get('destination'),a,z,q.get('adults')&&q.get('adults')+' adults',Number(q.get('children'))>0&&q.get('children')+' children',q.get('stay'),q.get('travel')].filter(x=>x&&x!=='No preference').join(' · ')+'. These are starting plans, not live availability.';
 b.querySelector('a').href='/plan/?'+q;b.hidden=false;
 if(nights>0)d.querySelectorAll('.pack[data-nights]').forEach(c=>{if(Number(c.dataset.nights)===nights){c.style.order='-1';c.classList.add('match');}});}
const artBase=new URL('art/',document.currentScript.src).href;
const fail=i=>{if(!i.hasAttribute('data-fallback'))return i.classList.add('failed');i.removeAttribute('data-fallback');i.removeAttribute('srcset');i.alt='';i.src=artBase+'backdrop.svg';};
d.addEventListener('error',e=>{if(e.target.classList?.contains('pic'))fail(e.target);},true);
d.querySelectorAll('img.pic').forEach(i=>{if(i.complete&&!i.naturalWidth)fail(i);});
const CAPTCHA_FAILED='The captcha could not verify this browser. Please send your enquiry on WhatsApp, or open this page in Chrome or Safari.';
const captcha=(box,failed)=>{const st=box.closest('form')?.querySelector('[role=status]');if(failed)box.dataset.failed='1';else delete box.dataset.failed;if(st&&(failed||st.textContent===CAPTCHA_FAILED))st.textContent=failed?CAPTCHA_FAILED:'';};
d.querySelectorAll('.cf-turnstile').forEach((box,i)=>{window['kyFail'+i]=()=>{captcha(box,true);return true;};window['kyOk'+i]=()=>captcha(box,false);box.dataset.errorCallback='kyFail'+i;box.dataset.callback='kyOk'+i;});
if(d.querySelector('.cf-turnstile')){const s=d.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js';s.async=true;d.head.append(s);}
window.kySite={init:()=>{analytics();init();fill();countdowns();updates();const i=d.querySelector('[data-help]'),q=new URLSearchParams(location.search).get('q');if(i&&q){i.value=q;help(q);}}};window.kySite.init();})();

/* Hotel price calculator. Selling rates come from the form's data attribute; no extra occupancy charge is added. */
(()=>{const d=document,inr=n=>'₹'+n.toLocaleString('en-IN'),day=864e5;
const run=(f,changed)=>{const q=n=>f.querySelector('[name="'+n+'"]'),num=(n,lo)=>Math.max(lo,Math.floor(Number(q(n).value)||0));
 const table=JSON.parse(f.dataset.rates),min=+f.dataset.min,per=+f.dataset.perRoom;const h=table.find(x=>x.slug===q('hotel').value)||table[0];
 const plans=Object.keys(h.plans),sel=q('plan');if([...sel.options].map(o=>o.value).join()!==plans.join()){const old=sel.value;sel.replaceChildren(...plans.map(p=>new Option(p,p)));sel.value=plans.includes(old)?old:plans[0];}
 const ci=q('checkin'),co=q('checkout'),nights=q('nights');
 if(ci.value){co.min=new Date(Date.parse(ci.value)+day).toISOString().slice(0,10);
  if(changed==='nights'||!co.value||co.value<=ci.value)co.value=new Date(Date.parse(ci.value)+Math.max(1,num('nights',1))*day).toISOString().slice(0,10);
  else nights.value=Math.round((Date.parse(co.value)-Date.parse(ci.value))/day);}
 const n=num('nights',1),rooms=num('rooms',1),adults=num('adults',1),kids=num('children',0),beds=num('beds',0),rate=h.plans[sel.value],total=rate*n*rooms;
 const custom=[];if(n<min)custom.push('Minimum stay is '+min+' nights.');if(adults>rooms*per)custom.push('More than '+per+' adults per room: add a room or ask for a quotation.');if(kids||beds)custom.push('Child and extra-bed charges are quoted separately.');
 f.querySelector('[data-line]').textContent=inr(rate)+' × '+n+(n===1?' night':' nights')+' × '+rooms+(rooms===1?' room':' rooms');
 const ok=n>=min&&adults<=rooms*per;
 f.querySelector('[data-total]').textContent=ok?inr(total):'Custom quotation';
 f.querySelector('[data-note]').textContent=custom.concat('Taxes are confirmed in your written quotation.').join(' ');
 const msg=['Namaste, I would like to enquire about a hotel package.','Hotel: '+h.name,'Check-in: '+(ci.value||'to be decided'),'Check-out: '+(co.value||'to be decided'),'Nights: '+n,'Rooms: '+rooms,'Adults: '+adults,'Meal plan: '+sel.value,'Total price: '+(ok?inr(total)+' (taxes to be confirmed)':'please quote')];
 if(kids)msg.push('Children: '+kids);if(beds)msg.push('Extra beds: '+beds);
 f.querySelector('[data-send-wa]').href='https://wa.me/'+f.dataset.wa+'?text='+encodeURIComponent(msg.join('\n'));};
for(const ev of ['input','change'])d.addEventListener(ev,e=>{const f=e.target.closest('form[data-calc]');if(f&&!(ev==='input'&&e.target.type==='number'&&e.target.value===''))run(f,e.target.name);});
const init=()=>d.querySelectorAll('form[data-calc]').forEach(f=>run(f));init();})();
