'use strict';
(()=>{
 const $=(s,el=document)=>el.querySelector(s),all=(s,el=document)=>[...el.querySelectorAll(s)];
 const modal=$('#consult'), form=$('form',modal), place=form.elements.namedItem('where'), draft=$('.draft',modal);
 const text=$('textarea',draft), desk=$('#harbour'), alternatives=$('.svc-places'), motion=matchMedia('(prefers-reduced-motion: reduce)');
 const interest=$('.svc-interest',form);
 function setFocusTopic(detail=''){
   if(!interest)return;
   interest.hidden=!detail;
   const checkbox=$('input',interest);
   checkbox.checked=Boolean(detail);checkbox.value=detail;
   $('span',interest).textContent=detail;
 }
 const official='https://line.me/R/oaMessage/%40476grveu', mail='mailto:sales@cornertravel.com.tw';
 const greeting=context=>context?'角落旅行社您好，我想詢問'+context+'，謝謝！':'';
 const chatUrl=body=>official+(body?'/?'+encodeURIComponent(body):'');
 const mailUrl=(body,context)=>mail+'?subject='+encodeURIComponent('旅行詢問'+(context?'・'+context:''))+'&body='+encodeURIComponent(body);
 function updateLinks(row,where){
   const msg=row.classList.contains('form-channels')?form.inquiryText():greeting(where);
   $('[data-chat]',row).href=chatUrl(msg);
   $('[data-mail]',row).href=mailUrl(msg,where);
 }
 function updateDraft(){
   const email=$('[data-mail-draft]',draft);
   if(email)email.href=mailUrl(text.value,'');
   $('.transfer a',draft).href=chatUrl(text.value.trim());
 }
 function updatePlace(){
   const links=$('.form-channels');
   if(links)updateLinks(links,place.value.trim());
 }
 function setPlace(target){
   form.hidden=false;draft.hidden=true;setFocusTopic();
   place.value=target;place.dataset.hint=target;
   place.placeholder='輸入城市、國家或多個地點';
   text.value='';updateDraft();updatePlace();
   if(alternatives)alternatives.selectedIndex=0;
 }
 all('.svc-links').forEach(el=>updateLinks(el,el.dataset.context));
 place.addEventListener('input',()=>setFocusTopic());
 form.addEventListener('input',updatePlace);
 form.addEventListener('change',updatePlace);
 all('.consult').forEach(btn=>btn.addEventListener('click',()=>{
   if(btn.hasAttribute('data-guide-consult')&&(place.value!==btn.dataset.where||btn.dataset.focusTopic)){
     setPlace(btn.dataset.where);
   }
   if(btn.dataset.focusTopic)setFocusTopic(btn.dataset.focusTopic);
   else if(interest&&!interest.hidden&&place.value!=='釜山五天四夜')setFocusTopic();
   updatePlace();modal.scrollTop=0;
 }));
 text.addEventListener('input',updateDraft);
 form.addEventListener('submit',()=>{updateDraft();modal.scrollTop=0});
 $('.edit',draft).addEventListener('click',()=>{modal.scrollTop=0});
 all('[data-other-trip]').forEach(btn=>btn.addEventListener('click',()=>{
   document.dispatchEvent(new Event('cancel-travel'));
   setPlace('');
   if(window.cornerLake)window.cornerLake.enter(btn);else modal.showModal();
   modal.scrollTop=0;
   if(!window.cornerLake)place.focus({preventScroll:true});
 }));
 alternatives?.addEventListener('change',()=>{
   if(!alternatives.value)return;
   const free=alternatives.value==='custom';
   setPlace(free?'':alternatives.value);
   if(free)place.focus();
 });
 if(!desk)return;
 const pins=all('.chart-pin',desk), stack=all('.day-letter',desk), page=$('.postday',desk);
 const extra=$('.add-details',desk), row=$('.chart-channels',desk), map=$('.harbour-map'), photo=$('.postcards');
 let day=-1, x0=0,y0=0;
 function selectDay(i,animate=true){
   i=(i+pins.length)%pins.length;
   if(i===day)return;
   const sign=(i-day+pins.length)%pins.length<=2?1:-1;
   day=i;
   pins.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===day)));
   stack.forEach((card,k)=>card.hidden=k!==day);
   const active=stack[day];
   page.textContent='Day '+(day+1);
   extra.dataset.focusTopic=active.dataset.context.split('特別想了解')[1];
   updateLinks(row,active.dataset.context);
   map.dataset.day=day+1;
   if(animate&&!motion.matches){
     photo.getAnimations().forEach(a=>a.cancel());
     photo.animate([{transform:'translateX('+sign*17+'px) rotate('+sign*1.5+'deg)',opacity:.35},{transform:'none',opacity:1}],{duration:375,easing:'cubic-bezier(.18,.72,.22,1)'});
   }
 }
 function show(index){
   document.dispatchEvent(new Event('cancel-travel'));
   selectDay(index,false);
   if(!desk.open)desk.showModal();
   desk.scrollTop=0;
 }
 pins.forEach((p,i)=>p.onclick=()=>selectDay(i));
 all('[data-turn]',desk).forEach(btn=>btn.onclick=()=>selectDay(day+Number(btn.dataset.turn)));
 desk.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();selectDay(day+(e.key==='ArrowLeft'?-1:1));
   if(e.target.matches('.chart-pin'))pins[day].focus({preventScroll:true});
 });
 photo.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 photo.addEventListener('touchend',e=>{
   const t=e.changedTouches[0],dx=t.clientX-x0;
   if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(t.clientY-y0)*1.5)selectDay(day+(dx<0?1:-1));
 },{passive:true});
 $('[data-open-chart]').onclick=()=>{
   const selected=$('#plan-sheet-busan .busan-stations a[aria-current]');
   show(selected?Number(selected.hash.slice(-1))-1:0);
 };
 const query=new URLSearchParams(location.search);
 if(query.get('ask')==='busan'){
   window.addEventListener('DOMContentLoaded',()=>{
     const n=Number(location.hash.match(/^#busan-day-([1-5])$/)?.[1])||3;
     show(n-1);
     const clean=new URL(location.href);clean.searchParams.delete('ask');
     desk.addEventListener('close',()=>history.replaceState(history.state,'',clean),{once:true});
   },{once:true});
 }
})();
