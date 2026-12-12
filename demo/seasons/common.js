'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const header = $('header'), menu = $('.menu'), dialog = $('#consult');
  const nav = $('#nav'), form = $('form'), result = $('.draft'), message = $('.draft textarea');
  const pause = () => document.dispatchEvent(new Event('film-pause'));
  function toggleMenu(open) {
    header.classList.toggle('expanded',open);
    menu.setAttribute('aria-expanded',open);
    menu.setAttribute('aria-label',open?'關閉選單':'開啟選單');
    if (open) pause();
  }
  menu.onclick=()=>toggleMenu(!header.classList.contains('expanded'));
  header.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{toggleMenu(false);pause()}));
  document.addEventListener('click',e=>{if(!header.contains(e.target))toggleMenu(false)});
  window.addEventListener('keydown',e=>{if(e.key==='Escape' && header.classList.contains('expanded')){toggleMenu(false);menu.focus()}});
  matchMedia('(min-width:901px)').addEventListener('change',()=>toggleMenu(false));
  function onScroll(){
    const y = scrollY+innerHeight*.35;
    header.classList.toggle('solid',scrollY>innerHeight*.8 && (!$('#film') || $('#film').getBoundingClientRect().bottom < innerHeight*.92));
    if(!$('#film')) return;
    let active='#film';
    for(const target of ['#journeys','#about','#contact']){
      if($(target).offsetTop<=y) active=target;
    }
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)active='#contact';
    nav.querySelectorAll('a').forEach(a=>{
      if (a.hash===active) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();
  const filters = document.querySelectorAll('.filters button');
  filters.forEach((button,index)=>button.onclick=()=>{
    const tiles=$('.tiles');
    filters.forEach(b=>b.setAttribute('aria-pressed',b===button));
    tiles.querySelectorAll('.tile').forEach(tile=>tile.hidden=!!index && tile.dataset.country!==button.textContent);
    tiles.classList.toggle('filtered',index!==0);
    tiles.classList.toggle('single',tiles.querySelectorAll('.tile:not([hidden])').length===1);
    onScroll();
  });
  document.querySelectorAll('.consult').forEach(a=>a.onclick=e=>{
    e.preventDefault();pause();toggleMenu(false);
    if(!form.where.value && $('#film') && scrollY>0 && $('#film').getBoundingClientRect().bottom>0)
      form.where.value=$('.chapters [aria-current=true] span:last-child').textContent;
    dialog.showModal();
  });
  $('.dismiss').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const d=dialog.getBoundingClientRect();
    if(e.clientX<d.left||e.clientX>d.right||e.clientY<d.top||e.clientY>d.bottom)dialog.close();
  });
  const status=$('.draft [role=status]');
  form.onsubmit=e=>{
    e.preventDefault();
    const info=new FormData(form), get=k=>info.get(k).trim();
    if(!get('where')){form.where.focus();return}
    message.value=['角落旅行社您好，想詢問'+get('where')+'的旅程安排。',get('when')&&'出發時間　'+get('when'),get('size')&&'同行人數　'+get('size')+' 人',get('wish')&&'旅行偏好　'+get('wish'),'再請提供建議與報價，謝謝。'].filter(Boolean).join('\n');
    form.hidden=true;result.hidden=false;
    status.textContent='複製後貼到角落官方 LINE，再自行送出';
    message.focus();
  };
  $('.edit').onclick=()=>{result.hidden=true;form.hidden=false;form.where.focus()};
  $('.copy').onclick=async()=>{
    message.focus();message.select();
    let copied=false;
    try{await navigator.clipboard.writeText(message.value);copied=true}
    catch{try{copied=document.execCommand('copy')}catch{}}
    status.textContent=copied?'已複製，請到角落官方 LINE 貼上並送出':'請手動複製選取的訊息';
  };
})();
