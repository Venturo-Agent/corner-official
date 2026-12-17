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
 const cities58 = new Map([
   ['日本',['東京','那霸','大阪','京都','札幌']],
   ['韓國',['首爾','釜山','濟州島']],
   ['泰國',['曼谷','清邁','清萊','芭達雅']],
   ['越南',['峴港','會安','河內','胡志明市']],
   ['台灣',['台北','台中','嘉義','台南','高雄','花蓮']],
   ['峇里島',['烏布','水明漾','庫塔']],
   ['新馬',['新加坡','吉隆坡','檳城']],
   ['中國',['上海','杭州','蘇州']],
   ['土耳其',['伊斯坦堡','安塔利亞']],
   ['埃及',['開羅','路克索']]
 ]);
 const drives58=new Map([
   ['東京市區','新倉山淺間公園、河口湖'],
   ['釜山市區','尾浦、青沙浦、廣安里'],
   ['首爾市區','水原華城、華城行宮、八達門市場'],
   ['清邁市區','素帖寺、悟孟寺、藝術村'],
   ['會安市區','美山聖地、會安古城'],
   ['峴港市區','美山聖地、會安古城'],
   ['嘉義市區','觸口、石棹茶園步道']
 ]);
 const whereChoices=['日本','韓國','泰國','越南','台灣'];
 const selectedArea=()=>cities58.has(requestedPlace)?requestedPlace:'';
 let generalHire=false;
 // The individual replies stay in this tab until the guest explicitly confirms.
 const talk=document.createElement('section');
 talk.id='dk-talk';talk.hidden=true;
 talk.innerHTML='<div class="talk-bar"><button type="button" class="talk-prev">上一步</button><span></span><button type="button" class="talk-exit">換個問題</button></div><div class="talk-log" tabindex="0" role="log" aria-label="與 Donki 整理旅程"></div><div class="talk-replies"></div>';
 start.before(talk);
 const log=talk.querySelector('.talk-log'), choices=talk.querySelector('.talk-replies');
 const phoneClean=t=>t.trim().replace(/[\s()-]/g,'');
 const phoneOK=t=>/^(?:09\d{8}|0[2-8]\d{7,8}|\+[1-9]\d{7,14}|8869\d{8})$/.test(phoneClean(t));
 let tour=null, previewState=null;
 function reopenReview(){
   tour=previewState;previewState=null;
   tour.at=tour.steps.length;tour.editing=false;
   talk.hidden=false;dlg.classList.add('guided58');
   handoff.hidden=true;editor.hidden=false;
   if(!tour.supplement){screen(true);form.hidden=false;menu.hidden=true}
   renderTurn();
 }
 const make=(tag,cls,text='')=>{
   const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
 };
 function action(text,handler,cls='talk-answer'){
   const el=make('button',cls,text);el.type='button';el.onclick=handler;return el;
 }
 function line(text,guest=false){
   const el=make('div',guest?'bubble-out51':'bubble-in51');
   if(!guest){
     const img=make('img','portrait51');img.alt='';img.src='/media/donki49/face.webp';el.append(img);
   }
   const body=make('div','words51');body.append(make('p','',text));el.append(body);log.append(el);
 }
 function stopTour(){
   tour=null;talk.hidden=true;dlg.classList.remove('guided58');log.replaceChildren();choices.replaceChildren();
 }
 function startTour(kind=topic){
   const fix=kind==='correct', supplement=kind==='more', hire=kind==='car'||supplement, fields=editor.elements;
   const original=fix||supplement?question.value:topics[kind]||'';
   const initial={
     nickname:nickname.value.trim()||values.nick||'',phone:phone.value.trim()||values.tel||'',
     date:fields.date.value,count:fields.count.value,from:fields.from.value,to:fields.to.value,
     note:original,where:'',purpose:''
   };
   const steps=supplement?[]:['nickname','phone'];
   const free=hire&&!routeSource&&(generalHire||!defaultPickup);
   if(hire){
     configureCar();
     if(free){
       initial.where=selectedArea();
       initial.from=initial.to='';
       steps.unshift('where');
     }
     steps.push('date','count','from','to')
   }
   else if(!fix&&!original){
     if(!current||kind==='other')steps.push('where');
     steps.push('purpose');
   }
   steps.push('note');
   const title=fix?'更正聯絡資料':hire?'一日包車':kind==='other'?'目的地諮詢':'行程諮詢';
   tour={kind,fix,supplement,hire,title,steps,answers:initial,at:initial.where?1:0,editing:false,original,
     context:free||fix||kind==='other'||fromDraft&&!hire?'':current};
   talk.hidden=false;dlg.classList.add('guided58');
   tour.otherPlace=free&&!generalHire&&lastButton?.hasAttribute('data-other-place');
   renderTurn();
 }
 const captions={nickname:'暱稱',phone:'電話',date:'用車日期',count:'乘車人數',from:'上車',to:'下車',where:'目的地',purpose:'想了解',note:'補充'};
 function dateKey(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
 function renderTurn(){
   if(!tour)return;
   const t=tour,a=t.answers,steps=t.steps,k=steps[t.at],reviewing=!k;
   talk.dataset.step=k||'review';
   const questions={
     nickname:t.fix?'想改成什麼稱呼？':'先讓我認識你。怎麼稱呼你呢？',
     phone:a.nickname+'，方便留一支聯絡電話嗎？確認送出後，顧問才能聯絡你。',
     date:'想哪一天用車？',count:'一共幾位乘車？小朋友也算一位喔。',
     from:'想從哪裡上車？可以選市區，也能填飯店或車站。',to:'回程想在哪裡下車？',
     where:t.hire?'想在哪裡用車？選個地區，或輸入其他國家、城市。':'這次想去哪裡？',purpose:'這趟旅行，最想先聊哪一件事？',
     note:t.original?'這是剛才帶進來的內容。要保留或修改都可以。':t.hire?'有想停留的景點、行李或座椅需求嗎？':t.fix?'還有要一起更正的內容嗎？':'還有想告訴顧問的事嗎？'
   };
   const display=key=>key==='date'?a.date.replace(/^(\d+)-(\d+)-(\d+)$/,'$1 年 $2 月 $3 日'):key==='phone'?'末三碼 '+a.phone.slice(-3):key==='count'?a.count+' 人':a[key]||'沒有補充';
   if(k==='date'&&t.dateWarning)questions.date='這個日期已經過了，請選今天或之後的用車日期。';
   const title=talk.querySelector('.talk-bar span');
   title.textContent=t.title;
   const prev=talk.querySelector('.talk-prev');
   prev.textContent=t.editing?'取消修改':'回上一題';
   prev.disabled=t.at===0&&!t.editing;
   prev.onclick=()=>{t.at=t.editing?steps.length:Math.max(0,t.at-1);t.editing=false;renderTurn()};
   const exit=talk.querySelector('.talk-exit');
   exit.textContent=t.fix||t.supplement?'取消':'換個問題';
   exit.onclick=()=>{
     stopTour();
     if(t.fix){$('#dk-cancel').click();return}
     if(t.supplement){carFollowup=false;car.disabled=car.hidden=true;question.value=t.prior||'';question.required=true;send.querySelector('span').textContent='送給 Donki';$('#dk-message-label').textContent='接著聊';question.placeholder='繼續問 Donki';presentStatus('');return}
     if(!sent){form.reset();question.value='';topics[topic]=t.original;previewState=null}
     const previous=topic;
     chooseService('');
     $('[data-topic="'+previous+'"]').focus({preventScroll:true});
   };
   log.replaceChildren();choices.replaceChildren();
   function accept(value){
     if(t!==tour||!k)return;
     if(k==='date'){
       t.dateWarning=value<dateKey(new Date());
       if(t.dateWarning){renderTurn();return}
     }
     if(t.hire&&value!==a[k]&&(k==='where'||k==='from')&&t.suggested){
       a.note=a.note.split('\n').filter(line=>line!==t.suggested).join('\n');
       t.suggested='';
     }
     if(k==='where'&&t.hire&&value!==a.where){
       a.from=a.to='';
       if(t.editing){t.editing=false;t.at=steps.indexOf('from')-1}
     }
     if(k==='from'&&a.to===a.from)a.to=value;
     a[k]=value;
     t.at=t.editing?steps.length:t.at+1;t.editing=false;renderTurn();
   }
   if(reviewing){
     line('整理好了。點任一項就能修改，確認後再送出。');
     if(t.context)log.append(make('p','talk-context',t.context));
     for(const key of steps){
       const row=action('',()=>{t.at=steps.indexOf(key);t.editing=true;renderTurn()},'talk-row');
       row.append(make('span','',captions[key]),make('b','',display(key)),make('i','','修改'));
       log.append(row);
     }
     if(t.retry)choices.append(make('p','talk-note','收件狀態未確認，請先聯絡角落，避免重複送出。'));
     choices.append(make('p','talk-note',allowed?'確認後，聯絡資料與需求會交給角落的 AI 客服及顧問。':'試看版只會產生訊息，不會傳送給顧問。'));
     choices.append(action(allowed?(t.retry?'確認後重送':'確認送出'):'預覽 LINE 訊息',()=>confirmTour(t),'talk-confirm'));
   }else{
     if(t.context)log.append(make('p','talk-context',t.context));
     if(!t.editing){
       line(t.title,true);
       for(const key of steps.slice(0,t.at)){line(questions[key]);line(display(key),true)}
     }
     line(questions[k]);
     const buttons=make('div','talk-buttons');choices.append(buttons);
     const option=(label,value=label)=>buttons.append(action(label,()=>accept(value)));
     function typing(){
       buttons.hidden=true;
       const row=make('form','talk-write');row.method='dialog';
       const template={nickname,phone,date:editor.elements.date,count:editor.elements.count,from:editor.elements.from,to:editor.elements.to,note:question}[k];
       const input=template?template.cloneNode(false):make('input','');
       input.removeAttribute('id');input.removeAttribute('name');input.removeAttribute('readonly');
       input.disabled=false;input.required=k!=='note'||!(t.hire||t.fix||prefix(t));input.value=a[k];input.setAttribute('aria-label',captions[k]);
       input.enterKeyHint='send';
       if(k==='where'||k==='purpose'){input.maxLength=80;input.placeholder=k==='where'?'輸入國家或城市':'想了解什麼？'}
       if(k==='note'){input.rows=2;input.placeholder=t.hire?'想去的地方、行李件數或其他需求':'補充日期、人數或偏好';input.maxLength=1000-prefix(t).length}
       const submit=make('button','','送出');submit.type='submit';submit.setAttribute('aria-label','回答這一題');
       submit.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 21V4M4 12l8-8 8 8"/></svg>';
       if(k==='date'){
         input.min=dateKey(new Date());
         const hint=make('p','talk-note');hint.setAttribute('role','alert');
         const explain=()=>{hint.textContent=input.validity.rangeUnderflow?'用車日期已經過了，請選今天或之後的日期。':''};
         input.addEventListener('invalid',explain);input.addEventListener('input',explain);
         choices.append(hint);
       }
       input.oninput=()=>input.setCustomValidity('');
       input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();row.requestSubmit()}};
       row.onsubmit=e=>{
         e.preventDefault();
         const value=input.value.trim();
         if((k==='phone'&&!phoneOK(value))||(!value&&input.required)){
           input.setCustomValidity(k==='phone'?'請填手機或含區碼的市話，國際電話請加 + 國碼。':'請填寫'+captions[k]);
           input.reportValidity();return;
         }
         if(k==='note'&&value.length>input.maxLength){input.setCustomValidity('請縮短至 '+input.maxLength+' 字以內。');input.reportValidity();return}
         accept(k==='phone'?phoneClean(value):value);
       };
       row.append(input,submit);choices.append(row);
       if(buttons.childElementCount)choices.append(action('回到選項',()=>renderTurn(),'talk-return'));
       if(dlg.open&&(!phoneLayout.matches||buttons.childElementCount))input.focus({preventScroll:true});
       if(k==='date'&&input.showPicker&&navigator.userActivation?.isActive){try{input.showPicker()}catch{}}
       fit();
     }
     const typed=label=>buttons.append(action(label,typing,'talk-answer write-answer'));
     if(k==='date'){
       const now=new Date(), sat=new Date(now);sat.setDate(now.getDate()+((6-now.getDay()+7)%7||7));
       for(const d of [sat,new Date(+sat+86400000)])option((d.getMonth()+1)+'/'+d.getDate()+(d.getDay()?' 週六':' 週日'),dateKey(d));
       typed('開啟日曆');
     }else if(k==='count'){
       for(let i=1;i<=6;i++)option(i+' 人',String(i));
       typed('其他人數');
     }else if(k==='from'){
       const points=a.where?(cities58.get(a.where)?.map(v=>v+'市區')||[a.where]):[editor.elements.from.value].filter(Boolean);
       for(const place of points)option(place);
       typed('輸入上車地點');
     }else if(k==='to'){
       option('回到上車地點',a.from);
       if(a.to&&a.to!==a.from)option(a.to);
       typed('輸入下車地點');
     }else if(k==='where'){
       for(const place of whereChoices)option(place);
       if(!t.hire)option('還沒決定');
       typed('其他地點');
       if(t.hire&&t.otherPlace){t.otherPlace=false;typing()}
     }else if(k==='purpose'){
       for(const text of ['親友包團','企業旅遊','行程報價','調整行程'])option(text);
       typed('自己輸入');
     }else if(k==='note'){
       if(a.note){log.append(make('p','talk-quote',a.note));option('保留內容',a.note)}
       if(t.hire){
         const stops=a.where&&drives58.get(a.from);
         if(stops&&!a.note){
           buttons.append(action('想去'+stops,()=>{
             t.suggested='沿途想去：'+stops;
             a.note=t.suggested;renderTurn();
           }));
         }
         for(const extra of ['需要兒童座椅','有大型行李']){
           if(!a.note.includes(extra)&&a.note.length+extra.length+1<=1000)
             option(extra,[a.note,extra].filter(Boolean).join('\n'));
         }
       }
       typed(a.note?'修改內容':'自己輸入');
       if(t.hire||t.fix||prefix(t))option(a.note?'清除這段':'沒有補充','');
     }else typing();
   }
   if(!choices.contains(document.activeElement)){
     const active=choices.querySelector('.talk-answer, .talk-confirm')||log;
     active.focus({preventScroll:true});
   }
   dlg.scrollTop=0;
   requestAnimationFrame(()=>{log.scrollTop=reviewing?0:log.scrollHeight;fit()});
   speaking(dlg,1150);
 }
 function prefix(t){
   const a=t.answers;
   if(t.hire)return '';
   return [a.where&&'目的地：'+a.where,a.purpose&&'需求：'+a.purpose].filter(Boolean).map(x=>x+'\n').join('');
 }
 function confirmTour(t){
   if(t!==tour||pending||awaitingCheck)return;
   const a=t.answers;
   if(t.hire){
     configureCar();
     if(a.date<editor.elements.date.min){t.dateWarning=true;t.at=t.steps.indexOf('date');t.editing=true;renderTurn();return}
     if(a.where)requestedPlace=a.where;
     for(const key of ['date','count','from','to'])editor.elements[key].value=a[key];
   }
   const message=(prefix(t)+a.note).trim();
   if(message.length>question.maxLength||!message&&!t.hire&&!t.fix){
     t.at=t.steps.indexOf('note');t.editing=true;renderTurn();return;
   }
   if(!t.supplement){
     nickname.value=a.nickname;phone.value=a.phone;phone.setCustomValidity('');
     if(!t.fix)topics[topic]=message;
     form.requestSubmit();
     if(start.hidden===false)return;
   }
   question.value=message;question.setCustomValidity('');
   previewState=t;stopTour();editor.requestSubmit();
 }

 // Donki 聯絡捷徑
 const tools58=$('.dk-tools'), call58=$('#dk-call58'), scan58=$('#dk-scan58');
 const touch58=matchMedia('(hover:none) and (pointer:coarse)');
 const shortcuts58=[[$('.dk-line'),scan58,'顯示 LINE 加好友碼'],[$('.dk-tel'),call58,'顯示聯絡電話']];
 const copy58=$('.dk-copy');
 let copyTimer58;
 function closeTools58(){
   clearTimeout(copyTimer58);
   copy58.textContent='複製號碼';
   for(const [link,card] of shortcuts58){
     card.hidden=true;
     if(link.hasAttribute('aria-expanded'))link.setAttribute('aria-expanded','false');
   }
 }
 function setupTools58(){
   closeTools58();
   for(const [link,card,description] of shortcuts58){
     if(touch58.matches){
       for(const attr of ['role','aria-controls','aria-expanded'])link.removeAttribute(attr);
       link.title=link.dataset.mobileTitle;
       link.setAttribute('aria-label',link.dataset.mobileLabel);
     }else{
       link.setAttribute('role','button');
       link.setAttribute('aria-controls',card.id);
       link.setAttribute('aria-expanded','false');
       link.title=description;
       link.setAttribute('aria-label',description);
     }
   }
 }
 for(const [link,card] of shortcuts58){
   link.dataset.mobileTitle=link.title;
   link.dataset.mobileLabel=link.getAttribute('aria-label');
   link.addEventListener('click',e=>{
     if(touch58.matches)return;
     e.preventDefault();
     const reveal=card.hidden;
     closeTools58();
     if(!reveal)return;
     card.hidden=false;
     link.setAttribute('aria-expanded','true');
   });
   link.addEventListener('keydown',e=>{
     if(!touch58.matches&&e.key===' '){e.preventDefault();link.click()}
   });
 }
 setupTools58();
 touch58.addEventListener('change',setupTools58);
 copy58.addEventListener('click',async()=>{
   const number=call58.querySelector('b');
   try{
     await navigator.clipboard.writeText(number.textContent.replaceAll(' ',''));
     copy58.textContent='已複製';
   }catch{
     const selection=getSelection();
     selection.selectAllChildren(number);
     copy58.textContent='請手動複製';
   }
   clearTimeout(copyTimer58);
   copyTimer58=setTimeout(()=>{copy58.textContent='複製號碼'},2200);
 });
 dlg.addEventListener('click',e=>{if(!tools58.contains(e.target))closeTools58()});
 dlg.addEventListener('focusin',e=>{if(!tools58.contains(e.target))closeTools58()});
 dlg.addEventListener('close',closeTools58);
 dlg.addEventListener('keydown',e=>{
   if(e.key!=='Escape')return;
   const expanded=shortcuts58.find(([,card])=>!card.hidden);
   if(expanded){
     e.stopImmediatePropagation();e.preventDefault();closeTools58();expanded[0].focus({preventScroll:true});
   }
 },true);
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
   if(previewState&&!revision){
     previewState.retry=true;reopenReview();return;
   }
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
   stopTour();previewState=null;editMode(false);human=false;revision=false;token++;sent=false;fromDraft=false;session='';introText='';values={};topics={};
   form.reset();editor.reset();
   topic='trip';requestedPlace='';routeSource=null;carOrigin='';carFollowup=false;awaitingCheck=false;heldTrips.clear();
   phone.setCustomValidity('');question.setCustomValidity('');
   messages.replaceChildren();status.textContent='';$('#dk-draft').value='';
   car.disabled=car.hidden=handoff.hidden=true;
   back.hidden=editor.hidden=send.disabled=false;
   screen(true);chooseService('');
 }
 function loadCharter(){
   const pick=generalHire?'':routeSource?.dataset.pick50||defaultPickup;
   const stops=generalHire?'':routeSource?.dataset.stops50||document.body.dataset.stops;
   const key=generalHire?'custom':routeSource?.dataset.route50||requestedPlace||contextText||'general';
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
   $('.dk-welcome').textContent=!name?(current?'這趟旅程，你想怎麼安排？':'嗨，我是 Donki。想聊哪一趟旅行？'):topic==='car'?'安排一日包車':topic==='other'?'想去哪裡看看？':'和 Donki 聊行程';
   $('#dk-intro button span').textContent=topic==='car'?'下一步，填寫用車需求':'下一步，寫下想問的事';
   if(topic==='car')loadCharter();
   if(name)startTour();else stopTour();
   if(fromDraft&&name==='trip'){
     routeBox.hidden=false;
     $('.dk-current50 img').hidden=true;
     $('#donki-context').textContent='已帶入你的詢問內容，下一步可修改。';
   }
   dlg.scrollTop=0;fit();
 }
 for(const button of menu.querySelectorAll('[data-topic]'))button.onclick=()=>{
    generalHire=button.dataset.topic==='car';
    chooseService(button.dataset.topic);

 };
 dlg.addEventListener('charter52',event=>{
   if(pending||sent||editing||awaitingCheck||start.hidden){
     event.preventDefault();return;
   }
   generalHire=true;chooseService('car');
   const text=event.detail;
   if(text&&!(topics.car||'').includes(text))topics.car=[topics.car,text].filter(Boolean).join('\n').slice(0,question.maxLength);
   startTour();
 });
 change.onclick=()=>{const prev=topic;chooseService('');$('[data-topic="'+prev+'"]').focus({preventScroll:true})};
 open.addEventListener('pointerenter',ev=>{
   open.parentElement.classList.toggle('on-right',open.getBoundingClientRect().right>innerWidth-258);
   const label=viewPosition().label;
   open.querySelector('.dk-whisper').textContent=defaultPickup?'想從'+defaultPickup.slice(0,2)+'包車出發？':label?'想把這趟行程改一改？':'想去哪裡？和我聊聊';
   if(ev.pointerType==='mouse')speaking(cat,1080)
 });
 function showPanel(source,request){
   if(request&&tour&&!pending&&!editing){
     if(tour.supplement){question.value=tour.prior||'';carFollowup=false}
     stopTour();
   }
   if(request)dlg.dispatchEvent(new Event("showservices51"));
   document.dispatchEvent(new Event('cancel-travel'));
   lastButton=source;
   if(request&&!pending&&!editing&&!awaitingCheck){
     generalHire=false;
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
       startTour('more');tour.prior=prior;
     }else if(!sent){routeSource=target;requestedPlace=place}
   }
   if(request==='car'&&start.hidden&&!pending&&!sent&&!editing&&!awaitingCheck){
      topics[topic]=question.value;
      screen(true);
   }
   if(!start.hidden&&!editing&&!tour){
     chooseService(request||(form.hidden?'':topic));
   }
   if(!dlg.open)dlg.showModal();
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
   if(previewState&&!sent){reopenReview();return}
   if(sent)editMode(true);
   else topics[mode()]=question.value;
   nickname.value=values.nick||'';phone.value=values.tel||'';
   screen(true);if(!sent)chooseService(topic);else startTour('correct');
 };
 phone.addEventListener('input',()=>phone.setCustomValidity(''));
 question.addEventListener('input',()=>question.setCustomValidity(''));
 form.addEventListener('submit',ev=>{
   ev.preventDefault();
   if(pending||(sent&&!editing))return;
   const mobile=phoneClean(phone.value);
   if(!phoneOK(mobile)){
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
     previewState=null;revision=false;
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
