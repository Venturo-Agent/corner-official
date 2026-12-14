// Donki uses the public site identifier issued for embedding the Corner website widget.
// Only ERP handles the provider and conversation records. Never save a visitor's details in URLs/storage.
(() => {
 const dlg=document.querySelector('#donki46'), open=document.querySelector('.donki-float47 button');
 if(!dlg||!open)return;
 const $=s=>dlg.querySelector(s), start=$('#dk-start'), form=$('#dk-intro'), room=$('#dk-dialogue'),
       editor=$('#dk-send'), car=$('.dk-car'), question=$('#dk-text'), messages=$('#dk-thread'),
       status=$('#dk-status'), send=$('#dk-send button'), back=$('#dk-back'), handoff=$('#dk-handoff'),
       nickname=form.elements.nickname, phone=form.elements.phone, cat=open.querySelector('.dk-cat');
 const allowed=['https://www.cornertravel.com.tw','https://cornertravel.com.tw'].includes(location.origin);
 const endpoint='https://erp.venturo.tw/api/website/chat';
 const siteKey='wsc_dce1a4c06f9c3dbf463454258e368ea0';
 let topic='trip', requestedPlace='', routeSource=null, carOrigin='', carFollowup=false, awaitingCheck=false;
 const heldTrips=new Map();
 const mode=()=>topic;
 const menu=$('.dk-topics'), change=$('#dk-reselect'), routeBox=$('.dk-current50');
 const defaultPickup=document.body.dataset.pickup||'';
 const triggerPlace=()=>document.querySelector('.filters button[aria-pressed=true]')?.dataset.place;
 let lastButton=open;
 const phoneLayout=matchMedia('(max-width:760px)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tidy=elem=>elem?.textContent.trim().replace(/\s+/g,' ')||'';
 let current='', contextText='', introText='', pending=false, sent=false, session='', topics={}, values={};
 let token=0, fromDraft=false, editing=false, human=false, revision=false;
 function adjustHeight(){
   dlg.style.setProperty('--dk-space',(visualViewport?.height||innerHeight)+'px');
   if(dlg.open)fit();
 }
 visualViewport?.addEventListener('resize',adjustHeight);
 adjustHeight();
 document.querySelector('.to-donki49')?.addEventListener('click',()=>{
   if(pending)return;
   const lake=document.querySelector('#consult');
   const note=lake.querySelector('.draft textarea').value.trim();
   const transfer=()=>{
     reset();
     topics.trip=note;
     fromDraft=!!note;
     showPanel(open,"trip");
     if(fromDraft)$('#donki-context').textContent='已帶入你的詢問內容，下一步可修改。';
   };
   lake.addEventListener('close',transfer,{once:true});
   if(window.cornerLake)window.cornerLake.leave();else lake.close();
 });
 function speaking(elem,ms=1750){
   if(reduced.matches)return;
   clearTimeout(elem.stopVoice);
   elem.classList.remove('speaking49');
   void elem.offsetWidth;
   elem.classList.add('speaking49');
   elem.stopVoice=setTimeout(()=>elem.classList.remove('speaking49'),ms);
 }
 function viewPosition(){
   const node=s=>document.querySelector(s);
   const guide=document.body.classList.contains('destination-reading')?node('.destination-guide:not([hidden])'):null;
   const day=[...document.querySelectorAll('.day46,.busan-day,.leaf52')].find(el=>{
     const b=el.getBoundingClientRect();
     const y=el.matches('.day46')?(node('.tab46')?.offsetHeight||0)+Math.min(130,innerHeight*.18):Math.max(190,Math.min(innerHeight*.37,280));
     return b.width&&b.top<=y&&b.bottom>y;
   });
   const openBook=day?.closest('[data-volume52]')||guide?.querySelector('.choice47:not([hidden]) [data-volume52],.pages52 [data-volume52]');
   const trip=openBook?.dataset.name52||node('.dispatch46')?.dataset.journey||
     (document.body.classList.contains('trip')?document.title.split('｜')[0]:'')||
     (guide?.dataset.guide==='korea'?tidy(guide.querySelector('.korea-plan-sheet:not([hidden]) [id^=plan-name-]')):'')||
     (guide?tidy(guide.querySelector('.ink-country')):tidy(node('.arrival:not([hidden]) .arrival-art:not([hidden]) .arrival-place')));
   const label=[trip,day?'第 '+day.id.split('-').at(-1)+' 天　'+tidy(day.querySelector('h2,h4')):''].filter(Boolean).join(' · ');
   const track=tidy(day?.querySelector('.track46,.kr-path,.path52'));
   const picture=day?.querySelector('.kr-landscape img,.print47 button img,.landscape52 img')||node('.postcard-scene img,.hero48 img,.cover46 img');
   if(!day && !trip && triggerPlace() && triggerPlace()!=='全部')return {label:triggerPlace(),detail:triggerPlace()};
   return {picture,label:label||'',detail:[label,track].filter(Boolean).join('\n')};
 }
 function fit(){
   requestAnimationFrame(()=>{if(dlg.open)dlg.dispatchEvent(new Event('fit-content'))});
 }
 function context(){
   const at=viewPosition();
   current=at.label;contextText=at.detail;
   if(routeSource){
     current=routeSource.dataset.route50;
     contextText=current+'（'+routeSource.dataset.pick50+'往返）';
     at.picture=routeSource.closest('.day-option50,[data-volume52]')?.querySelector('.folio-image img,.landscape52 img');
   }else if(requestedPlace){current=requestedPlace;contextText=requestedPlace}
   if(form.hidden||topic!=='other'){
     routeBox.hidden=!current;
     $('#donki-context').textContent=current;
     const thumb=$('.dk-current50 img');
     thumb.hidden=!at.picture||!!requestedPlace;
     if(!thumb.hidden)thumb.src=at.picture.currentSrc||at.picture.src;
   }
   $('[data-topic="trip"] span').textContent=current?'想調整這趟行程':'規劃一趟旅行';
   $('[data-topic="other"] span').textContent=current?'問其他目的地':'幫我挑目的地';
 }
 dlg.addEventListener('voice51',()=>speaking(dlg,1350));
 function reply(text,fromGuest=false){
   const row=document.createElement('p');
   row.className=fromGuest?'guest49':'donki49';
   row.textContent=text;
   messages.append(row);
   messages.scrollTop=messages.scrollHeight;
   if(!fromGuest)speaking(dlg,Math.min(4500,Math.max(1100,text.length*65)));
   fit();
 }
 function presentStatus(text){
   status.textContent=text;
   fit();
 }
 // 先顯示收件狀態，再提供原文。回到表單只供編輯，絕不自動重送。
 editor.before(status);
 const review=document.createElement('button');
 review.type='button';review.id='dk-review';review.hidden=true;
 review.textContent='返回編輯';
 const reminder=document.createElement('p');
 reminder.className='dk-note';
 reminder.textContent='關閉對話 15 分鐘後會清除原文。';
 $('#dk-draft').after(reminder);
 handoff.append(review);
 review.addEventListener('click',()=>{
   if(pending||!awaitingCheck||review.hidden)return;
   awaitingCheck=false;handoff.hidden=true;editor.hidden=false;back.hidden=false;
   send.querySelector('span').textContent='確認後重送';
   presentStatus('請先向角落確認尚未收到，再重新送出。');
   status.focus({preventScroll:true});fit();
 });
 function handOver(text,info){
   awaitingCheck=allowed;
   handoff.hidden=false;
   $('#dk-draft').value=text;
   $('#dk-copy').textContent='複製訊息';
   editor.hidden=true;back.hidden=allowed;review.hidden=!allowed;
   if(!car.hidden)car.disabled=false;
   presentStatus(info);
   if(dlg.open){
     status.focus({preventScroll:true});
     dlg.scrollTop=0;
   }
   speaking(dlg);
 }
 function screen(isStart){
   start.hidden=!isStart;room.hidden=isStart;
   dlg.scrollTop=0;
   if(isStart&&!editing)context();
   $('#dk-contact-check').textContent=values.tel?('聯絡電話　'+(sent?'末三碼 '+values.tel.slice(-3):values.tel)):'';

   fit();
 }
 function editMode(active){
   editing=active;
   menu.hidden=true;form.hidden=false;change.hidden=active;routeBox.hidden=active||!current||topic==='other';
   $('#dk-cancel').hidden=!active;
   $('.dk-welcome').textContent=active?'更正聯絡資料':'想從哪裡開始？';
   $('#dk-intro .dk-note').textContent=active?'下一步確認更正，送出後會補在同一段對話裡。':'下一步先填問題，送出後才會交給角落。';
   $('#dk-intro button span').textContent=active?'核對更正':'下一步';
 }
 $('#dk-cancel').onclick=()=>{editMode(false);screen(false)};
 function reset(){
   dlg.dispatchEvent(new Event("clear51"));
   if(pending)return;
   editMode(false);human=false;revision=false;token++;sent=false;fromDraft=false;session='';introText='';values={};topics={};
   form.reset();editor.reset();
   topic='trip';requestedPlace='';routeSource=null;carOrigin='';carFollowup=false;awaitingCheck=false;heldTrips.clear();
   phone.setCustomValidity('');question.setCustomValidity('');
   messages.replaceChildren();status.textContent='';$('#dk-draft').value='';
   car.disabled=car.hidden=handoff.hidden=true;
   back.hidden=editor.hidden=send.disabled=false;
   screen(true);chooseService('');
 }
 function loadCharter(){
   const pick=routeSource?.dataset.pick50||defaultPickup;
   const stops=routeSource?.dataset.stops50||document.body.dataset.stops;
   const key=routeSource?.dataset.route50||requestedPlace||contextText||'general';
   if(carOrigin===key)return;
   const f=editor.elements;
   if(carOrigin)heldTrips.set(carOrigin,[f.from.value,f.to.value,topics.car||'']);
   const meeting=pick?pick+'飯店':'';
   const note=stops?'想停留的地方：'+stops+'。':'';
   [f.from.value,f.to.value,topics.car]=heldTrips.get(key)||[meeting,meeting,note];
   carOrigin=key;
 }
 function configureCar(){
   const now=new Date();
   editor.elements.date.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 }
 function chooseService(name){
   dlg.dispatchEvent(new CustomEvent('dkservice',{detail:name}));
   topic=name||'trip';
   menu.hidden=!!name;form.hidden=!name;change.hidden=!name;
   if(!name){requestedPlace='';routeSource=null}
   context();
   routeBox.hidden=topic==='other'||!current;
   $('.dk-welcome').textContent=!name?(current?'這趟想怎麼走？':'想從哪裡開始？'):topic==='car'?'安排一日包車':topic==='other'?'想去哪裡看看？':'和 Donki 聊行程';
   $('#dk-intro button span').textContent=topic==='car'?'下一步，填寫用車需求':'下一步，寫下想問的事';
   if(topic==='car')loadCharter();
   if(fromDraft&&name==='trip'){
     routeBox.hidden=false;
     $('.dk-current50 img').hidden=true;
     $('#donki-context').textContent='已帶入你的詢問內容，下一步可修改。';
   }
   dlg.scrollTop=0;fit();
 }
 for(const button of menu.querySelectorAll('[data-topic]'))button.onclick=()=>{
    chooseService(button.dataset.topic);
    if(!phoneLayout.matches)nickname.focus({preventScroll:true});else change.focus({preventScroll:true});
 };
 dlg.addEventListener('charter52',event=>{
   if(pending||sent||editing||awaitingCheck||start.hidden){
     event.preventDefault();return;
   }
   chooseService('car');
   const text=event.detail;
   if(text&&!(topics.car||'').includes(text))topics.car=[topics.car,text].filter(Boolean).join('\n').slice(0,question.maxLength);
   nickname.focus({preventScroll:true});
 });
 change.onclick=()=>{const prev=topic;chooseService('');$('[data-topic="'+prev+'"]').focus({preventScroll:true})};
 open.addEventListener('pointerenter',ev=>{
   open.parentElement.classList.toggle('on-right',open.getBoundingClientRect().right>innerWidth-258);
   const label=viewPosition().label;
   open.querySelector('.dk-whisper').textContent=defaultPickup?'想從'+defaultPickup.slice(0,2)+'包車出發？':label?'想把這趟行程改一改？':'想去哪裡？和我聊聊';
   if(ev.pointerType==='mouse')speaking(cat,1080)
 });
 function showPanel(source,request){
   if(request)dlg.dispatchEvent(new Event("showservices51"));
   document.dispatchEvent(new Event('cancel-travel'));
   lastButton=source;
   if(request&&!pending&&!editing&&!awaitingCheck){
     const selected=triggerPlace();
     const target=source.hasAttribute('data-route50')?source:null;
     const place=target?'':source.dataset.place||((selected&&selected!=='全部')?selected:'');
     if(request==='car'&&sent&&!human&&!revision){
       if(carFollowup)topics.car=question.value;
       routeSource=target;requestedPlace=place;context();loadCharter();
       carFollowup=true;car.disabled=car.hidden=editor.hidden=false;
       handoff.hidden=true;configureCar();question.required=false;question.rows=2;
       question.placeholder='想停留的景點、行李與兒童座椅需求';
       const prior=question.value.trim();
       question.value=topics.car||'';
       if(prior&&!heldTrips.size&&prior!==question.value)question.value=[question.value,prior].filter(Boolean).join('\n');
       $('#dk-message-label').textContent='想停留的景點與其他需求（選填）';
       send.querySelector('span').textContent='補充用車需求';
       presentStatus((current?current+'　':'')+'將補在同一段對話裡。');
     }else if(!sent){routeSource=target;requestedPlace=place}
   }
   if(request==='car'&&start.hidden&&!pending&&!sent&&!editing&&!awaitingCheck){
      topics[topic]=question.value;
      screen(true);
   }
   if(!start.hidden&&!editing){
     chooseService(request||(form.hidden?'':topic));
   }
   if(!dlg.open){if(phoneLayout.matches)dlg.showModal();else dlg.show();}
   open.setAttribute('aria-expanded','true');
   dlg.dispatchEvent(new Event('dock'));speaking(dlg);
   if(request&&start.hidden&&!pending&&!carFollowup&&!awaitingCheck)presentStatus('要另問包車，請選「重新開始」另開一段對話。');
 }
 open.addEventListener('click',()=>showPanel(open));
 for(const btn of document.querySelectorAll('[data-charter],[data-concierge]'))btn.addEventListener('click',()=>showPanel(btn,btn.hasAttribute('data-charter')?'car':''));
 dlg.addEventListener('close',()=>{
   dlg.classList.remove('speaking49');open.setAttribute('aria-expanded','false');
   if(lastButton!==open&&lastButton.isConnected&&lastButton.getClientRects().length)lastButton.focus({preventScroll:true});
 });
 $('#dk-clear').onclick=reset;
 back.onclick=()=>{
   if(pending)return;
   if(sent)editMode(true);
   else topics[mode()]=question.value;
   nickname.value=values.nick||'';phone.value=values.tel||'';
   screen(true);if(!sent)chooseService(topic);
 };
 phone.addEventListener('input',()=>phone.setCustomValidity(''));
 question.addEventListener('input',()=>question.setCustomValidity(''));
 form.addEventListener('submit',ev=>{
   ev.preventDefault();
   if(pending||(sent&&!editing))return;
   const mobile=phone.value.trim().replace(/[\s()-]/g,'');
   if(!/^(?:09\d{8}|0[2-8]\d{7,8}|\+[1-9]\d{7,14}|8869\d{8})$/.test(mobile)){
     phone.setCustomValidity('請填手機或含區碼的市話，國際電話請加 + 國碼。');phone.reportValidity();return;
   }
   values={nick:nickname.value.trim(),tel:mobile};
   if(editing){
     editMode(false);revision=true;
     editor.hidden=false;handoff.hidden=true;
     question.required=false;
     $('#dk-message-label').textContent='一併補充（選填）';
     $('#dk-notice').textContent='確認暱稱與聯絡電話，送出後角落顧問會收到更正。';
     send.querySelector('span').textContent='送出聯絡資料更正';
     presentStatus('');screen(false);
     $('#dk-contact-check').textContent=values.nick+'　'+values.tel;
     return;
   }
   const isCar=mode()==='car';
   car.disabled=car.hidden=!isCar;
   editor.hidden=false;handoff.hidden=true;
   if(isCar)configureCar();
   question.value=topics[mode()]||'';
   question.required=!isCar;
   question.rows=isCar?2:3;
   question.placeholder=isCar?'例如，早上九點出發、兩件大行李、需要兒童座椅':mode()==='other'?'出發月份、天數和想做的事':'例如，家人同行，能少走些路嗎？';
   $('#dk-message-label').textContent=isCar?'想停留的景點與其他需求（選填）':'想問 Donki 的事';
   $('#dk-notice').textContent=allowed?'傳送後，暱稱、電話與需求會交給角落的 AI 客服與顧問處理。請勿填寫證件或付款資料。':'這裡可先整理需求，再自行貼到角落官方 LINE。';
   send.querySelector('span').textContent=allowed?'送給 Donki':'預覽 LINE 訊息';
   presentStatus('');messages.replaceChildren();
   screen(false);
   reply(values.nick+'，你好！'+(isCar?'告訴我想在哪一天用車，從哪裡出發。':mode()==='other'?'有想去的城市嗎？也可以告訴我喜歡的風景。':fromDraft?'請確認下方的詢問內容。':contextText?'關於「'+current+'」，想先了解什麼？':'想怎麼安排這趟旅行？'));
 });
 function draft(){
   const fields=editor.elements;
   let parts=[];
   if(revision)parts.push('【更正聯絡資料】','姓名：'+values.nick,'電話：'+values.tel);
   if(!sent){
     parts.push('【'+({car:'一日包車',trip:'行程諮詢',other:'其他地點'})[mode()]+'】','姓名：'+values.nick,'電話：'+values.tel);
     if(!fromDraft&&mode()==='trip'&&contextText)parts.push('正在看的行程：'+contextText);
   }
   if(!car.hidden){
     if(carFollowup)parts.push('【一日包車】');
     if(requestedPlace)parts.push('包車目的地：'+requestedPlace);
     else if(contextText)parts.push('正在看的行程：'+contextText);
     parts.push('日期：'+fields.date.value,'人數：'+fields.count.value+' 人',
       '上車：'+fields.from.value.trim(),'下車：'+fields.to.value.trim());
   }
   if(question.value.trim())parts.push(question.value.trim());
   return parts.join('\n');
 }
 editor.addEventListener('submit',async ev=>{
   ev.preventDefault();
   if(pending||editor.hidden||!values.nick||awaitingCheck)return;
   if(question.required&&!question.value.trim()){
     question.setCustomValidity('請寫下想問的問題。');question.reportValidity();return;
   }
   if(!car.disabled)for(const field of [editor.elements.from,editor.elements.to]){
     if(!field.value.trim()){field.value='';field.reportValidity();return;}
   }
   const message=draft();
   if(!allowed){
     handOver(message,'還沒送出。複製後請貼到角落官方 LINE，再按傳送。');return;
   }
   const text=question.value.trim(), combined=revision?message:[introText,message].filter(Boolean).join('\n');
   const turn=++token;
   session=session||crypto.randomUUID();
   handoff.hidden=true;
   pending=true;
   send.disabled=true;back.disabled=true;$('#dk-clear').disabled=true;
   question.readOnly=true;
   if(!car.hidden)car.disabled=true;
   presentStatus('Donki 正在看你的訊息…');
   editor.setAttribute('aria-busy','true');
   const ctrl=new AbortController();
   const timeout=setTimeout(()=>ctrl.abort(),60000);
   try{
     const res=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
       headers:{'Content-Type':'application/json'},body:JSON.stringify({siteKey,sessionId:session,message}),signal:ctrl.signal});
     if(!res.ok)throw Error('unavailable');
     const result=await res.json();
     if(turn!==token)return;
     if(!result.pendingHuman&&(!result.reply?.trim()||result.reply.includes('目前客服比較忙'))){
       handOver(combined,'目前無法確認客服是否收到。請先用 LINE 或電話確認，避免重複送出。');
       return;
     }
     const display=sent&&!carFollowup?text:message.split('\n').filter(x=>!x.startsWith('姓名：')&&!x.startsWith('電話：')).join('\n');
     reply(revision?'聯絡資料更正，電話末三碼 '+values.tel.slice(-3)+(text?'。'+text:''):display,true);
     if(!sent)introText=message;
     if(revision)introText=introText.replace(/^姓名：.*$/m,()=>'姓名：'+values.nick).replace(/^電話：.*$/m,()=>'電話：'+values.tel);
     revision=false;
     $('#dk-contact-check').textContent='聯絡電話　末三碼 '+values.tel.slice(-3);
     send.querySelector('span').textContent='送給 Donki';
     sent=true;carFollowup=false;
     car.disabled=car.hidden=true;back.hidden=false;back.textContent='修改資料';
     question.value='';question.required=true;question.rows=2;
     question.placeholder='繼續問 Donki';$('#dk-message-label').textContent='接著聊';
     $('#dk-notice').textContent='由 AI 協助回覆，預訂與報價以專人確認為準。';
     presentStatus('');
     if(result.pendingHuman||human){
       human=true;
       reply('已交給角落顧問，這裡暫停自動回覆。急件可直接打電話或加 LINE。');
       editor.hidden=true;
     }else reply(result.reply.trim());
     nickname.value=phone.value='';
   }catch{
     if(turn===token)handOver(combined,'目前無法確認收件。請先用 LINE 或電話向角落確認，避免重複送出。');
   }finally{
     clearTimeout(timeout);
     pending=false;send.disabled=back.disabled=$('#dk-clear').disabled=false;
     editor.removeAttribute('aria-busy');question.readOnly=false;fit();
   }
 });
 $('#dk-copy').onclick=async()=>{
   const turn=token;
   try{
     await navigator.clipboard.writeText($('#dk-draft').value);
     if(turn!==token||handoff.hidden)return;
     $('#dk-copy').textContent='已複製訊息';
     presentStatus(allowed?'已複製。收件狀態仍待確認，請先向角落查詢。':'已複製，請到角落官方 LINE 貼上再送出。');
   }catch{
     if(turn!==token||handoff.hidden)return;
     $('#dk-draft').focus();$('#dk-draft').select();
     presentStatus(allowed?'請複製已選取的訊息。送出前請先向角落確認是否收到。':'請複製已選取的訊息，再貼到角落官方 LINE。');
   }
 };
 // Expire closed conversations on a shared device. Keep active retries in this tab only.
 let expiry;
 dlg.addEventListener('close',()=>{clearTimeout(expiry);expiry=setTimeout(()=>{if(!dlg.open)reset()},15*60*1000)});
 dlg.addEventListener('dock',()=>clearTimeout(expiry));
 addEventListener('pagehide',()=>{token++;pending=false;reset();dlg.close()});
})();
