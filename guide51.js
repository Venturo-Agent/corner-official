'use strict';
(()=>{
 let catalog;
 const load=()=>catalog ||= fetch('media/guide51/catalog.json?v=51',{credentials:'omit'}).then(res=>{
   if(!res.ok)throw new Error('資料暫時無法讀取');
   return res.json();
 }).catch(e=>{catalog=null;throw e});
 const normal=value=>String(value||'').normalize('NFKC').replace(/臺/g,'台').replace(/\s+/g,'').toLowerCase();
 const active=()=>{
   const body=document.body;
   const region=body.classList.contains('destination-reading')?document.querySelector('.destination-guide:not([hidden])'):null;
   const selected=region?.querySelector('.korea-plan-sheet:not([hidden])');
   const key=selected?.id.replace('plan-sheet-','')||body.dataset.page51;
   const day=Array.from((selected||document).querySelectorAll('.busan-day,.day46')).find(d=>{
     const r=d.getBoundingClientRect(),h=Math.min(300,innerHeight*.37);
     return r.width&&r.top<=h&&r.bottom>h;
   });
   return {key,day:day?Number(day.id.split('-').pop()):0};
 };
 const match=(list,text)=>list.filter(t=>t.terms.some(a=>normal(text).includes(normal(a))));
 const href=(trip,i=0)=>{
   const kr=['busan','seoul','jeju'].includes(trip.key);
   const base=kr?'/':'/'+trip.key;
   return base+(i?'#'+trip.days[i-1].hash:kr?'#plan-sheet-'+trip.key:'');
 };
 window.cornerGuide51={active,normal,load,match,href};
})();
