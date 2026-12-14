(() => {
  // The same keyframes are scrubbed by the entrance camera and used for direct links.
  const journey = (exit, entry, transform, cut, open = 'inset(0)') => ({
    exit, entry,
    from: {transform, clipPath: cut},
    end: {transform:'none', clipPath: open}
  });
  const paths = window.inkJourneys = {
    japan: journey('11% 18%', '-8% -22%', 'scale(1.22)', 'inset(0 38%)'),
    thailand: journey('0 -32%', '0 -18%', 'translateY(5%) scale(1.15)', 'circle(20% at 50% 27%)', 'circle(105% at 50% 27%)'),
    china: journey('37% -9%', '-31% 6%', 'translateX(-8%) scale(1.18)', 'inset(0 72% 0 0)'),
    vietnam: journey('3% -35%', '0 -27%', 'translateY(-5%) scale(1.14)', 'inset(0 0 70%)'),
    taiwan: journey('-32% 2%', '-18% 3%', 'translateX(6%) scale(1.14)', 'inset(0 0 0 52%)'),
    malaysia: journey('0 18%', '12% -11%', 'scale(1.1)', 'inset(35% 0)'),
    bali: journey('0 -14%', '0 -21%', 'translateY(5%) scale(1.13)', 'ellipse(29% 71% at 50% 93%)', 'ellipse(120% 130% at 50% 93%)'),
    egypt: journey('9% -14%', '-24% 8%', 'translateX(8%) scale(1.2)', 'polygon(50% 0, 76% 100%, 24% 100%)', 'polygon(50% -120%, 160% 100%, -60% 100%)'),
    turkey: journey('6% -45%', '0 52%', 'translateY(7%) scale(1.16)', 'inset(56% 0 0)'),
    ski: journey('4% 23%', '-20% 6%', 'translate(7%, -5%) scale(1.18)', 'polygon(0 0, 35% 0, 0 100%, 0 100%)', 'polygon(0 0, 150% 0, 100% 100%, 0 100%)'),
    diving: journey('-24% -14%', '12% 29%', 'translateY(-9%) scale(1.22)', 'circle(24% at 45% 50%)','circle(89% at 45% 50%)')
  };
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const ease = 'cubic-bezier(.24,.72,.25,1)';
  function enter(el, from, duration, delay=0, end={}) {
    el?.animate([from,end], {duration,delay,easing:ease,fill:'backwards'});
  }
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const running = isIntersecting && motion.matches;
      target.classList.toggle('ink-active',running);
      if (!running || target.matches('.vista-sky')) continue;
      const cover = target.hasAttribute('data-ink-depth');
      // No competing animations or extra travel on backward scroll.
      if (target.dataset.shown) continue;
      target.dataset.shown='1';
      const path = paths[target.closest('[data-guide]').dataset.guide];
      if (!path) continue;
      if (cover) {
        if (document.querySelector('.turning-page')) continue;
        enter(target.querySelector('.vista-window img'),path.from,1150,0,path.end);
        enter(target.querySelector('.margin-art:not(.horizon)'),{translate:path.entry,opacity:.1},1120,40);
        enter(target.querySelector('.ink-cover-sketch'),{translate:'0 16px',opacity:.15,rotate:'-7deg'},750,220);
      } else {
        enter(target.querySelector('.ink-spot-photo img'),path.from,1000,0,path.end);
        enter(target.querySelector('figcaption'),{translate:'0 10px',opacity:.55},650,110);
      }
    }
  }, {threshold:.07});
  const layers = document.querySelectorAll('[data-ink-depth], [data-ink-reveal], .vista.vista-sky');
  for (const el of layers) reveal.observe(el);
  motion.addEventListener('change',()=>{
    for (const el of layers) {
      if (!motion.matches) el.getAnimations({subtree:true}).forEach(a=>a.cancel());
      reveal.unobserve(el);
      reveal.observe(el);
    }
  });
})();
