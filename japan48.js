(() => {
 'use strict';
 const page = document.querySelector('.japan48');
 if (!page) return;
 const bar = page.querySelector('.tab46'), select = bar.querySelector('select');
 const choices = [...page.querySelectorAll('[data-tone]')];
 const styles = new Set(choices.map(b => b.dataset.tone));
 const address = new URL(location.href);
 const calm = matchMedia('(prefers-reduced-motion:reduce)');
 function choose(key, update=false) {
   if(!styles.has(key)) key='journal';
   const day = update && bar.getBoundingClientRect().top<=1 && page.querySelector('.tab46 a[aria-current]');
   const anchor = day ? document.querySelector(day.hash) : page.querySelector('.directory48');
   const pos=anchor.getBoundingClientRect().top;
   page.dataset.look=key;
   select.value=key;
   bar.querySelector('b').textContent=select.selectedOptions[0].textContent;
   choices.forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.tone)));
   if (update) {
     const url = new URL(location.href);
     url.searchParams.set('style',key);
     if(day)url.hash=day.hash;
     history.replaceState(history.state,'',url);
     const change=anchor.getBoundingClientRect().top-pos;
     if (change) window.scrollBy({top:change,behavior:'instant'});
     if (!calm.matches) (day ? anchor : page.querySelector('.hero48')).animate([{opacity:.65},{opacity:1}],{duration:355});
   }
   for(const a of page.querySelectorAll('.more48 a[href^="/"],.more48 a[data-edition]')) {
     a.dataset.edition=key;
     const url = new URL(a.href);
     url.searchParams.set('style',key);a.href=url.href;
   }
 }
 choose(address.searchParams.get('style'));
 choices.forEach(b=>b.onclick=()=>choose(b.dataset.tone,true));
 select.onchange=()=>choose(select.value,true);
 window.addEventListener('popstate',()=>choose(new URL(location.href).searchParams.get('style')));
 for (const b of document.querySelectorAll('.consult.action')) {
    b.dataset.guideConsult='';
    b.dataset.where='日本・'+page.dataset.journey;
 }
})();
