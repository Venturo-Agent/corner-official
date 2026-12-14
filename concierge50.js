// The gate has its own navigation strip. Reading screens use the same space for shortcuts.
(()=>{
 const root=document.body, panel=document.querySelector('#donki46');
 const launcher=document.querySelector('.donki-float47');
 const dock=document.querySelector('.dock50');
 if(!launcher||!panel||!dock)return;
 const mobile=matchMedia('(max-width:760px)');
 const gate=document.querySelector('.entrance41');
 const brief=document.querySelector('.trip-action');
 const show=()=>{
   const home=!!gate&&scrollY<4&&!root.classList.contains('destination-reading');
   root.classList.toggle('gate50',home);
   if(!mobile.matches||!gate||home)return;
   const guide=document.querySelector('.destination-guide:not([hidden])');
   const local=guide?.querySelector('.korea-plan-sheet:not([hidden]),.choice47:not([hidden]),.pages52');
   const pdf=local?.querySelector('a[href*=".pdf"]');
   const item=dock.querySelector('a:not(.car50)');
   const ask=dock.querySelector('[data-local50]');
   const where=local?.querySelector('[data-guide-consult]')?.dataset.where;
   if(ask){
     const active=!!(where&&pdf&&root.classList.contains('destination-reading'));
     ask.hidden=!active;
     dock.querySelector('a.car50').hidden=active;
     ask.dataset.where=active?where:'';
   }
   const link=pdf?.getAttribute('href')||dock.dataset.defaultHref;
   if(link&&item&&item.getAttribute('href')!==link){
     item.setAttribute('href',link);
     item.textContent=pdf?'行程單':'一日遊';
     if(pdf){item.target='_blank';item.rel='noopener'}else item.removeAttribute('target');
   }
 };
 if(gate)dock.dataset.defaultHref=dock.querySelector('a:not(.car50)').getAttribute('href');
 let tick=false;
 function queue(){if(!tick){tick=true;requestAnimationFrame(()=>{tick=false;show()})}}
 if(gate){
   addEventListener('scroll',queue,{passive:true});
   addEventListener('hashchange',queue);
   const watch=new MutationObserver(queue);
   watch.observe(root,{attributes:true,attributeFilter:['class']});
   for(const target of document.querySelectorAll('.korea-plan-sheet,.choice47,.destination-guide'))
     watch.observe(target,{attributes:true,attributeFilter:['hidden']});
 }
 mobile.addEventListener('change',queue);show();
 dock.querySelector('[data-inquire50]')?.addEventListener('click',()=>{
   const action=brief?.querySelector('.consult')||document.querySelector('main .consult,.mast .consult');
   if(action)action.click();else launcher.querySelector('button').click();
 });
 // Keep the phone panel above the visual keyboard without changing the user's desktop drag position.
 function viewport(){
   if(!mobile.matches)return;
   const v=window.visualViewport;
   panel.style.setProperty('--edge50',Math.max(0,innerHeight-(v?.height||innerHeight)-(v?.offsetTop||0))+'px');
 }
 panel.addEventListener('dock',viewport);
 window.visualViewport?.addEventListener('resize',viewport);
 window.visualViewport?.addEventListener('scroll',viewport);
})();
