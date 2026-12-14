(() => {
  const all = selector => Array.from(document.querySelectorAll(selector));
  function series(choices, layers, show) {
    const buttons = all(choices);
    if (!buttons.length) return;
    const groups = layers.map(all);
    let active = 0;
    function select(next) {
      const at = (next + buttons.length) % buttons.length;
      if (at === active) return;
      for (const group of groups) {
        group[active].hidden = true;
        group[at].hidden = false;
      }
      buttons[active].setAttribute('aria-pressed', 'false');
      buttons[at].setAttribute('aria-pressed', 'true');
      show?.(at);
      active = at;
    }
    buttons.forEach((b, i) => {
      b.addEventListener('click', () => select(i));
      b.addEventListener('keydown', e => {
        if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        select(active + (e.key === 'ArrowRight' ? 1 : -1));
        buttons[active].focus();
      });
    });
    return delta => select(active + delta);
  }
  const turn = series('[data-pick51]', ['.print51'], i => {
    document.querySelector('.leaf51 i').textContent = String(i + 1).padStart(2,'0');
  });
  all('[data-turn51]').forEach(b => b.onclick = () => turn(Number(b.dataset.turn51)));
  const plate = document.querySelector('.plate51');
  if (plate) {
    let start;
    plate.addEventListener('touchstart', e => {start = e.touches.length===1 ? e.touches[0] : null;},{passive:true});
    plate.addEventListener('touchend', e => {
      if (!start || e.touches.length || !e.changedTouches.length) return;
      const dx = start.clientX - e.changedTouches[0].clientX;
      const dy = start.clientY - e.changedTouches[0].clientY;
      start = null;
      if (Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy)) {
        if (e.cancelable) e.preventDefault();
        turn(Math.sign(dx));
      }
    },{passive:false});
  }
  series('[data-hour51]', ['.times51 figure','.notes51 p']);
  const views = all('[data-view51]');
  views.forEach(b => b.onclick = () => {
    document.getElementById('journeys').classList.toggle('compact51', b.dataset.view51 === 'list');
    views.forEach(v => v.setAttribute('aria-pressed', v === b));
  });
})();
