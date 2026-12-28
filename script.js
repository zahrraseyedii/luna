const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- صفحه ورود: گذار ماه‌گرفتگی ---------- */
const enter = document.querySelector('[data-enter]');
if (enter && !calm) {
  enter.addEventListener('click', (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (document.querySelector('.eclipse')) return;
    const r = enter.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const disc = document.createElement('div');
    disc.className = 'eclipse';
    disc.style.left = `${x}px`;
    disc.style.top = `${y}px`;
    document.body.append(disc);
    disc.getBoundingClientRect(); // حالت شروع باید قبل از گذار ثبت شود
    disc.style.transform = `scale(${reach / 20 + 1})`;
    setTimeout(() => { location.href = enter.href; }, 660);
  });
  // با دکمه «بازگشت» مرورگر، پوشش تیره نباید باقی بماند
  addEventListener('pageshow', () => document.querySelector('.eclipse')?.remove());
}

/* ---------- صفحه اصلی: قهوه و شکل ماه ---------- */
function moonPath(lit, r) {
  const rx = (Math.abs(1 - 2 * lit) * r).toFixed(2);
  return `M0-${r}A${r} ${r} 0 0 1 0 ${r}A${rx} ${r} 0 0 ${lit > 0.5 ? 1 : 0} 0-${r}Z`;
}

const list = document.querySelector('.phase-list');
if (list) {
  const buttons = [...list.querySelectorAll('button')];
  const big = document.querySelector('.moon-lit');
  const noteName = document.querySelector('.phase-note strong');
  const noteText = document.querySelector('.phase-note span');
  let current = 0.5;
  let frame;

  for (const b of buttons) {
    b.insertAdjacentHTML('afterbegin',
      `<svg viewBox="-18 -18 36 36" aria-hidden="true"><circle r="16" fill="#141111" stroke="#7C5E4E" stroke-width="2"/><path fill="#B8A89E" d="${moonPath(+b.dataset.lit, 15)}"/></svg>`);
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true');
    b.addEventListener('click', () => select(b));
  }

  function select(b) {
    buttons.forEach((o) => o.setAttribute('aria-pressed', o === b));
    noteName.textContent = b.textContent.trim();
    noteText.textContent = b.dataset.note;
    const from = current;
    const to = +b.dataset.lit;
    const start = performance.now();
    cancelAnimationFrame(frame);
    const tick = (now) => {
      const t = calm ? 1 : Math.min(1, Math.max(0, now - start) / 700);
      current = from + (to - from) * (1 - (1 - t) ** 3);
      big.setAttribute('d', moonPath(current, 92));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
}
