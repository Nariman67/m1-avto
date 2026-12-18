(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₽';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const still = new URLSearchParams(location.search).has('still');
  const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) document.documentElement.classList.add('still');
  if (!M1.demo) $$('.demo-only').forEach(e => e.remove());

  /* время в Каспийске, а не на телефоне клиента */
  const msk = () => new Date(Date.now() + (new Date().getTimezoneOffset() + 180) * 6e4);
  const DAY = 864e5, MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c;

  const openNow = () => {
    const h = msk().getHours(), on = h >= M1.open && h < M1.close, e = $('#openNow');
    e.classList.toggle('off', !on);
    e.textContent = on ? `Открыто до ${M1.close}:00` : `Откроемся в ${M1.open}:00`;
  };
  openNow(); setInterval(openNow, 6e4);

  /* снег: ближе к фарам хлопья светлее */
  function snow(cv, n, lit) {
    const c = cv.getContext('2d'); let w, h, fl = [], on = false, last = 0, wind = 0;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
      const k = Math.round(n * clamp(w * h / 9e5, .45, 1.3));
      fl = Array.from({ length: k }, () => ({ x: Math.random() * w, y: Math.random() * h, z: .25 + Math.random() ** 2 * .75, p: Math.random() * 6.3 }));
    };
    const draw = t => {
      const dt = Math.min(50, t - last || 16) / 1000; last = t;
      c.clearRect(0, 0, w, h); c.fillStyle = '#fff';
      for (const f of fl) {
        f.y += (26 + f.z * 92) * dt; f.x += (Math.sin(t / 1900 + f.p) * 13 + wind * f.z * 40) * dt;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        if (f.x < -6) f.x = w + 5; else if (f.x > w + 6) f.x = -5;
        let a = .16 + f.z * .42;
        if (lit) { const dx = Math.abs(f.x / w - .5), dy = f.y / h - .6; if (dy > -.06 && dy < .32 && dx < .34) a = Math.min(1, a + .5 * (1 - dx / .34)); }
        c.globalAlpha = a; const r = .7 + f.z * 2.1; c.beginPath(); c.arc(f.x, f.y, r, 0, 6.3); c.fill();
      }
      if (on && !calm) requestAnimationFrame(draw);
    };
    size(); let ww = innerWidth; addEventListener('resize', () => { if (innerWidth !== ww) { ww = innerWidth; size(); if (calm) draw(16); } });
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(t => { last = t; draw(t); }); }).observe(cv);
    addEventListener('pointermove', e => { wind = (e.clientX / innerWidth - .5) * 1.4; }, { passive: true });
  }
  snow($('#snow'), 210, true); snow($('#snow2'), 130, false);

  /* прокрутка: машина подъезжает и слепит фарами, потом сканер проходит по ней сверху вниз */
  const hero = $('.hero'), scan = $('#scan'), car = $('#car'), steps = $$('.st'), pick = $('.pick'), bar = $('.bar');
  let step = -2, tick = false;
  function onScroll() {
    tick = false;
    const y = scrollY, vh = innerHeight, hp = clamp(y / hero.offsetHeight);
    bar.classList.toggle('solid', y > vh * .6);
    if (hp < 1) { hero.style.setProperty('--z', calm ? 1 : (1 + hp * hp * .5).toFixed(3)); hero.style.setProperty('--f', clamp((hp - .25) * 1.3, 0, .9).toFixed(3)); }
    const total = scan.offsetHeight - vh, p = clamp((y - scan.offsetTop) / total, -.2, 1), done = p >= .7;
    if (y > scan.offsetTop - vh && y < scan.offsetTop + scan.offsetHeight) {
      const s = clamp((p - .12) / .4);
      car.style.setProperty('--s', s.toFixed(4)); car.style.setProperty('--b', s > 0 && s < 1 ? 1 : 0);
      const n = p < -.08 ? -1 : done ? 4 : p < .16 ? 0 : p < .34 ? 1 : p < .53 ? 2 : 3;
      if (n !== step) { step = n; steps.forEach((e, i) => e.classList.toggle('on', i === n)); pick.classList.toggle('on', n === 4); n === 4 ? idle() : stopIdle(); if (n !== 4) close(); }
    }
  }
  const ask = () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  $$('a[href="#check"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: scan.offsetTop + (scan.offsetHeight - innerHeight) * .88, behavior: calm ? 'auto' : 'smooth' }); }));

  /* что с машиной: x, y, ширина, высота узла в % от картинки */
  const Z = M1_ZONES, glow = $('#glow'), ray = $('.car-ray'), diag = $('#diag'), btns = {};
  let sel = null, idleT = 0, idleN = 0;
  function light(ids) {
    glow.replaceChildren(); $$('.spark', ray).forEach(e => e.remove()); glow.classList.toggle('hot', !!ids);
    (ids || []).flatMap(z => Z[z]).forEach(([x, y, w, h]) => {
      const st = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
      glow.append(el('i', { style: st })); ray.append(el('span', { className: 'spark', style: st }));
    });
  }
  function idle() { if (calm || sel || idleT) return; const go = () => { const s = M1.symptoms[idleN++ % M1.symptoms.length]; Object.values(btns).forEach(b => b.classList.remove('hint')); btns[s.id].classList.add('hint'); light(s.zones); }; go(); idleT = setInterval(go, 1900); }
  function stopIdle() { clearInterval(idleT); idleT = 0; Object.values(btns).forEach(b => b.classList.remove('hint')); if (!sel) light(null); }
  function close() { if (!sel) return; btns[sel.id].setAttribute('aria-pressed', 'false'); sel = null; diag.hidden = true; pick.classList.remove('open'); title(); light(null); }
  const title = t => { $('.pick-h').textContent = t || 'Что с\u00a0машиной?'; };
  function open(s) {
    if (sel === s) { close(); idle(); return; }
    close(); stopIdle(); sel = s; btns[s.id].setAttribute('aria-pressed', 'true'); light(s.zones); pick.classList.add('open'); title(s.name);
    diag.dataset.go = s.go; diag.hidden = false;
    diag.replaceChildren(
      el('div', { className: 'dg-l' }, el('h3', { textContent: s.say }), el('p', { textContent: s.tip })),
      el('div', { className: 'dg-r' }, el('h4', { textContent: 'Чаще всего это' }), el('ul', {}, ...s.why.map(w => el('li', { textContent: w }))),
        el('div', { className: 'btns' }, el('button', { className: 'btn', type: 'button', textContent: 'Записаться', onclick: () => book({ car: s.name.toLowerCase() }) }), el('button', { className: 'btn btn-line', type: 'button', textContent: 'Назад', onclick: () => { close(); idle(); } }))));
  }
  M1.symptoms.forEach((s, i) => { const b = btns[s.id] = el('button', { className: 'sy', type: 'button', textContent: s.name, onclick: () => open(s) }); b.setAttribute('aria-pressed', 'false'); (i % 2 ? $('#pickR') : $('#pickL')).append(b); });

  /* смета: клиент решает сам */
  const phone = $('#phone'); let shown = 0, anim = 0;
  function count(to) {
    cancelAnimationFrame(anim); const from = shown, t0 = performance.now(), put = v => { $('#sumA').textContent = $('#sumB').textContent = rub(v); };
    shown = to; if (calm) return put(to);
    (function f(t) { const k = clamp((t - t0) / 450), v = Math.round((from + (to - from) * (1 - (1 - k) ** 3)) / 100) * 100; put(k < 1 ? v : to); if (k < 1) anim = requestAnimationFrame(f); })(t0);
  }
  function estimate() {
    const pickd = {}, go = el('button', { className: 'ph-go', type: 'button', disabled: true, textContent: 'Решите по каждой работе' });
    const cards = M1.estimate.map(j => {
      const y = el('button', { className: 'y', type: 'button', textContent: 'Делаем' }), n = el('button', { type: 'button', textContent: 'Не надо' });
      const card = el('div', { className: 'job' }, el('figure', {}, el('img', { src: `img/${j.img}.webp`, alt: '', decoding: 'async', loading: 'lazy' })),
        el('div', {}, el('b', { textContent: j.name }), el('br'), el('small', { textContent: j.note })),
        el('span', { className: 'tag' + (j.when === 'now' ? ' now' : ''), textContent: j.when === 'now' ? 'Лучше сейчас' : 'Может подождать' }),
        el('div', { className: 'job-b' }, el('strong', { textContent: rub(j.price) }), y, n));
      const set = v => { pickd[j.id] = v; y.setAttribute('aria-pressed', v); n.setAttribute('aria-pressed', !v); card.classList.toggle('yes', v); card.classList.toggle('no', !v);
        count(M1.estimate.reduce((a, q) => a + (pickd[q.id] ? q.price : 0), 0));
        if (Object.keys(pickd).length === M1.estimate.length) { go.disabled = false; go.textContent = Object.values(pickd).some(Boolean) ? 'Отправить мастеру' : 'Ничего не делать'; } };
      y.setAttribute('aria-pressed', 'false'); n.setAttribute('aria-pressed', 'false'); y.onclick = () => set(true); n.onclick = () => set(false);
      return card;
    });
    go.onclick = () => repair(Object.values(pickd).some(Boolean));
    phone.replaceChildren(el('div', { className: 'ph-top' }, 'Ваша машина', el('small', { textContent: 'Мастер нашёл три вещи' })), ...cards, go); count(0);
  }
  function repair(any) {
    const li = (any ? ['Ваш ответ у мастера', 'Запчасти на месте', 'Чиним', 'Видео готовой работы', 'Можно забирать'] : ['Ваш ответ у мастера', 'Ничего не трогали', 'Можно забирать']).map(t => el('li', { textContent: t }));
    const end = el('p', { className: 'ph-end' }), again = el('button', { className: 'ph-go', type: 'button', textContent: 'Попробовать ещё раз', onclick: estimate });
    phone.replaceChildren(el('div', { className: 'ph-top' }, 'Ваша машина', el('small', { textContent: any ? 'Идёт ремонт' : 'Без ремонта' })), el('ol', { className: 'track' }, ...li), end, again);
    li.forEach((e, i) => setTimeout(() => { e.classList.add('on'); if (i === li.length - 1) end.textContent = any ? 'Сколько одобрили, столько и заплатили.' : 'Не одобрили, значит не платите.'; }, calm ? 0 : 350 + i * 800));
  }
  estimate();

  /* тахометр сроков */
  const NS = 'http://www.w3.org/2000/svg', g = $('#gauge'), A = h => Math.PI * (1 - h / 24), P = (h, r) => [360 + Math.cos(A(h)) * r, 352 - Math.sin(A(h)) * r].map(v => v.toFixed(1));
  let ticks = '';
  for (let h = 0; h <= 24; h++) { const big = h % 6 === 0, [x1, y1] = P(h, 330), [x2, y2] = P(h, big ? 292 : 310); ticks += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${big ? '#f1f2ef' : '#59616a'}" stroke-width="${big ? 6 : 3}" stroke-linecap="round"/>`; if (big) { const [x, y] = P(h, 258); ticks += `<text x="${x}" y="${+y + 9}" fill="#a9afb4" font-size="27" font-weight="750" text-anchor="middle">${h}${h ? " ч" : ""}</text>`; } }
  g.innerHTML = `<svg viewBox="0 0 720 362" aria-hidden="true">${ticks}<path id="arc" d="M${P(0, 346)}A346 346 0 0 1 ${P(24, 346)}" fill="none" stroke="#ffe02e" stroke-width="7" stroke-linecap="round" pathLength="24" stroke-dasharray="0 48"/><g class="needle"><path d="M350 176L357.500 60q2.500-5 5 0L370 176q-10 7-20 0z" fill="#ffe02e"/></g></svg><div class="g-in"><p class="g-big"></p><p class="g-what"></p><p class="g-q"></p><p class="fine"></p></div>`;
  $('#arc').style.transition = 'stroke-dasharray 1.1s cubic-bezier(.3,1,.5,1)';
  const tabs = M1.times.map((t, i) => { const b = el('button', { type: 'button', textContent: t.big, onclick: () => { clearInterval(tt); time(i); } }); b.setAttribute('role', 'tab'); $('#timeTabs').append(b); return b; });
  let tt = 0, ti = 0;
  function time(i) {
    ti = i; const t = M1.times[i]; tabs.forEach((b, k) => b.setAttribute('aria-selected', k === i));
    $('.needle', g).style.transform = `rotate(${t.h * 7.5 - 90}deg)`; $('#arc').setAttribute('stroke-dasharray', `${t.h} 48`);
    $('.g-big', g).textContent = t.big; $('.g-what', g).textContent = t.what; $('.g-q', g).textContent = `«${t.text}»`; $('.fine', g).textContent = `${t.who}, отзыв в 2ГИС`;
  }
  time(0);
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); if (calm) return; $('.needle', g).style.transform = 'rotate(-90deg)'; setTimeout(() => time(0), 350); tt = setInterval(() => time((ti + 1) % M1.times.length), 5200); }, { threshold: .5 }).observe(g);

  /* работы: центр крупно, соседи зеркально по бокам */
  const flow = $('#flow'), W = [['valves', 'Клапаны, мотор снят и разобран'], ['kia', 'Kia, осмотр снизу'], ['x6', 'BMW X6 на подъёмнике'], ['merc', 'Mercedes-Benz, ремонт мотора'], ['oil', 'BMW, замена масла'], ['wheel', 'Снимаем колесо'], ['lift', 'Наш подъёмник']];
  const figs = W.map(([s, t], i) => { const f = el('figure', {}, el('img', { src: `img/${s}.webp`, alt: t, decoding: 'async', loading: 'lazy', draggable: false })); f.onclick = () => { if (!moved) show(i); }; flow.append(f); return f; });
  let cur = 3, moved = false;
  function show(i, drag = 0) {
    cur = i; const n = W.length, fw = figs[0].offsetWidth || 400, gap = Math.min(fw * .74, innerWidth * .4);
    figs.forEach((f, k) => {
      let d = ((k - i) % n + n) % n; if (d > n / 2) d -= n; d += drag;
      const a = Math.abs(d), s = Math.sign(d);
      f.style.transform = `translateX(calc(-50% + ${(s * Math.min(a, 1) * gap + s * Math.max(0, a - 1) * gap * .72).toFixed(1)}px)) translateZ(${(-a * 190).toFixed(0)}px) rotateY(${(-clamp(d, -1, 1) * 34).toFixed(1)}deg)`;
      f.style.opacity = a > 2.6 ? 0 : 1; f.style.setProperty('--d', (Math.min(a, 2) * .32).toFixed(2)); f.style.zIndex = 20 - Math.round(a * 4); f.style.pointerEvents = a > 2.6 ? 'none' : 'auto';
    });
    if (!drag) $('#flowCap').textContent = W[i][1];
  }
  show(3); addEventListener('resize', () => show(cur));
  let sx = null; const at = e => (e.clientX - sx) / (figs[0].offsetWidth * .74), n7 = W.length;
  flow.addEventListener('pointerdown', e => { sx = e.clientX; moved = false; });
  addEventListener('pointermove', e => { if (sx === null) return; const d = at(e); if (Math.abs(d) > .04) { moved = true; flow.classList.add('drag'); show(cur, d); } });
  const up = e => { if (sx === null) return; const d = moved ? at(e) : 0; sx = null; flow.classList.remove('drag'); if (moved) show(((cur - (Math.abs(d) < .18 ? 0 : Math.sign(d) * Math.max(1, Math.round(Math.abs(d))))) % n7 + n7) % n7); setTimeout(() => { moved = false; }, 30); };
  addEventListener('pointerup', up); addEventListener('pointercancel', e => { if (sx !== null) { sx = null; flow.classList.remove('drag'); show(cur); moved = false; } });
  flow.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); show(((cur + k) % n7 + n7) % n7); } });

  /* гирлянда: каждая лампочка это день до Нового года */
  const t0 = msk(); t0.setHours(0, 0, 0, 0);
  const ny = new Date(t0.getFullYear() + 1, 0, 1), left = Math.round((ny - t0) / DAY), before = left <= 21;
  const days = Array.from({ length: before ? left : 14 }, (_, i) => new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i));
  const free = (d, s) => +d !== +t0 || parseInt(s) > msk().getHours();
  const works = d => M1.slots.some(s => free(d, s));
  $('#nyH').textContent = before ? (left === 1 ? 'Сегодня последний день года' : `До Нового года ${left} ${plural(left, 'день', 'дня', 'дней')}`) : 'Выберите свой день';
  function garland() {
    const G = $('#garland'), w = G.clientWidth, per = w < 560 ? 5 : w < 1000 ? 7 : days.length; G.replaceChildren();
    for (let r = 0; r * per < days.length; r++) {
      const set = days.slice(r * per, r * per + per), row = el('div', { className: 'row' }), sag = per > 7 ? 46 : 22, y = x => 6 + sag * 4 * x * (1 - x);
      const n = set.length, x0 = .5 - n / per / 2;
      row.innerHTML = `<svg viewBox="0 0 100 148" preserveAspectRatio="none" aria-hidden="true"><path d="M-30 6Q-15 ${6 + sag * 1.2} 0 6Q50 ${6 + sag * 2} 100 6Q115 ${6 + sag * 1.2} 130 6" fill="none" stroke="#3b4046" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
      set.forEach((d, i) => {
        const x = x0 + (i + .5) / per, b = el('button', { className: 'lamp' + (before && d.getDate() === 31 && d.getMonth() === 11 ? ' eve' : ''), type: 'button', disabled: !works(d), onclick: () => book({ day: d }) }, String(d.getDate()), el('small', { textContent: +d === +t0 ? 'сегодня' : WD[d.getDay()] }));
        b.setAttribute('aria-label', `Записаться на ${d.getDate()} ${MON[d.getMonth()]}`); b.style.cssText = `left:${x * 100}%;top:${y(x)}px;--i:${r * per + i}`; row.append(b);
      });
      G.append(row);
    }
  }
  garland(); let gw = innerWidth; addEventListener('resize', () => { if (innerWidth !== gw) { gw = innerWidth; garland(); } });

  /* номер с именем */
  const pin = $('#plateIn'), plate = $('#plate');
  const fit = () => { pin.style.fontSize = ''; const base = parseFloat(getComputedStyle(pin).fontSize); let s = base; while (pin.scrollWidth > pin.clientWidth + 1 && s > 16) pin.style.fontSize = (s *= .95) + 'px'; };
  pin.addEventListener('input', () => { const c = pin.selectionStart; pin.value = pin.value.toUpperCase().replace(/[^А-ЯЁA-Z0-9 ]/g, ''); pin.setSelectionRange(c, c); fit(); });
  pin.addEventListener('focus', () => pin.select()); document.fonts.ready.then(fit); addEventListener('resize', fit);
  if (!calm && matchMedia('(hover:hover)').matches) $('#gift').addEventListener('pointermove', e => { const r = plate.getBoundingClientRect(); plate.style.transform = `perspective(900px) rotateY(${clamp((e.clientX - r.left - r.width / 2) / r.width, -1, 1) * 9}deg) rotateX(${clamp((r.top + r.height / 2 - e.clientY) / r.height, -1, 1) * 5}deg)`; });
  async function card() {
    const name = pin.value.trim() || 'ДРУГ', W = 1080, H = 1350, cv = el('canvas', { width: W, height: H }), c = cv.getContext('2d'), F = (s, w = 800, st = 'expanded') => { c.font = `${w} ${s}px "Roboto Flex"`; c.fontStretch = st; };
    const img = new Image(); img.src = 'img/hero-m.webp'; await img.decode().catch(() => 0);
    c.fillStyle = '#0c0d0e'; c.fillRect(0, 0, W, H); if (img.width) { const k = W / img.width; c.drawImage(img, 0, -img.height * k * .1, W, img.height * k); }
    let gr = c.createLinearGradient(0, 0, 0, 560); gr.addColorStop(0, 'rgba(12,13,14,.92)'); gr.addColorStop(1, 'rgba(12,13,14,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, 560);
    gr = c.createLinearGradient(0, 760, 0, H); gr.addColorStop(0, 'rgba(12,13,14,0)'); gr.addColorStop(.35, 'rgba(12,13,14,.9)'); gr.addColorStop(1, '#0c0d0e'); c.fillStyle = gr; c.fillRect(0, 760, W, H - 760);
    c.textAlign = 'center'; c.fillStyle = '#f1f2ef'; const year = before ? ny.getFullYear() : t0.getFullYear();
    F(78); c.fillText(before ? 'С Новым годом!' : 'Тебе подарок', W / 2, 150);
    const px = 90, py = 930, pw = 900, ph = 190; c.fillStyle = '#f3f4f3'; c.beginPath(); c.roundRect(px, py, pw, ph, 22); c.fill(); c.lineWidth = 7; c.strokeStyle = '#101112'; c.beginPath(); c.roundRect(px + 9, py + 9, pw - 18, ph - 18, 15); c.stroke(); c.beginPath(); c.moveTo(px + 710, py + 10); c.lineTo(px + 710, py + ph - 10); c.stroke();
    c.fillStyle = '#101112'; let s = 150; do { F(s); s -= 4; } while (c.measureText(name).width > 650); c.fillText(name, px + 360, py + ph / 2 + s * .37);
    F(96); c.fillText('05', px + 803, py + 112); F(32, 700, 'normal'); c.fillText('RUS', px + 803, py + 155);
    c.fillStyle = '#f1f2ef'; F(46, 700); c.fillText('Дарю тебе проверку машины', W / 2, 1204); c.fillStyle = '#a9afb4'; F(34, 500, 'normal'); c.fillText('М1 Авто, Каспийск, Батырая, 12/3. Тел. +7 920 777-74-11', W / 2, 1268);
    return new Promise(r => cv.toBlob(b => r([b, `podarok-${year}.png`]), 'image/png'));
  }
  $('#giftBtn').onclick = async () => { const [b, n] = await card(), a = el('a', { href: URL.createObjectURL(b), download: n }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); };
  window.m1card = card;

  /* запись */
  const dlg = $('#book'), form = $('#bookForm'), doneBox = $('#bookDone'), err = $('#bErr'); let day, slot;
  const dates = Array.from({ length: 14 }, (_, i) => new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i));
  function chips() {
    const D = $('#bDays'), S = $('#bSlots'); D.replaceChildren(); S.replaceChildren();
    dates.forEach(d => { const b = el('button', { type: 'button', disabled: !works(d), onclick: () => { day = d; if (slot && !free(d, slot)) slot = null; chips(); } }, String(d.getDate()), el('small', { textContent: WD[d.getDay()] })); b.setAttribute('aria-pressed', +d === +day); b.setAttribute('aria-label', `${d.getDate()} ${MON[d.getMonth()]}`); D.append(b); });
    M1.slots.forEach(s => { const b = el('button', { type: 'button', textContent: s, disabled: !free(day, s), onclick: () => { slot = s; chips(); } }); b.setAttribute('aria-pressed', s === slot); S.append(b); });
    const on = $('[aria-pressed=true]', D); if (on && dlg.open) D.scrollTo({ left: on.offsetLeft - D.offsetLeft - D.clientWidth / 2 + on.offsetWidth / 2 });
  }
  function book(o = {}) {
    day = o.day && works(o.day) ? o.day : day || dates.find(works); slot = slot && free(day, slot) ? slot : M1.slots.find(s => free(day, s));
    if (o.car) form.car.value = form.car.value && !M1.symptoms.some(s => s.name.toLowerCase() === form.car.value) ? form.car.value : o.car;
    err.textContent = ''; form.hidden = false; doneBox.hidden = true; if (!dlg.open) dlg.showModal(); chips();
  }
  $$('[data-book]').forEach(b => { b.onclick = () => book(sel ? { car: sel.name.toLowerCase() } : {}); });
  $$('[data-close]').forEach(b => { b.onclick = () => dlg.close(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  form.tel.addEventListener('input', () => {
    let d = form.tel.value.replace(/\D/g, ''); if (!d) { form.tel.value = ''; return; } if (d[0] === '8') d = '7' + d.slice(1); else if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
    form.tel.value = '+7' + (d.length > 1 ? ' ' + d.slice(1, 4) : '') + (d.length > 4 ? ' ' + d.slice(4, 7) : '') + (d.length > 7 ? '-' + d.slice(7, 9) : '') + (d.length > 9 ? '-' + d.slice(9, 11) : '');
  });
  form.addEventListener('submit', e => {
    e.preventDefault(); const tel = form.tel.value.replace(/\D/g, ''), what = form.car.value.trim();
    if (!what) { err.textContent = 'Напишите, какая машина и что случилось'; form.car.focus(); return; }
    if (tel.length !== 11) { err.textContent = 'Проверьте телефон: нужно 10 цифр после +7'; form.tel.focus(); return; }
    const when = `${day.getDate()} ${MON[day.getMonth()]}, ${slot}`, text = `Здравствуйте! Запишите меня: ${when}. ${what[0].toUpperCase() + what.slice(1)}. Телефон ${form.tel.value}`;
    if (!M1.demo) open_(`https://wa.me/${M1.whatsapp}?text=${encodeURIComponent(text)}`);
    doneBox.replaceChildren(el('h2', { textContent: `Ждём вас ${when}` }), el('p', { className: 'msg', textContent: text }),
      el('p', { className: 'fine', textContent: M1.demo ? 'Это пример: заявка никуда не ушла. На готовом сайте она сразу придёт мастеру в WhatsApp.' : 'Отправьте это сообщение в WhatsApp, и мы подтвердим время.' }),
      el('button', { className: 'btn', type: 'button', textContent: 'Хорошо', onclick: () => dlg.close() }));
    form.hidden = true; doneBox.hidden = false; $('.btn', doneBox).focus();
  });
  const open_ = u => window.open(u, '_blank', 'noopener');

  /* картинки ниже готовим заранее по одной, чтобы прокрутка не дёргалась */
  addEventListener('load', async () => { for (const i of $$('main img[loading=lazy]')) { i.loading = 'eager'; await i.decode().catch(() => 0); await new Promise(r => setTimeout(r, 60)); } });

  onScroll();
})();
