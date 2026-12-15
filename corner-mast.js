// 舊版服務頁沿用官網頁首，詢問由聯絡頁的共用表單承接。
(()=>{
 const head=document.getElementById('corner-header');
 if(!head)return;
 if(location.pathname.replace(/\.html$/,'')==='/contact' && location.search==='?inquiry=travel'){
   history.replaceState(history.state,'',location.pathname);
   head.querySelector('.consult')?.click();
 }
 if(!head.hasAttribute('data-service-header'))return;
 const toggle=head.querySelector('.hamb');
 function menu(show){
   head.classList.toggle('open',show);
   toggle.setAttribute('aria-expanded',String(show));
   toggle.setAttribute('aria-label',show?'關閉選單':'開啟選單');
 }
 toggle.addEventListener('click',()=>menu(!head.classList.contains('open')));
 document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&head.classList.contains('open')){menu(false);toggle.focus()}});
 matchMedia('(min-width:901px)').addEventListener('change',()=>menu(false));
})();
