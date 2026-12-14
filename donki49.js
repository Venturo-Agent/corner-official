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
 const mode=()=>$('input[name=dk-query]:checked').value;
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
     open.click();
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
   const day=[...document.querySelectorAll('.day46,.busan-day')].find(el=>{
     const b=el.getBoundingClientRect();
     const y=el.matches('.day46')?(node('.tab46')?.offsetHeight||0)+Math.min(130,innerHeight*.18):Math.max(190,Math.min(innerHeight*.37,280));
     return b.width&&b.top<=y&&b.bottom>y;
   });
   const trip=node('.dispatch46')?.dataset.journey||
     (document.body.classList.contains('trip')?document.title.split('｜')[0]:'')||
     (guide?.dataset.guide==='korea'?tidy(guide.querySelector('.korea-plan-sheet:not([hidden]) [id^=plan-name-]')):'')||
     (guide?tidy(guide.querySelector('.ink-country')):tidy(node('.arrival:not([hidden]) .arrival-art:not([hidden]) .arrival-place')));
   const label=[trip,day?'第 '+day.id.split('-').at(-1)+' 天　'+tidy(day.querySelector('h2,h4')):''].filter(Boolean).join(' · ');
   const track=tidy(day?.querySelector('.track46,.kr-path'));
   return {label:label||'角落旅行社',detail:[label,track].filter(Boolean).join('\n')};
 }
 function fit(){
   requestAnimationFrame(()=>{if(dlg.open)dlg.dispatchEvent(new Event('fit-content'))});
 }
 function context(){
   const at=viewPosition();
   current=at.label;contextText=at.detail;
   $('#donki-context').textContent=current;
 }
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
 function handOver(text,info){
   handoff.hidden=false;
   $('#dk-draft').value=text;
   $('#dk-copy').textContent='複製訊息';
   editor.hidden=!allowed;
   if(allowed){
     send.querySelector('span').textContent='確認後重送';
     if(!car.hidden)car.disabled=false;
   }
   presentStatus(info);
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
   $('.dk-topics').hidden=$('#donki-context').hidden=active;
   $('#dk-cancel').hidden=!active;
   $('.dk-welcome').textContent=active?'更正聯絡資料':'嗨，想去哪裡走走？';
   $('#dk-intro .dk-note').textContent=active?'下一步確認更正，送出後會補在同一段對話裡。':'下一步先填問題，送出後才會交給角落。';
   $('#dk-intro button span').textContent=active?'核對更正':'和 Donki 聊聊';
 }
 $('#dk-cancel').onclick=()=>{editMode(false);screen(false)};
 function reset(){
   if(pending)return;
   editMode(false);human=false;revision=false;token++;sent=false;fromDraft=false;session='';introText='';values={};topics={};
   form.reset();editor.reset();
   $('input[name=dk-query][value=trip]').checked=true;
   phone.setCustomValidity('');question.setCustomValidity('');
   messages.replaceChildren();status.textContent='';$('#dk-draft').value='';
   car.disabled=car.hidden=handoff.hidden=true;
   back.hidden=editor.hidden=send.disabled=false;
   screen(true);
 }
 open.addEventListener('pointerenter',ev=>{open.parentElement.classList.toggle('on-right',open.getBoundingClientRect().right>innerWidth-160);if(ev.pointerType==='mouse')speaking(cat,1260)});
 open.addEventListener('click',()=>{
   document.dispatchEvent(new Event('cancel-travel'));
   if(!start.hidden)context();
   if(!dlg.open)dlg.show();
   dlg.dispatchEvent(new Event('dock'));speaking(dlg);
 });
 dlg.addEventListener('close',()=>dlg.classList.remove('speaking49'));
 $('#dk-clear').onclick=reset;
 back.onclick=()=>{
   if(pending)return;
   if(sent)editMode(true);
   else topics[mode()]=question.value;
   nickname.value=values.nick||'';phone.value=values.tel||'';
   screen(true);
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
   const now=new Date();editor.elements.date.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
   question.value=topics[mode()]||'';
   question.required=!isCar;
   question.rows=isCar?2:3;
   question.placeholder=isCar?'例如，早上九點出發、兩件大行李、需要兒童座椅':mode()==='other'?'目的地、天數和期待的玩法':'例如，家人同行，能少走些路嗎？';
   $('#dk-message-label').textContent=isCar?'想停留的景點與其他需求（選填）':'想問 Donki 的事';
   $('#dk-notice').textContent=allowed?'傳送後，暱稱、電話與需求會交給角落的 AI 客服與顧問處理。請勿填寫證件或付款資料。':'這裡可先整理需求，再自行貼到角落官方 LINE。';
   send.querySelector('span').textContent=allowed?'送給 Donki':'預覽 LINE 訊息';
   presentStatus('');messages.replaceChildren();
   screen(false);
   reply(values.nick+'，你好！'+(isCar?'告訴我想在哪一天用車，從哪裡出發。':mode()==='other'?'這次想去哪個地方？':fromDraft?'請確認下方的詢問內容。':contextText?'關於「'+current+'」，想先了解什麼？':'想怎麼安排這趟旅行？'));
 });
 function draft(){
   const fields=editor.elements;
   let parts=[];
   if(revision)parts.push('【更正聯絡資料】','姓名：'+values.nick,'電話：'+values.tel);
   if(!sent){
     parts.push('【'+({car:'一日包車',trip:'行程諮詢',other:'其他地點'})[mode()]+'】','姓名：'+values.nick,'電話：'+values.tel);
     if((mode()==='car'||(!fromDraft&&mode()==='trip'))&&contextText)parts.push('正在看的行程：'+contextText);
     if(mode()==='car'){
       parts.push('日期：'+fields.date.value,'人數：'+fields.count.value+' 人',
         '上車：'+fields.from.value.trim(),'下車：'+fields.to.value.trim());
     }
   }
   if(question.value.trim())parts.push(question.value.trim());
   return parts.join('\n');
 }
 editor.addEventListener('submit',async ev=>{
   ev.preventDefault();
   if(pending||editor.hidden||!values.nick)return;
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
     if(!result.pendingHuman&&(!result.reply?.trim()||result.reply.includes('目前客服比較忙')))throw Error('fallback');
     const display=sent?text:message.split('\n').filter(x=>!x.startsWith('姓名：')&&!x.startsWith('電話：')).join('\n');
     reply(revision?'聯絡資料更正，電話末三碼 '+values.tel.slice(-3)+(text?'。'+text:''):display,true);
     if(!sent)introText=message;
     if(revision)introText=introText.replace(/^姓名：.*$/m,()=>'姓名：'+values.nick).replace(/^電話：.*$/m,()=>'電話：'+values.tel);
     revision=false;
     $('#dk-contact-check').textContent='聯絡電話　末三碼 '+values.tel.slice(-3);
     send.querySelector('span').textContent='送給 Donki';
     sent=true;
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
     if(turn===token)handOver(combined,'目前無法確認回覆。原文已保留，請先確認再重送，或複製到角落官方 LINE。');
   }finally{
     clearTimeout(timeout);
     pending=false;send.disabled=back.disabled=$('#dk-clear').disabled=false;
     editor.removeAttribute('aria-busy');question.readOnly=false;fit();
   }
 });
 $('#dk-copy').onclick=async()=>{
   try{await navigator.clipboard.writeText($('#dk-draft').value);presentStatus('已複製，請到角落官方 LINE 貼上再送出。')}
   catch{$('#dk-draft').focus();$('#dk-draft').select();presentStatus('請複製已選取的訊息，再貼到角落官方 LINE。')}
 };
 // Expire closed conversations on a shared device. Keep active retries in this tab only.
 let expiry;
 dlg.addEventListener('close',()=>{clearTimeout(expiry);expiry=setTimeout(()=>{if(!dlg.open)reset()},15*60*1000)});
 dlg.addEventListener('dock',()=>clearTimeout(expiry));
 addEventListener('pagehide',()=>{token++;pending=false;reset();dlg.close()});
})();
