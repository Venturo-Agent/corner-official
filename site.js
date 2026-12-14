'use strict';
(()=>{
 const $=(s,o=document)=>o.querySelector(s), all=(s,o=document)=>[...o.querySelectorAll(s)];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const mast=$('.mast'),menu=$('.hamb'), gs=window.gsap;
 if(gs&&window.ScrollTrigger){gs.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true})}
 const goMenu=on=>{
   mast.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);
   menu.setAttribute('aria-label',on?'關閉選單':'開啟選單');
 };
 menu.onclick=()=>goMenu(!mast.classList.contains('open'));
 document.addEventListener('click',e=>{if(!menu.contains(e.target))goMenu(false)});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&mast.classList.contains('open')){goMenu(false);menu.focus()}});
 matchMedia('(min-width:901px)').addEventListener('change',()=>goMenu(false));
 const navigate=href=>{
   let el=$(href);if(!el)return;
   if (el.matches('details')) el.open=true;
   document.dispatchEvent(new Event('cancel-travel'));
   el.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});
   if(location.hash!==href)history.pushState({},'',href);
 };
 all('a[href^="#"]:not(.consult):not([data-leaf52]):not([data-stop56])').forEach(a=>a.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();navigate(a.hash)});
 const form=$('#consult form'), draft=$('.draft'), message=$('textarea',draft);
 const party = form.elements.namedItem('size');
 const stepButtons = all('[data-step]',form);
 const syncParty = () => {
   const count = Number(party.value);
   stepButtons[0].disabled = !count || count <= Number(party.min);
   stepButtons[1].disabled = count >= Number(party.max);
 };
 stepButtons.forEach(button => button.addEventListener('click', () => {
   const next = Math.trunc(Number(party.value) || 0) + Number(button.dataset.step);
   party.value = String(Math.min(Number(party.max), Math.max(Number(party.min), next)));
   party.dispatchEvent(new Event('input', {bubbles:true}));
 }));
 party.addEventListener('input',syncParty);
 syncParty();
 const copyButton = $('.copy',draft);
 function showCopied(copied) {
   copyButton.classList.toggle('done',copied);
   $('.action-label',copyButton).textContent = copied ? '已複製' : '複製訊息';
   $('use',copyButton).setAttribute('href',copied ? '#check' : '#copy');
 }
 message.addEventListener('input', () => showCopied(false));
 all('.consult').forEach(a=>a.onclick=e=>{
   e.preventDefault();
   const volume=document.querySelector('body.destination-reading .destination-guide:not([hidden]) :is(.korea-plan-sheet:not([hidden]),.choice47:not([hidden]),.pages52) [data-guide-consult]');
   const preset=a.dataset.where||volume?.dataset.where||window.atlasDestination?.()||'';
   const changedGuide=(a.hasAttribute('data-guide-consult')||volume)&&preset!==form.where.dataset.hint;
   if(($('#atlas')||changedGuide)&&(changedGuide||!form.where.value||form.where.value===form.where.dataset.hint)){
      form.where.value=preset;
      form.where.dataset.hint=form.where.value;
   }
   if(changedGuide){form.hidden=false;draft.hidden=true}
   document.dispatchEvent(new Event('cancel-travel'));
   if(window.cornerLake)return window.cornerLake.enter(a);
   $('#consult').showModal();
   if (form.hidden) {
     message.focus({preventScroll:true});
   } else if (matchMedia('(pointer:fine)').matches) {
     form.where.focus({preventScroll:true});
   }
 });
 $('.credit-open').onclick=()=>$('#credits').showModal();
 const light=$('#lightbox');
 all('[data-photo]').forEach(btn=>btn.onclick=()=>{
   let img=$('img',btn),target=$('img',light);
   target.src=img.src;target.alt=img.alt;$('figcaption',light).textContent=img.alt;light.showModal();
 });
 all('dialog').forEach(d=>{
   $('.dismiss',d).onclick=()=>d.id==='consult' && window.cornerLake ? window.cornerLake.leave() : d.close();
   d.addEventListener('click',e=>{
     let b=d.getBoundingClientRect();if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close();
   });
 });
 light.querySelector('img').onclick=()=>light.close();
 const status=$('[role=status]',draft);
 function inquiryText(){
   const info=new FormData(form),get=k=>(info.get(k)||'').trim();
   if(!get('where'))return '';
   return ['角落旅行社您好，想詢問'+get('where')+'的旅程安排。',get('when')&&'出發時間　'+get('when'),get('size')&&'同行人數　'+get('size')+' 人',info.has('concern')&&'想了解　'+info.getAll('concern').join('、'),get('topic')&&'也想了解'+get('topic')+'。',get('wish')&&'旅行偏好　'+get('wish'),'再請提供建議與報價，謝謝。'].filter(Boolean).join('\n');
 }
 form.inquiryText=inquiryText;
 form.onsubmit=e=>{
   e.preventDefault();
   const request=inquiryText();
   if(!request){form.where.value='';form.where.reportValidity();return}
   message.value=request;
   showCopied(false);form.hidden=true;draft.hidden=false;
   status.textContent='在 LINE 確認後送出。若未帶入文字，可以複製訊息再貼上。';if(window.cornerLake)window.cornerLake.page(true);else message.focus({preventScroll:true});
 };
 $('.edit').onclick=()=>{form.hidden=false;draft.hidden=true;if(window.cornerLake)window.cornerLake.page(false);else form.where.focus({preventScroll:true})};
 $('.copy').onclick=async()=>{
    message.focus();message.select();let ok=false;
    try{await navigator.clipboard.writeText(message.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
    showCopied(ok);
    status.textContent=ok?'已複製，請到角落官方 LINE 貼上並送出':'請手動複製選取的訊息';
 };
 const reveal=nodes=>{
    if(motion.matches||!gs)return;
    gs.fromTo(nodes,{y:18,opacity:.1},{y:0,opacity:1,duration:.84,stagger:.07,ease:'power3.out',clearProps:'transform,opacity',overwrite:true});
 };
 if(!motion.matches&&gs&&window.ScrollTrigger){
   all('.reveal').forEach(node=>ScrollTrigger.create({trigger:node,start:'top 96%',once:true,onEnter:()=>reveal(node)}));
   all('.about-photo img,.hero-img').forEach(el=>gs.fromTo(el,{yPercent:-5},{yPercent:6,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:.52}}));
   if($('.cover-copy'))gs.from('.cover-copy > *',{y:22,opacity:0,duration:.96,stagger:.09,ease:'power3.out'});
 }
 const catalogue=$('.collection');
 if(catalogue){
   const buttons=all('.filters button,.pace-options button',catalogue);
   const tiles=all('.folio',catalogue);
   const empty=$('.no-trips',catalogue);
   const toggle=$('.place-toggle50',catalogue);
   const inDayView=()=>catalogue.classList.contains('day-focus50');
   const showAreas=visible=>{
     toggle.setAttribute('aria-expanded',String(visible));
     catalogue.classList.toggle('areas-open50',visible);
     toggle.textContent=visible?'收起':'換地點';
   };
   toggle.onclick=()=>showAreas(toggle.getAttribute('aria-expanded')!=='true');
   catalogue.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&inDayView()&&toggle.getAttribute('aria-expanded')==='true'){
       showAreas(false);toggle.focus({preventScroll:true});
     }
   });
   const choose=(kind,country,animate)=>{
     const place=buttons.some(b=>b.dataset.place===country)?country:'全部';
     const days=kind==='1'?'short':kind==='multi'?'long':'all';
     for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.place===place||b.dataset.duration===days);
     const matches=tiles.filter(a=>place==='全部'||a.dataset.country===place);
     tiles.forEach(a=>a.hidden=!matches.includes(a)||(days!=='all'&&a.dataset.duration!==days));
     all('.day-option50',catalogue).forEach(row=>row.hidden=$('a.folio',row).hidden);
     const shown=tiles.filter(a=>!a.hidden);
     const short=days==='short';
     const hasFocus=$('.filters',catalogue).contains(document.activeElement);
     catalogue.classList.toggle('day-focus50',short);
     for(const a of all('#navigation :is([data-day51],[data-tour51])')){
       if(a.hasAttribute('data-day51')===short)a.setAttribute('aria-current','page');
       else a.removeAttribute('aria-current');
     }
     showAreas(false);
     if(short&&hasFocus)toggle.focus({preventScroll:true});
     $('.shelf').classList.toggle('filtered',place!=='全部'||days!=='all');
     $('h1',catalogue).textContent=short?'一日遊':days==='long'?'多日包團':'全部行程';
     const interest=['滑雪','潛水'].includes(place);
     const lead=shown.length?'東京、那霸或大阪，選一座城市出發。從市區飯店接你，當天送回。':'想從別的地方出發？把日期和人數告訴我們，讓顧問幫你查。';
     $('.shelf-lead50').textContent=short?lead:'選個目的地，看看每天去哪裡、吃什麼。天數和停留的地方都能調整。';
     empty.hidden=shown.length>0;
     $('.count50').hidden=!shown.length;
     const city=place==='全部'?'':place;
     const dayArea=[...new Set(shown.map(a=>a.dataset.country))].join('、');
     $('[data-count50]').textContent=(city||(short?dayArea:'全部目的地'))+'　／　'+shown.length+' 條'+(short?'一日包車路線':'行程');
     all('[data-charter]:not([data-route50])',catalogue).forEach(el=>el.dataset.place=city);
     if(!empty.hidden){
       $('[data-ask-place]').textContent=interest?'想安排一天'+place+'接送？':'想在'+place+'包車一天？';
       const cover=matches[0]?.querySelector('img');
       $('figure',empty).hidden=!cover;
       if(cover)$('img',empty).src=cover.getAttribute('src');
     }
     if(animate&&shown.length)reveal(shown);
     window.ScrollTrigger?.refresh();
   };
   function sync(){
     const q=new URLSearchParams(location.search);
     choose(q.get('days'),q.get('place'),false);
   }
   buttons.forEach(button=>button.onclick=()=>{
     const url=new URL(location.href),q=url.searchParams;
     if(button.dataset.duration){
       const d={short:'1',long:'multi'}[button.dataset.duration];
       if(d)q.set('days',d);else q.delete('days');
     }else if(button.dataset.place==='全部')q.delete('place');else q.set('place',button.dataset.place);
     url.hash='';
     if(url.href!==location.href)history.replaceState(history.state,'',url);
     choose(q.get('days'),q.get('place'),true);
   });
   $('[data-more50]').onclick=()=>$('.pace-options [data-duration=long]').click();
   sync();addEventListener('popstate',sync);
 }
 all('[data-hotel]').forEach((button,i,group)=>button.onclick=()=>{
   if(button.getAttribute('aria-pressed')==='true')return;
   group.forEach(b=>b.setAttribute('aria-pressed',b===button));
   const panels=all('.hotel');panels.forEach((p,j)=>p.hidden=i!==j);
   reveal(all('.hotel-gallery,.hotel-note',panels[i]));
   window.ScrollTrigger?.refresh();
 });
 all('.day').forEach(d=>{
   let running,body=$('.day-inner',d),summary=$('summary',d);
   summary.onclick=e=>{
     if(!gs||motion.matches)return;
     e.preventDefault();
     if(running)return;
     const open=!d.open;d.open=true;
     running=gs.fromTo(body,{height:open?0:body.scrollHeight,opacity:open?.18:1},{height:open?body.scrollHeight:0,opacity:open?1:0,duration:.48,ease:'power2.inOut',onComplete:()=>{
       running=null;d.open=open;gs.set(body,{clearProps:'height,opacity'});window.ScrollTrigger?.refresh();
     }});
   };
 });
 // 取自沖繩路線的章節碼頭。底板在目前選項間移動，游標離開即回到實際選項。
 // 由瀏覽器在有變化時補間，靜止時不需要逐格量測。
 function attachRail(rail) {
   const items = all(':scope > a, :scope > button', rail);
   const runner = document.createElement('span');
   runner.className = 'runner';
   runner.setAttribute('aria-hidden','true');
   rail.prepend(runner);
   let pointed = null;
   let focused = null;
   function position() {
     const selected = items.find(item =>
       item.hasAttribute('aria-current') || item.getAttribute('aria-pressed') === 'true');
     const item = pointed || focused || selected || items[0];
     if (!item || !item.offsetWidth) return;
     rail.style.setProperty('--tab-x', item.offsetLeft + 'px');
     rail.style.setProperty('--tab-y', item.offsetTop + 'px');
     rail.style.setProperty('--tab-width', item.offsetWidth + 'px');
     rail.style.setProperty('--tab-height', item.offsetHeight + 'px');
     items.forEach(other => other.classList.toggle('lit',other === item));
     rail.classList.add('rail-ready');
   }
   for (const item of items) {
     item.addEventListener('pointerenter',event => {
       if (event.pointerType !== 'mouse') return;
       pointed = item; position();
     });
     item.addEventListener('focus',() => {
       if (item.matches(':focus-visible')) { focused = item; position(); }
     });
     item.addEventListener('blur',() => { focused = null; position(); });
   }
   rail.addEventListener('pointerleave',() => { pointed = null; position(); });
   rail.addEventListener('pointercancel',() => { pointed = null; position(); });
   const stateChange = new MutationObserver(position);
   stateChange.observe(rail,{subtree:true,attributes:true,attributeFilter:['aria-current','aria-pressed']});
   if (window.ResizeObserver) {
     const sizes = new ResizeObserver(position);
     [rail,...items].forEach(item => sizes.observe(item));
   } else {
     window.addEventListener('resize',position,{passive:true});
   }
   position();
   document.fonts.ready.then(() => { position(); rail.classList.add('rail-motion'); });
 }
 all('[data-rail]').forEach(attachRail);

 // 沿用角落官網的磁吸手感。只移動門框，游標和鍵盤的點擊範圍固定。
 all('.portal-action').forEach(button => {
   let frame = 0;
   function resetDoor() {
     cancelAnimationFrame(frame);
     button.style.removeProperty('--door-x');
     button.style.removeProperty('--door-y');
   }
   button.addEventListener('pointermove', event => {
     if (event.pointerType !== 'mouse' || motion.matches) return;
     const rect = button.getBoundingClientRect();
     const x = (event.clientX - rect.left) / rect.width - .5;
     const y = (event.clientY - rect.top) / rect.height - .5;
     cancelAnimationFrame(frame);
     frame = requestAnimationFrame(() => {
       button.style.setProperty('--door-x', (x * 6).toFixed(2) + 'px');
       button.style.setProperty('--door-y', (y * 4).toFixed(2) + 'px');
     });
   });
   button.addEventListener('pointerleave',resetDoor);
   button.addEventListener('pointercancel',resetDoor);
   motion.addEventListener('change',resetDoor);
 });

 const idx=all('.chapter-rail a[href^="#"]');
 if(idx.length){
   function update(){
     let t=idx.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.35).at(-1)||idx[0];
     if(t.hasAttribute('aria-current'))return;
     idx.forEach(a=>a===t?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
   }
   document.addEventListener('scroll',update,{passive:true});update()
 }
})();
