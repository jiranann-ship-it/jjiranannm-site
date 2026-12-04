// Landing page motion.
// 1. Opening: the short logo (Figma Frame 17) opens out into the full name (Frame 18); dots move with a soft bounce.
// 2. On the first scroll the name settles into the page and the circles pop out of the name's dots,
//    flowing down into the big circles; the illustrations drop in alongside them.
// 3. Hover: circles show their texture (Frame 19), intro words go bold italic, labels go bold.
(function () {
  const root = document.documentElement;
  const nm = document.getElementById('nm');
  const S = 559 / 1388;               // name scale on the page
  let NAME_X = 92, NAME_Y = 163;      // name position on the page

  // ---------- Phones: rearrange the 1440-wide artwork into an 860-wide column ----------
  if (site.mobile) {
    NAME_X = 150; NAME_Y = 150;
    nm.style.left = NAME_X + 'px'; nm.style.top = NAME_Y + 'px';
    const set = (el, l, t, w) => { el.style.left = l + 'px'; el.style.top = t + 'px'; if (w) el.style.width = w + 'px'; };
    set(document.getElementById('hello'), 62, 330);
    // The row of circles splits in two: the left half, then the right half below it.
    const A = [-58.5, 454], B = [-659, 718];
    const right = new Set(['l-ring-cream', 'l-dot-mint', 'l-semi', 'l-arch', 'l-dot-pink2']);
    for (const p of document.querySelectorAll('.pc-piece')) {
      const name = p.querySelector('img').getAttribute('src').split('/').pop().replace('.png', '');
      const [dx, dy] = right.has(name) ? B : A;
      set(p, parseFloat(p.style.left) + dx, parseFloat(p.style.top) + dy);
    }
    const labs = document.querySelector('.labs');
    labs.setAttribute('viewBox', '0 0 860 1600'); labs.setAttribute('width', 860); labs.setAttribute('height', 1600);
    const labShift = { 'lab-hand': A, 'lab-install': A, 'lab-illus': B, 'lab-graphic': B };
    for (const [id, [dx, dy]] of Object.entries(labShift)) document.getElementById(id).setAttribute('transform', `translate(${dx} ${dy})`);
    // Selected Work wall: framed works in a loose two-column collage on the textured band.
    const WALL = 1580;
    const v = document.querySelector('.v.later');
    set(v, 0, WALL - 30, 860); v.style.height = '2400px'; v.style.clipPath = 'inset(30px 0 0 0)';
    const wall = {
      'sign.png': [60, 30, 260], 'homhom.png': [450, 20, 370], 'oddly.png': [60, 230, 330],
      'poofy.png': [450, 420, 360], 'wrw.png': [470, 720, 320], 'kwan.png': [40, 880, 380],
      'play.png': [470, 1210, 330], 'sudsoi.png': [40, 1300, 390],
    };
    for (const el of document.querySelectorAll('.sw-piece')) {
      const [l, t, w] = wall[el.querySelector('img').getAttribute('src').split('/').pop().split('?')[0]];
      set(el, l, WALL + t, w);
    }
    const PINK = WALL + 1720;
    set(document.querySelector('.cta'), 56, PINK + 70, 748);
    set(document.querySelector('.cta-pink'), 0, PINK, 860);
    document.querySelector('.cta-pink').style.height = '1500px';
    set(document.querySelector('.foot-copy'), 0, 0, 860);
    const fitEnd = () => {
      const cta = document.querySelector('.cta');
      const end = cta.offsetTop + cta.offsetHeight;
      document.querySelector('.foot-copy').style.top = end + 70 + 'px';
      document.querySelector('.cta-pink').style.height = end + 150 - PINK + 'px';
      site.setHeight(end + 150);
    };
    fitEnd();
    if (document.fonts) document.fonts.ready.then(fitEnd);
  }

  // Dot positions in the name's own units (Figma Frame 18 / Layer_3), size 57.
  const NAME = {
    mint452: [160, 1], mint468: [206, 33], ring453: [0, 179], olive464: [296, 71],
    ring465: [280, 260], ring458: [1137, 79], olive461: [1284, 57], olive462: [1285, 0],
  };
  // The same dots in the short logo (Frame 17, placed in the same units), size 54.
  const ABBR = {
    mint452: [543, 32, 54], mint468: [680, 150, 54], ring453: [392, 200, 54], olive464: [590, 98, 54],
    ring465: [576, 275, 54], ring458: [759, 102, 54], olive461: [899, 86, 54], olive462: [899, 32, 54],
    mint420: [680, 204, 54], cream424: [689, 159, 36],
  };
  const dots = [...nm.querySelectorAll('.nd')];
  const place = (el, x, y, size, k = 1) => {
    // Elements are 57 px; centre the scaled dot on the target box.
    const sc = (size / 57) * k;
    el.style.transform = `translate(${x + (size - 57) / 2}px, ${y + (size - 57) / 2}px) scale(${sc})`;
  };
  function dotsToName() {
    for (const d of dots) {
      const p = NAME[d.dataset.k];
      if (p) place(d, p[0], p[1], 57);
      else { const a = ABBR[d.dataset.k]; place(d, a[0], a[1], a[2], 0); }
    }
  }
  function dotsToAbbr(k) {
    for (const d of dots) { const a = ABBR[d.dataset.k]; place(d, a[0], a[1], a[2], k); }
  }


  // The short logo is the full name's J, R and final letter packed close together.
  // Offsets (name units) that move each of those letters from its place in the name to its place in the short logo.
  const ABBR_S = 0.948;
  const ABBR_AT = { 0: [385.2, 19.5], 2: [290.2, 19.2], 6: [-382.9, 19.4] };
  const nls = [...nm.querySelectorAll('.nl')];
  const growers = nls.filter((_, i) => !(i in ABBR_AT));
  function lettersToAbbr() {
    nls.forEach((el, i) => {
      const o = ABBR_AT[i];
      el.style.transition = 'none';
      if (o) { el.style.transform = `translate(${o[0]}px, ${o[1]}px) scale(${ABBR_S})`; el.style.opacity = '0'; }
      else { el.style.transformOrigin = '50% 100%'; el.style.transform = 'scale(0)'; el.style.opacity = '0'; }
    });
  }

  // Where each circle pops out from: a dot of the name, or one of the round letters, in page units.
  const fromLocal = {
    ...Object.fromEntries(Object.entries(NAME).map(([k, [x, y]]) => [k, [x + 28.5, y + 28.5, 57]])),
    a1: [510.5, 210, 110],   // pink circle inside the first "a"
    a2: [954, 209.5, 110],   // mint ring inside the second "a"
  };
  const sourceOnPage = k => {
    const [x, y, d] = fromLocal[k];
    return [NAME_X + x * S, NAME_Y + y * S, d * S];
  };

  // Name centred on screen the way Frame 18 is laid out.
  function introTransform() {
    const s = site.scale;
    const vw = window.innerWidth, vh = window.innerHeight;
    const v = Math.min(vw / 1920, vh / 1080) * 1.04;
    const left = (vw - 1920 * v) / 2 + 266 * v;
    const top = (vh - 1080 * v) / 2 + 358 * v;
    const cx = (left - site.left) / s, cy = top / s;
    return `translate(${cx - NAME_X}px, ${cy - NAME_Y}px) scale(${v / s})`;
  }
  const finalTransform = `scale(${S})`;

  // Wrap every word of the intro text so each can react on its own.
  for (const line of document.querySelectorAll('.hello span')) {
    line.innerHTML = line.textContent.split(' ').map(w => `<i class="w">${w}</i>`).join(' ');
  }
  // Hovering an illustration makes its curved label bold.
  for (const a of document.querySelectorAll('.pc-piece.illus')) {
    const lab = document.getElementById(a.dataset.label);
    const on = () => lab.classList.add('hot'), off = () => lab.classList.remove('hot');
    a.addEventListener('mouseenter', on); a.addEventListener('focus', on);
    a.addEventListener('mouseleave', off); a.addEventListener('blur', off);
  }

  // ---------- Circles flowing out of the name ----------
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function burst() {
    const pieces = [...document.querySelectorAll('.pc-piece')];
    let i = 0;
    for (const p of pieces) {
      const l = parseFloat(p.style.left), t = parseFloat(p.style.top);
      const w = parseFloat(p.style.width), h = parseFloat(p.style.height);
      const cx = l + w / 2, cy = t + h / 2;
      let frames, dur, ease = 'ease-in-out';
      if (p.dataset.drop !== undefined) {
        // Falls straight down onto its spot, then bounces a few times, each bounce smaller.
        const down = 'cubic-bezier(.55,0,1,.45)', up = 'cubic-bezier(0,.55,.45,1)';
        frames = [
          { transform: 'translate(0px, -460px)', opacity: 0, offset: 0, easing: down },
          { opacity: 1, offset: 0.1, easing: down },
          { transform: 'translate(0px, 0px) scale(1.08, 0.9)', offset: 0.42, easing: up },
          { transform: 'translate(0px, -110px) scale(0.98, 1.02)', offset: 0.6, easing: down },
          { transform: 'translate(0px, 0px) scale(1.04, 0.95)', offset: 0.76, easing: up },
          { transform: 'translate(0px, -32px)', offset: 0.86, easing: down },
          { transform: 'translate(0px, 0px) scale(1.015, 0.985)', offset: 0.94, easing: up },
          { transform: 'none', opacity: 1, offset: 1 },
        ];
        dur = 1500; ease = 'linear';
      } else if (p.dataset.from) {
        const [sx, sy, sd] = sourceOnPage(p.dataset.from);
        const dx = sx - cx, dy = sy - cy, s0 = Math.max(sd / Math.max(w, h), 0.06);
        frames = [
          { transform: `translate(${dx}px, ${dy}px) scale(${s0})`, opacity: 0, offset: 0 },
          { transform: `translate(${dx}px, ${dy - 6}px) scale(${s0 * 1.45})`, opacity: 1, offset: 0.14 },
          { transform: `translate(${dx * 0.42}px, ${dy * 0.42 - 34}px) scale(${0.55 + s0 * 0.3})`, offset: 0.44 },
          { transform: 'translate(0px, 12px) scale(1.025, 0.965)', offset: 0.74 },
          { transform: 'translate(0px, -5px) scale(0.99, 1.01)', offset: 0.87 },
          { transform: 'none', opacity: 1, offset: 1 },
        ];
        dur = 1250;
      } else {
        frames = [
          { transform: 'translate(0px, -330px) rotate(-9deg)', opacity: 0, offset: 0 },
          { opacity: 1, offset: 0.18 },
          { transform: 'translate(0px, 12px) rotate(2deg)', offset: 0.7 },
          { transform: 'translate(0px, -5px) rotate(-0.8deg)', offset: 0.86 },
          { transform: 'none', opacity: 1, offset: 1 },
        ];
        dur = 1200;
      }
      const delay = i++ * 85;
      p.animate(frames, { duration: dur, delay, easing: ease, fill: 'backwards' });
      if (p.dataset.label) {
        document.getElementById(p.dataset.label).animate(
          [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: delay + dur * 0.8, fill: 'backwards' });
      }
    }
    root.classList.remove('pieces-wait');
  }
  // Circles stay hidden until the visitor scrolls (or clicks / presses a key), then drop in.
  function burstOnIntent() {
    root.classList.add('pieces-wait');
    let fired = false;
    const go = () => {
      if (fired) return; fired = true;
      ['wheel', 'touchmove', 'keydown', 'scroll', 'pointerdown'].forEach(t => window.removeEventListener(t, go));
      burst();
    };
    ['wheel', 'touchmove', 'keydown', 'scroll', 'pointerdown'].forEach(t => window.addEventListener(t, go, { passive: true }));
  }

  // A dot hops when the pointer touches it (after the opening has finished).
  for (const d of dots) {
    d.addEventListener('mouseenter', () => {
      if (root.classList.contains('intro-on') || root.classList.contains('intro-lock') || d.classList.contains('hop')) return;
      d.classList.add('hop');
    });
    d.addEventListener('animationend', () => d.classList.remove('hop'));
  }

  // ---------- Opening sequence ----------
  if (root.classList.contains('intro-skip')) {
    nm.style.transform = finalTransform;
    dotsToName();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) burstOnIntent();
    return;
  }

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  root.classList.add('intro-lock');
  let stage = 'opening';   // opening → ready → settling → done
  let wantsToGo = false;

  const keepCentred = () => { if (stage === 'opening' || stage === 'ready') nm.style.transform = introTransform(); };
  nm.style.transform = introTransform();
  site.onFit(keepCentred);

  lettersToAbbr();
  dotsToAbbr(0);

  (async function open() {
    await Promise.all([...nm.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
    await sleep(250);
    // 1. The short logo (J, R and the swirl) fades in; its dots pop on one by one.
    nls.forEach((el, i) => { if (i in ABBR_AT) { el.style.transition = 'opacity .5s ease'; el.style.opacity = '1'; } });
    nm.classList.add('popping');
    dots.forEach((d, i) => setTimeout(() => { const a = ABBR[d.dataset.k]; place(d, a[0], a[1], a[2], 1); }, 200 + i * 70));
    await sleep(1500);
    // 2. The three letters drift apart slowly to their places in the full name; the dots travel with them.
    nm.classList.remove('popping');
    const SPREAD = 2000, ease = 'cubic-bezier(.4,.1,.3,1)';
    nls.forEach((el, i) => { if (i in ABBR_AT) { el.style.transition = `transform ${SPREAD}ms ${ease}`; el.style.transform = 'none'; } });
    for (const d of dots) d.style.transition = `transform ${SPREAD}ms ${ease}`;
    dotsToName();
    // 3. As the gap opens, the other letters grow up from the baseline in between, one after another.
    // Wait until the J has covered about 60% of its way out.
    const jEl = nls[0], j0 = ABBR_AT[0][0];
    const t0 = performance.now();
    while (new DOMMatrix(getComputedStyle(jEl).transform).e > j0 * 0.4 && performance.now() - t0 < SPREAD) await sleep(40);
    growers.forEach((el, k) => setTimeout(() => {
      el.style.transition = 'transform .7s cubic-bezier(.34,1.5,.6,1), opacity .25s ease';
      el.style.transform = 'none'; el.style.opacity = '1';
    }, k * 160));
    await sleep(Math.max(0, SPREAD - (performance.now() - t0)) + growers.length * 160 + 500);
    for (const d of dots) d.style.transition = '';
    stage = 'ready';
    if (wantsToGo) settle();
  })();

  async function settle() {
    if (stage !== 'ready') { wantsToGo = true; return; }
    stage = 'settling';
    root.classList.add('pieces-wait');
    nm.classList.add('settling');
    nm.style.transform = finalTransform;
    await sleep(380);
    root.classList.remove('intro-on');
    // Intro lines rise in one after another.
    document.querySelectorAll('.hello span').forEach((s, i) => { s.style.transitionDelay = `${i * 70}ms`; });
    await sleep(320);
    burst();
    await sleep(1900);
    nm.classList.remove('settling');
    root.classList.remove('intro-lock');
    stage = 'done';
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  }

  // Scroll intent: wheel, swipe, keyboard, or a click on the name.
  window.addEventListener('wheel', e => { if (e.deltaY > 4 && stage !== 'done') settle(); }, { passive: true });
  let touchY = null;
  window.addEventListener('touchstart', e => { touchY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', e => {
    if (touchY !== null && touchY - e.touches[0].clientY > 18 && stage !== 'done') settle();
  }, { passive: true });
  window.addEventListener('keydown', e => {
    if (stage === 'done') return;
    if (['ArrowDown', 'PageDown', ' ', 'Enter', 'End'].includes(e.key)) { e.preventDefault(); settle(); }
  });
  nm.addEventListener('click', () => { if (stage !== 'done') settle(); });
})();
