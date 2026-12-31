(function(){var C=window.CONFIG;
function wa(m){return 'https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(m)}
function mail(s,b){return 'mailto:'+C.email+'?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(b)}
document.querySelectorAll('[data-wa]').forEach(function(a){var m=a.dataset.wa;if(a.dataset.url)m+='\nPage: '+location.href;a.href=wa(m)});
document.querySelectorAll('[data-mail]').forEach(function(a){if(!C.email){a.remove();return}a.hidden=false;a.style.display='';if(a.tagName==='A'){a.href=mail(a.dataset.mail,'Namaste! '+a.dataset.mail+'\nPage: '+location.href);if(a.dataset.show)a.textContent='Email '+C.email}});
document.querySelectorAll('[data-tel]').forEach(function(a){if(C.phone)a.href='tel:'+C.phone;else a.remove()});
var x=document.getElementById('extra');if(x){[['address','Address'],['hours','Support hours'],['instagram','Instagram'],['facebook','Facebook'],['youtube','YouTube']].forEach(function(k){var v=C[k[0]];if(!v)return;var p=document.createElement('p');p.textContent=k[1]+': ';if(/^https:/.test(v)){var a=document.createElement('a');a.href=v;a.textContent=v;p.appendChild(a)}else p.textContent+=v;x.appendChild(p)})}
document.querySelectorAll('form.planner').forEach(function(f){
 var d=f.querySelector('[type=date]');if(d)d.min=new Date().toLocaleDateString('en-CA');
 f.addEventListener('submit',function(e){e.preventDefault();
  var get=function(k){return +((f.elements[k]||{}).value||0)};
  var n=get('Total travellers'),s=get('Adults')+get('Children')+get('Senior citizens'),st=f.querySelector('.status');
  if(s&&s!==n){st.textContent='Adults + children + senior citizens should equal total travellers. Count seniors separately from adults.';return}
  var lines=['Namaste! Please help me plan my yatra.'];new FormData(f).forEach(function(v,k){if(String(v).trim())lines.push(k+': '+v)});
  var body=lines.join('\n');
  if(e.submitter&&e.submitter.value==='mail'){location.href=mail('Yatra enquiry: '+f.elements['Yatra'].value,body);st.textContent='Your email app should open with the message filled in. It is not sent until you press Send there.'}
  else{window.open(wa(body),'_blank')||(location.href=wa(body));st.textContent='WhatsApp is opening. Press Send there to deliver your enquiry.'}})})})();
