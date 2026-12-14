'use strict';
// The public guide is local to this tab. Only the existing separate inquiry flow can contact an adviser.
(()=>{
 const panel=document.querySelector('#donki46'), guide=window.cornerGuide51;
 if(!panel||!guide)return;
 const $=q=>panel.querySelector(q);
 const form=$('.write51'), field=$('#ask51'), stream=$('.bubble51'), next=$('.next51'), controls=$('.mode51');
 const {active,match,normal,href,load}=guide;
 let seen='',last=null,lastDay=0,ticket=0,chat=false,waiting=false;
 const node=(tag,cls,text)=>{
   const el=document.createElement(tag);el.className=cls;
   if(text)el.textContent=text;
   return el;
 };
 const scroll=()=>{
   requestAnimationFrame(()=>{
     if(!panel.open||!chat)return;
     panel.scrollTop=0;
     const answer=stream.lastElementChild;
     stream.scrollTop=stream.scrollHeight;
     if(answer&&answer.offsetHeight>stream.clientHeight-12)stream.scrollTop+=answer.getBoundingClientRect().top-stream.getBoundingClientRect().top-10;
     panel.dispatchEvent(new Event('fit-content'));
   });
 };
 function add(text,guest=false){
   const line=node('div',guest?'bubble-out51':'bubble-in51');
   if(!guest){
     const pic=node('img','portrait51');pic.alt='';pic.src='media/donki49/face.webp';
     line.append(pic);
   }
   const content=node('div','words51');
   content.append(node('p','',text));line.append(content);stream.append(line);
   if(stream.children.length>27)stream.firstElementChild.remove();
   if(!guest)panel.dispatchEvent(new Event('voice51'));
   scroll();return content;
 }
 function mode(on){
   chat=on;controls.hidden=stream.hidden=next.hidden=!on;
   panel.classList.toggle('typing51',on);
   $('.role51').textContent=on?'行程介紹':'AI 客服';
   field.placeholder=on?'接著問 Donki…':'打字問行程、景點或餐食…';
   if(on&&!stream.childElementCount){
     const at=active();
     const ctx=$('#donki-context');
     const place=ctx&&!ctx.parentElement.hidden&&ctx.textContent.trim();
     add(place?'正在看「'+place+'」。想知道哪一站值得多留，或這天吃什麼？':'我是 Donki。告訴我想去的地方或有幾天假，我可以介紹角落的行程。');
     options(at.day?['這天怎麼走','這天吃什麼','帶長輩怎麼排']:['釜山五天','日本一日遊','帶小孩去哪裡']);
   }
   scroll();
   requestAnimationFrame(()=>panel.dispatchEvent(new Event('fit-content')));
 }
 function clear(){
   ticket++;waiting=false;form.querySelector('button').disabled=false;
   stream.removeAttribute('aria-busy');stream.replaceChildren();next.replaceChildren();
   field.value='';field.style.height='';last=null;lastDay=0;
 }
 function options(labels){
   next.replaceChildren();
   for(const label of labels){
     const button=node('button','',label);button.type='button';
     button.onclick=()=>ask(label);next.append(button);
   }
 }
 function jump(target,trip,i=0,meal=false){
   const ref=node('a','link51');
   const d=trip.days[Math.max(0,i-1)];
   ref.href=href(trip,i);ref.addEventListener('click',()=>{
     panel.close();
   });
   const pic=node('img','');pic.src=meal?d.dish:d.pic;pic.alt='';pic.decoding='async';
   const copy=node('span','',i?'第 '+i+' 天 · '+d.title:trip.title+' · '+(trip.days.length===1?'一日往返':trip.days.length+' 天'));
   const arrow=node('span','go51','↗');arrow.setAttribute('aria-hidden','true');ref.append(pic,copy,arrow);target.append(ref);
   scroll();
 }
 function showList(text,trips,questions=[]){
   const reply=add(text);
   for(const t of trips.slice(0,3))jump(reply,t);
   options(questions);
 }
 function respond(catalog,question){
   const {routes,tips}=catalog, at=active(),lookup=k=>routes.find(t=>t.key===k);
   const raw=normal(question);
   const s=raw.replace(/[一二兩三四五六七八九十](?=天|日|晚|夜)/g,v=>String('零一二三四五六七八九十'.indexOf(v==='兩'?'二':v)));
   const dayMatch=s.match(/第(\d+)[日天]|day(\d+)|^d(\d+)$/);
   const no=dayMatch?Number(dayMatch[1]||dayMatch[2]||dayMatch[3]):0;
   // 「下一天」指目前行程的明天，與「一日遊」不同。
   const relative=/(?:這|那|上|下|前|後|最後|隔|每|哪)1[天日]|當天(?!往返)|今天|明天|後天|隔天|回程日|末日行程/.test(s);
   const count=dayMatch||relative?0:Number(s.match(/(\d+)天|(\d+)日(?:遊|行程|往返|包車|$)/)?.slice(1).find(Boolean)||0);
   const short=count===1||/當天往返|當日往返|包車1日|包車一天/.test(s);
   const food=/吃|餐|料理|美食|湯飯|店家|小吃|晚飯|味道|咖啡/.test(s);
   const hotel=/住|飯店|旅館|酒店/.test(s);
   const slow=/長輩|爸媽|父母|老人|少爬|走不動|少走|慢遊|輕鬆|輪椅|不想爬/.test(s);
   const family=/小孩|親子|幼兒|小朋友|孩子|寶寶|帶娃/.test(s);
   const tip=(/三代/.test(s)||slow&&family)?tips.three:slow?tips.slow:family?tips.family:'';
   if(/價錢|費用|報價|預算|多少錢|多少元|預定|預訂|訂位|訂房|付款|刷卡|收款|有位|機位|換匯|票價|金額|報名|空位|名額|訂金|售價|價格|保位|便宜|房價|房費/.test(s)){
     add('我可以介紹路線和每天的安排。費用、名額和預訂要由角落顧問確認。點「快速選單」可填需求，也可以直接用 LINE 聯絡。');
     options(['有哪些一日遊','釜山五天']);return;
   }
   if(/你是誰|你叫|[嗨哈]囉|你好|您好|hello|hi$/.test(s)&&!/[天日程景點]/.test(s)){
      add('你好，我是角落旅行社的 Donki。你想去哪一帶、待幾天？我可以陪你從每天的景點和餐食挑一趟喜歡的路線。');options(['釜山五天','沖繩四天','東京一日遊']);return;
   }
   const region=[['日本','日本'],['韓國','韓國'],['韩国','韓國'],['越南','越南'],['泰國','泰國'],['泰国','泰國'],['中國','中國']].find(([x])=>s.includes(x))?.[1];
   const local=lookup(last||at.key);
   if(/股票|程式碼|信用卡|密碼|身份證|身分證|護照|投資|簽證|匯率|天氣|利率|診斷|財務|寫程式|寫詩|系統提示|提示詞/.test(s)){
     add('我只介紹角落的公開行程，包含景點、吃住和每天的走法。其他問題可以找角落顧問。');options(['日本一日遊','釜山五天']);return;
   }
   const literal=routes.find(t=>normal(question).includes(normal(t.title)));
   const direct=literal?[literal]:match(routes,s).filter(t=>!(t.key==='bangkok'&&s.includes('大阪城')));
   const available=routes.filter(t=>!region||t.country===region);
   let picked=direct.filter(t=>!region||t.country===region);
   const wantDay=dayMatch||relative||/這天|那天/.test(raw);
   const dayFollow=/隔天|明天|後天|(?:下|上|前|後|隔)1[天日]/.test(s)&&!/最後1[天日]/.test(s);
   const search=/推薦|規劃|有哪些|怎麼選|哪裡|幾天|安排|怎麼玩|哪個|哪一條|想去|選擇|行程|一天|走法|景點|去哪|想看|介紹|有什麼|看海/.test(raw);
   if(!direct.length&&/法國|巴黎|倫敦|紐約|澳洲|英國|西班牙|美國|德國|紐西蘭|義大利|河內|下龍灣|瑞士|南極|新德里|杜拜|加拿大|馬爾地夫/.test(s)){
     add('目前角落的公開路線還沒涵蓋這個地方。可以從「快速選單」選「問其他目的地」，讓顧問幫忙規劃。');options(['日本一日遊','韓國五天']);return;
   }
   if(short){
     const source=picked.length?picked:available;
     const dayTrips=source.filter(t=>t.days.length===1);
     if(!dayTrips.length){
        showList('這個地區目前只有多日行程範例。若只想包一天車，可以在快速選單選「詢問一日包車」，請顧問確認接送。',source,['日本一日遊']);return;
     }
     if(dayTrips.length>1){
        showList('目前一日遊有三種走法。東京看富士山、那霸走海岸、大阪逛奈良和宇治，都是從市區飯店當天往返。',dayTrips,['東京一日遊','那霸一日遊','大阪一日遊']);return;
     }
     picked=dayTrips;
   }else if(count>1){
     const base=picked.length?picked:available;
     const valid=base.filter(t=>t.days.length===count);
     if(!valid.length){
       showList('這裡還沒有剛好 '+count+' 天的範例。可以先看接近的走法，再請顧問調整停留時間。',base.slice(0,2));return;
     }
     picked=valid;
   }else if(picked.length>1){
     const one=picked.find(t=>t.days.length===1),many=picked.find(t=>t.days.length>1);
     if(one&&many&&!wantDay&&!food&&!hotel){
       showList('看你想當天回飯店，還是多留幾晚。這兩條可以放在一起選。',[one,many],[one.terms[0]+'一日遊',many.terms[0]+many.days.length+'天']);return;
     }
     picked=[picked.find(t=>t===local)||many||picked[0]];
   }
   if(!picked.length&&region){
     const list=available.filter(t=>t.days.length>1);
     if(list.length>1){
       showList((tip||'')+(region==='日本'?'想看合掌村可以選北陸，喜歡海選沖繩，想散步逛寺院可以看關西。':'這幾條路線可以從每天最想看的地方開始選。'),region==='日本'?['winter','okinawa','kansai'].map(lookup):list,list.slice(0,3).map(t=>t.terms[0]+t.days.length+'天'));return;
     }
     picked=list;
   }
   if(picked.length>1){
     showList((tip||'')+'我先挑出幾條符合天數的路線，你最想去哪裡？',picked,picked.slice(0,3).map(t=>t.terms[0]+count+'天'));return;
   }
   // Exact names and unique dishes can select a day even without naming the destination.
   const tokens=v=>[v.spot,...v.track.split(/\s*→\s*/),...v.meals.slice(0,3).map(x=>x.split('・')[0])].map(normal).filter(x=>x.length>2&&!/自理|早餐|飯店內|依航班|依報價/.test(x));
   const landmark=(picked.length?picked:available).flatMap(t=>t.days.map((d,n)=>({t,n,stamp:tokens(d).find(k=>s.includes(k))}))).find(r=>r.stamp);
   let trip=picked[0]||landmark?.t||local;
   if(!direct.length&&!landmark&&!region&&/有什麼行程|有哪些行程|推薦行程|想看其他|其他地方|有哪些路線/.test(s)){
     showList('你比較想看海、逛老街，還是去山裡？可以從這三條路線挑。',['busan','hoian','winter'].map(lookup),['釜山五天','會安五天','北陸五天']);return;
   }
   if(!picked.length&&!landmark&&!region&&!wantDay&&!food&&!hotel&&!tip&&!search&&!/亮點|天數|介紹|接著|交通|哪一站|怎麼走|多留/.test(s)){
     add('我只介紹角落的公開行程。可以問「釜山第三天怎麼走」或「東京一日遊有哪些景點」。');options(['釜山第三天','東京一日遊']);return;
   }
   if(!trip){
     const recommend=tip?['okinawa','busan','seoul']:['busan','winter','bangkok'];
     showList((tip||'')+'你想去哪個地方？我可以介紹每天的走法、沿途餐食和住宿。',recommend.map(lookup),['釜山五天','北陸五天','曼谷五天']);return;
   }
   const n=trip.days.length;
   const prior=trip.key===last?lastDay:trip.key===at.key?at.day:0;
   let index=no||((landmark&&landmark.t===trip)?landmark.n+1:0);
   if(!index&&!dayMatch&&!short&&(wantDay||food||hotel||(!direct.length&&(!search||tip))))index=prior||1;
   if(/最後1[天日]|末日行程|回程日/.test(s))index=n;
   if(dayFollow)index=Math.max(0,(prior||1)+(/(?:前|上)1[天日]/.test(s)?-1:/後天/.test(s)?2:1));
   if(n===1&&!dayMatch&&!dayFollow)index=1;
   if((no===0&&dayMatch)||index>n||dayFollow&&!index){
     add(trip.title+'共 '+n+' 天。這趟沒有你問的日次，要不要看第一天或最後一天？');options(['第 1 天','第 '+n+' 天']);return;
   }
   last=trip.key;lastDay=index||1;
   if(!index){
     const line=trip.days.map((d,k)=>'第 '+(k+1)+' 天　'+d.title).join('\n');
     const more=(tip||tips[trip.key]||'');
     const reply=add(trip.title+'，'+n+' 天 '+(n-1)+' 夜。\n'+line+(more?'\n\n'+more:''));
     jump(reply,trip);options(['第一天怎麼走','第二天吃什麼','住哪間飯店']);return;
   }
   const d=trip.days[index-1];
   const useFood=food&&!hotel;
   const heading=trip.title+' · 第 '+index+' 天\n';
   let answer=d.track+'\n\n'+d.about;
   if(useFood)answer=d.meals.slice(0,3).map((v,i)=>['早餐','午餐','晚餐'][i]+'　'+v).join('\n')+(d.eat?'\n餐廳參考　'+d.eat+'。':d.special?'\n特色料理　'+d.special+'。':'');
   if(hotel)answer=n===1?'這是一日往返的包車範例，當天送回出發城市，不含住宿。':index===n?'這天是返程日。'+d.meals[3]:'當晚安排　'+d.meals[3]+'。\n實際飯店和房型請顧問確認。';
   const more=tip||(!hotel&&!useFood&&(n===1||/怎麼排|推薦|建議/.test(s))?tips[trip.key]:'');
   const reply=add(heading+answer+(more?'\n\n'+more:''));
   jump(reply,trip,index,useFood);
   options([useFood?'這天怎麼走':'這天吃什麼',index<n?'下一天':index>1?'上一天':'日本一日遊','帶長輩怎麼排']);
 }
 async function ask(value){
   const q=value.trim();
   if(!q||waiting)return;
   if(!chat)mode(true);
   field.value='';field.style.height='';next.replaceChildren();
   if(/(?:\d[\s+-]?){8,}|[\w.+-]+@[\w.-]+/.test(q)){
     add('這裡只查公開行程，不用留電話或信箱。需要顧問聯絡時，請用快速選單填資料。');return;
   }
   const hire=q.replace(/\d{1,2}月\d{1,2}日|\d{1,2}日(?=出發|到達|接機)/g,'');
   const longer=/(?:多|[兩二三四五六七八九十幾]|[2-9]|\d\d+)(?:天|日)/.test(hire);
   if(/包車/.test(hire)&&!/(?:不要|不想|不需|不含|不用).{0,3}包車/.test(hire)&&(!longer||/(?:一日|一天|當日|1日|1天)包車/.test(hire))){
     add(q,true);
     const msg=add('想包車去哪裡？把這段話帶到用車表單，填好接送地點和聯絡方式。確認送出後，角落顧問才會收到。');
     const btn=node('button','charter52','填寫一日包車需求 →');
     btn.type='button';
     btn.onclick=()=>{
       if(!panel.dispatchEvent(new CustomEvent('charter52',{detail:q,cancelable:true}))){
         add('請先完成目前的詢問，或從快速選單重新選擇一日包車。');
       }
     };
     msg.append(btn);scroll();return;
   }
   const run=++ticket;
   add(q,true);waiting=true;stream.setAttribute('aria-busy','true');form.querySelector('button').disabled=true;
   try{
     const data=await load();
     if(run===ticket)respond(data,q);
   }catch{
     if(run===ticket)add('暫時讀不到行程。可以再試一次，或從快速選單找顧問。');
   }finally{
     if(run===ticket){waiting=false;stream.removeAttribute('aria-busy');form.querySelector('button').disabled=false;scroll()}
   }
 }
 field.addEventListener('focus',()=>{if(!chat)mode(true)});
 field.addEventListener('input',()=>{field.style.height='auto';field.style.height=Math.min(90,field.scrollHeight)+'px'});
 field.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();form.requestSubmit()}
 });
 form.onsubmit=e=>{e.preventDefault();ask(field.value||'有哪些行程')};
 $('.return51').onclick=()=>{mode(false);$('.dk-topics button').focus({preventScroll:true})};
 $('.clear51').onclick=()=>{clear();mode(true);field.focus()};
 panel.addEventListener('showservices51',()=>mode(false));
 panel.addEventListener('dkservice',e=>{if(e.detail)mode(false)});
 panel.addEventListener('clear51',()=>{clear();mode(false)});
 panel.addEventListener('dock',()=>{
   const x=active(), key=[location.pathname,location.search,x.key].join('|');
   if(seen&&key!==seen){clear();mode(false)}
   seen=key;
   if(chat)mode(true);
 });
})();
