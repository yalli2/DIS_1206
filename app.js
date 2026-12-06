/* DIS_1206 · Conversación I Lección 9·10 — 기말고사 예상문제 200 */
(function () {
  'use strict';
  const { cats: CATS, q: Q } = window.DIS;
  const BY = {}; Q.forEach(q => BY[q.n] = q);
  const KEY = 'DIS_1206_v1';
  const L = 'abcd';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');

  /* ---------- 저장 ---------- */
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S = Object.assign({ name: '', res: {}, wrong: [], exams: [] }, S);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} updBadge(); };
  const updBadge = () => { $('#wcount').textContent = S.wrong.length; };
  const nameIn = $('#sname');
  nameIn.value = S.name; nameIn.oninput = () => { S.name = nameIn.value.trim(); save(); };

  /* ---------- 채점 ---------- */
  const strict = s => (s || '').normalize('NFC').toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ')
    .replace(/\s*([?!.,:;])/g, '$1').replace(/([¿¡])\s*/g, '$1').replace(/[.]+$/, '').trim();
  const loose = s => strict(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿¡?!.,:;]/g, '').replace(/\s+/g, ' ').trim();
  function gradeFill(q, v) {
    if (!v || !v.trim()) return null;
    if (q.a.some(a => strict(a) === strict(v))) return 1;
    if (q.a.some(a => loose(a) === loose(v))) return 0.5;
    return 0;
  }
  const isLec10 = q => q.cat.startsWith('10');
  const lecOf = q => isLec10(q) ? 10 : 9;
  function record(q, sc) {
    S.res[q.n] = sc;
    const i = S.wrong.indexOf(q.n);
    if (sc === 1) { if (i > -1) S.wrong.splice(i, 1); }
    else if (i === -1) S.wrong.push(q.n);
    save();
  }

  /* ---------- 음성 ---------- */
  const HANGUL = /[ㄱ-힝]/;
  let VOICE = null;
  const pickVoice = () => {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    VOICE = vs.find(v => /es[-_]ES/i.test(v.lang) && /google|mónica|monica|lucia|paulina|elvira|natural/i.test(v.name)) || vs.find(v => /es[-_]ES/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || null;
  };
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(t) {
    if (!window.speechSynthesis || !t) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'es-ES'; if (VOICE) u.voice = VOICE; u.rate = 0.92;
    speechSynthesis.speak(u);
  }
  const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
  function spanishFor(q) {
    const ans = q.t === 'mc' ? q.o[q.ans] : q.a[0];
    if (HANGUL.test(ans)) return '';
    if (q.q.includes('____') && ans.split(' ').length <= 3) {
      let t = q.q.replace(/<i>.*?<\/i>/g, '').replace(/<br>/g, ' ');
      t = plain(t).replace('____', ans).replace(/\([^)]*[ㄱ-힝][^)]*\)/g, '').replace(/\[[^\]]*\]/g, '')
        .replace(/—\s*B\s*:?/g, ' ').replace(/\bB\s*:/g, ' ').replace(/\bA\s*:/g, ' ').replace(/\s+/g, ' ').trim();
      if (!HANGUL.test(t)) return t;
    }
    return ans;
  }
  const sayBtn = t => t ? `<button class="say" title="듣기" data-say="${t.replace(/"/g, '&quot;')}">🔊</button>` : '';
  document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });

  /* ---------- 특수문자 ---------- */
  const kbd = $('#kbd'); let lastInput = null;
  document.addEventListener('focusin', e => { if (e.target.matches('.fill input')) { lastInput = e.target; kbd.hidden = false; } });
  $$('button', kbd).forEach(b => b.addEventListener('mousedown', e => {
    e.preventDefault();
    if (!lastInput || lastInput.disabled) return;
    const i = lastInput, s = i.selectionStart ?? i.value.length, en = i.selectionEnd ?? i.value.length;
    i.value = i.value.slice(0, s) + b.textContent + i.value.slice(en);
    i.selectionStart = i.selectionEnd = s + b.textContent.length; i.focus();
    i.dispatchEvent(new Event('input'));
  }));

  /* ---------- 문제 카드 ---------- */
  // mode: 'practice' → 즉시 채점 / 'exam' → 답만 저장
  function qCard(q, opt) {
    const o = Object.assign({ mode: 'practice', idx: null, total: null, answer: undefined, onAnswer: null, showResult: false }, opt);
    const lec = lecOf(q);
    const box = document.createElement('div');
    box.className = 'qcard';
    box.innerHTML = `<div class="qhead"><span><span class="qtag ${lec === 10 ? 'l10' : ''}">L${lec}</span> <span class="qtag fi" style="${q.t === 'mc' ? 'display:none' : ''}">주관식</span> ${CATS[q.cat][1]}</span><span>${o.idx != null ? `${o.idx + 1} / ${o.total} · ` : ''}No. ${q.n}</span></div>
      <p class="qtxt">${q.q}</p><div class="body"></div><div class="fbw"></div>`;
    const body = $('.body', box), fbw = $('.fbw', box);
    const feedback = sc => {
      const sp = spanishFor(q);
      const right = q.t === 'mc' ? `${L[q.ans]}) ${q.o[q.ans]}` : q.a[0];
      const alt = q.t === 'fi' && q.a.length > 1 ? `<div class="ex">다른 정답: ${q.a.slice(1).join(' / ')}</div>` : '';
      const cls = sc === 1 ? 'good' : sc === 0.5 ? 'mid' : 'bad';
      const head = sc === 1 ? '⭕ 정답!' : sc === 0.5 ? '🔺 거의 정답 — 악센트·¿¡ 부호를 확인하세요' : '❌ 오답';
      fbw.innerHTML = `<div class="fb ${cls}"><div>${head}${sc === 1 ? '' : ` · 정답 <span class="ans">${right}</span>`}${sayBtn(sp)}</div>${sc === 1 ? '' : alt}${q.ex ? `<div class="ex">💡 ${q.ex}</div>` : ''}</div>`;
    };
    if (q.t === 'mc') {
      body.innerHTML = `<div class="opts">${q.o.map((t, i) => `<button class="opt" data-i="${i}"><b>${L[i]}</b><span>${t}</span></button>`).join('')}</div>`;
      const btns = $$('.opt', body);
      const paint = (pick, reveal) => btns.forEach((b, i) => {
        b.classList.toggle('sel', i === pick && !reveal);
        if (reveal) { b.classList.toggle('good', i === q.ans); b.classList.toggle('bad', i === pick && pick !== q.ans); b.disabled = true; }
      });
      if (o.answer != null) paint(o.answer, o.showResult || o.mode === 'practice');
      if (o.showResult && o.answer != null) feedback(o.answer === q.ans ? 1 : 0);
      if (o.showResult && o.answer == null) { paint(-1, true); feedback(0); }
      btns.forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (o.mode === 'exam') { paint(i, false); o.onAnswer && o.onAnswer(i); return; }
        const sc = i === q.ans ? 1 : 0;
        paint(i, true); feedback(sc); record(q, sc); o.onAnswer && o.onAnswer(i, sc);
      });
    } else {
      body.innerHTML = `<div class="fill"><input autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${q.q.includes('____') ? '빈칸에 들어갈 말' : '스페인어로 쓰세요'}">${o.mode === 'practice' ? '<button class="btn chk">채점</button>' : ''}</div>`;
      const inp = $('input', body);
      if (o.answer != null) inp.value = o.answer;
      const show = sc => { inp.classList.remove('good', 'mid', 'bad'); inp.classList.add(sc === 1 ? 'good' : sc === 0.5 ? 'mid' : 'bad'); feedback(sc); };
      if (o.showResult) { inp.disabled = true; show(gradeFill(q, o.answer) || 0); }
      if (o.mode === 'exam') inp.oninput = () => o.onAnswer && o.onAnswer(inp.value);
      else {
        const check = () => { const sc = gradeFill(q, inp.value); if (sc == null) { inp.focus(); return; } show(sc); record(q, sc); o.onAnswer && o.onAnswer(inp.value, sc); };
        $('.chk', body).onclick = check;
        inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) check(); };
      }
    }
    return box;
  }

  /* ---------- 공통 ---------- */
  const catsOf = lec => Object.keys(CATS).filter(c => lec === 'all' || (lec === 10 ? c.startsWith('10') : !c.startsWith('10')));
  const catStat = c => { const qs = Q.filter(q => q.cat === c); const done = qs.filter(q => S.res[q.n] != null); const pts = done.reduce((a, q) => a + S.res[q.n], 0); return { total: qs.length, done: done.length, pct: done.length ? Math.round(pts / done.length * 100) : 0 }; };
  const dotCls = n => S.res[n] == null ? '' : S.res[n] === 1 ? 'g' : S.res[n] === 0.5 ? 'm' : 'b';
  const goTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  /* ---------- HOME ---------- */
  function home() {
    const done = Object.keys(S.res).length;
    const pts = Object.values(S.res).reduce((a, b) => a + b, 0);
    const best = S.exams.length ? Math.max(...S.exams.map(e => e.pct)) : null;
    const lp = lec => { const qs = Q.filter(q => lecOf(q) === lec); return Math.round(qs.filter(q => S.res[q.n] === 1).length / qs.length * 100); };
    app.innerHTML = `
      <section class="card hero"><span class="big flagbig"></span>
        <h1>${S.name ? S.name + ', ' : ''}¡Ánimo! 💪</h1>
        <p>스페인어 회화 I · 9과 「Me gusta mucho viajar」 · 10과 「¿Qué te pasa?」 — 문법 · 동사변형 · 교재 회화로 만든 기말고사 예상문제 200</p>
        <div class="stats">
          <div class="stat"><b>${done}<small> / 200</small></b><small>푼 문제</small></div>
          <div class="stat"><b>${done ? Math.round(pts / done * 100) : 0}%</b><small>정답률</small></div>
          <div class="stat"><b>${S.wrong.length}</b><small>오답노트</small></div>
          <div class="stat"><b>${best == null ? '—' : best + '점'}</b><small>모의고사 최고점</small></div>
        </div>
      </section>
      <div class="lessons">
        <button class="lesson l9" data-lec="9"><b>Lección 9 · Me gusta mucho viajar</b><small>gustar · encantar · preferir · también/tampoco · 비교 · 빈도 — 1~100번</small><div class="bar"><i style="width:${lp(9)}%"></i></div></button>
        <button class="lesson l10" data-lec="10"><b>Lección 10 · ¿Qué te pasa?</b><small>doler · 증상·처방 · 현재완료 · 과거분사 · ya/todavía — 101~200번</small><div class="bar"><i style="width:${lp(10)}%"></i></div></button>
      </div>
      <h3>영역별 진도 <small style="color:var(--sub);font-weight:400">— 누르면 그 영역만 연습해요</small></h3>
      <div class="catlist">${Object.keys(CATS).map(c => { const s = catStat(c); return `<div class="catrow" data-cat="${c}"><span><b style="color:${c.startsWith('10') ? 'var(--blue)' : 'var(--red)'}">L${c.startsWith('10') ? 10 : 9}</b> ${CATS[c][1]}</span><div class="mini"><i style="width:${s.done ? s.pct : 0}%"></i></div><span>${s.done}/${s.total}</span></div>`; }).join('')}</div>
      <h3>이렇게 공부하세요</h3>
      <div class="card" style="font-size:15px">① <b>📚 연습</b>에서 영역별로 풀고 해설 확인 → ② 틀린 문제는 <b>❌ 오답노트</b>에서 다시 → ③ <b>📝 모의고사</b>로 실전 점검 → ④ <b>📄 PDF</b> 문제지로 손글씨 연습<br>
        <span style="color:var(--sub);font-size:14px">주관식은 ⭕ 정답 / 🔺 악센트·¿¡ 부호만 틀림(0.5점) / ❌ 오답으로 채점돼요. 정답 옆 🔊 버튼으로 원어민 발음을 들어 보세요.</span></div>`;
    $$('.lesson', app).forEach(b => b.onclick = () => { P.lec = +b.dataset.lec; P.cat = null; P.i = 0; go('practice'); });
    $$('.catrow', app).forEach(r => r.onclick = () => { P.cat = r.dataset.cat; P.lec = r.dataset.cat.startsWith('10') ? 10 : 9; P.i = 0; go('practice'); });
  }

  /* ---------- PRACTICE ---------- */
  const P = { lec: 'all', cat: null, i: 0, only: 'all', set: null };
  function practiceList() {
    if (P.set) return P.set.map(n => BY[n]);
    return Q.filter(q => (P.lec === 'all' || lecOf(q) === P.lec) && (!P.cat || q.cat === P.cat) &&
      (P.only === 'all' || (P.only === 'new' ? S.res[q.n] == null : S.res[q.n] != null && S.res[q.n] < 1)));
  }
  function practice() {
    const list = practiceList();
    if (P.i >= list.length) P.i = Math.max(0, list.length - 1);
    app.innerHTML = `<h2>📚 연습 — 풀면 바로 채점</h2>
      ${P.set ? `<div class="tipbox">❌ 오답노트 ${P.set.length}문항을 다시 푸는 중이에요. 맞히면 오답노트에서 빠져요. <button class="btn ghost sm" id="exitset">전체 문제로</button></div>` : `
      <div class="chips">${[['all', '전체 200'], [9, 'Lección 9'], [10, 'Lección 10']].map(([v, t]) => `<button class="chip ${v === 9 ? 'l9' : v === 10 ? 'l10' : ''} ${P.lec === v ? 'on' : ''}" data-lec="${v}">${t}</button>`).join('')}
        <span style="width:10px"></span>${[['all', '모두'], ['new', '안 푼 문제'], ['bad', '틀린 문제']].map(([v, t]) => `<button class="chip ${P.only === v ? 'on' : ''}" data-only="${v}">${t}</button>`).join('')}</div>
      <div class="chips"><button class="chip ${!P.cat ? 'on' : ''}" data-cat="">전체 영역</button>${catsOf(P.lec).map(c => `<button class="chip ${P.cat === c ? 'on' : ''}" data-cat="${c}">${P.lec === 'all' ? 'L' + (c.startsWith('10') ? 10 : 9) + ' ' : ''}${CATS[c][1]}</button>`).join('')}</div>`}
      <div id="qzone"></div>
      <div class="nav"><button class="btn ghost" id="prev">← 이전</button><span id="pos" style="color:var(--sub);font-size:14px"></span><button class="btn" id="next">다음 →</button></div>
      <div class="dots" id="dots"></div>`;
    $$('[data-lec]', app).forEach(b => b.onclick = () => { P.lec = b.dataset.lec === 'all' ? 'all' : +b.dataset.lec; P.cat = null; P.i = 0; practice(); });
    $$('[data-only]', app).forEach(b => b.onclick = () => { P.only = b.dataset.only; P.i = 0; practice(); });
    $$('[data-cat]', app).forEach(b => b.onclick = () => { P.cat = b.dataset.cat || null; P.i = 0; practice(); });
    const ex = $('#exitset'); if (ex) ex.onclick = () => { P.set = null; P.i = 0; practice(); };
    const draw = () => {
      const zone = $('#qzone');
      zone.innerHTML = '';
      if (!list.length) { zone.innerHTML = '<div class="card empty">조건에 맞는 문제가 없어요 🎉</div>'; $('.nav').style.display = 'none'; return; }
      const q = list[P.i];
      zone.appendChild(qCard(q, { idx: P.i, total: list.length, onAnswer: () => drawDots() }));
      $('#pos').textContent = `${P.i + 1} / ${list.length}`;
      $('#prev').disabled = P.i === 0;
      $('#next').textContent = P.i === list.length - 1 ? '처음으로 ↺' : '다음 →';
      drawDots();
      const inp = $('.fill input', zone); kbd.hidden = !inp; if (inp && window.innerWidth > 700) inp.focus();
    };
    const drawDots = () => {
      $('#dots').innerHTML = list.map((q, i) => `<button class="${dotCls(q.n)} ${i === P.i ? 'cur' : ''}" data-i="${i}">${q.n}</button>`).join('');
      $$('#dots button').forEach(b => b.onclick = () => { P.i = +b.dataset.i; draw(); });
    };
    $('#prev').onclick = () => { if (P.i > 0) { P.i--; draw(); goTop(); } };
    $('#next').onclick = () => { P.i = P.i < list.length - 1 ? P.i + 1 : 0; draw(); goTop(); };
    draw();
  }

  /* ---------- EXAM ---------- */
  const E = { range: 'all', count: 50, run: null };
  function exam() {
    if (E.run && !E.run.done) return examRun();
    if (E.run && E.run.done) return examResult();
    app.innerHTML = `<h2>📝 모의고사</h2>
      <div class="card setup">
        <div><b>범위</b><div class="seg" id="rg">${[['all', '9과 + 10과'], ['9', 'Lección 9'], ['10', 'Lección 10']].map(([v, t]) => `<button data-v="${v}" class="${E.range === v ? 'on' : ''}">${t}</button>`).join('')}</div></div>
        <div><b>문항 수</b><div class="seg" id="ct">${[20, 50, 100, 200].map(v => `<button data-v="${v}" class="${E.count === v ? 'on' : ''}">${v}문항</button>`).join('')}</div></div>
        <div style="color:var(--sub);font-size:14px">문제는 무작위로 섞여 나오고, 다 풀고 <b>제출</b>하면 100점 만점으로 환산해 채점해요. (주관식 🔺 = 0.5점)</div>
        <div><button class="btn red" id="start">시험 시작 ▶</button></div>
      </div>
      <h3>지난 모의고사 기록</h3>
      ${S.exams.length ? `<div class="catlist">${S.exams.slice(-10).reverse().map(e => `<div class="catrow" style="cursor:default"><span>${e.date} · ${e.range === 'all' ? '9+10과' : e.range + '과'} ${e.total}문항</span><div class="mini"><i style="width:${e.pct}%"></i></div><span><b>${e.pct}점</b></span></div>`).join('')}</div>` : '<div class="card empty">아직 기록이 없어요.</div>'}`;
    $$('#rg button').forEach(b => b.onclick = () => { E.range = b.dataset.v; exam(); });
    $$('#ct button').forEach(b => b.onclick = () => { E.count = +b.dataset.v; exam(); });
    $('#start').onclick = () => {
      let pool = Q.filter(q => E.range === 'all' || String(lecOf(q)) === E.range);
      pool = pool.map(q => [Math.random(), q.n]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, E.count);
      E.run = { list: pool, ans: {}, i: 0, t0: Date.now(), done: false };
      examRun();
    };
  }
  let tick = null;
  function examRun() {
    const R = E.run, list = R.list;
    app.innerHTML = `<h2 style="display:flex;justify-content:space-between;align-items:center">📝 모의고사 <span class="timer" id="tm"></span></h2>
      <div id="qzone"></div>
      <div class="nav"><button class="btn ghost" id="prev">← 이전</button><span id="pos" style="color:var(--sub);font-size:14px"></span><button class="btn" id="next">다음 →</button></div>
      <div class="dots" id="dots"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px"><button class="btn ghost sm" id="quit">그만두기</button><button class="btn red" id="submit">제출하고 채점하기</button></div>`;
    clearInterval(tick);
    const tm = () => { const s = Math.floor((Date.now() - R.t0) / 1000); const el = $('#tm'); if (el) el.textContent = `⏱ ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; else clearInterval(tick); };
    tm(); tick = setInterval(tm, 1000);
    const answered = n => R.ans[n] != null && String(R.ans[n]).trim() !== '';
    const drawDots = () => {
      $('#dots').innerHTML = list.map((n, i) => `<button class="${answered(n) ? 'a' : ''} ${i === R.i ? 'cur' : ''}" data-i="${i}">${i + 1}</button>`).join('');
      $$('#dots button').forEach(b => b.onclick = () => { R.i = +b.dataset.i; draw(); });
    };
    const draw = () => {
      const q = BY[list[R.i]], zone = $('#qzone');
      zone.innerHTML = '';
      zone.appendChild(qCard(q, { mode: 'exam', idx: R.i, total: list.length, answer: R.ans[q.n], onAnswer: v => { R.ans[q.n] = v; drawDots(); } }));
      $('#pos').textContent = `${R.i + 1} / ${list.length} · 답한 문항 ${list.filter(answered).length}`;
      $('#prev').disabled = R.i === 0; $('#next').disabled = R.i === list.length - 1;
      kbd.hidden = !$('.fill input', zone);
      drawDots();
    };
    $('#prev').onclick = () => { if (R.i > 0) { R.i--; draw(); goTop(); } };
    $('#next').onclick = () => { if (R.i < list.length - 1) { R.i++; draw(); goTop(); } };
    $('#quit').onclick = () => { if (confirm('모의고사를 그만둘까요? 답한 내용은 저장되지 않아요.')) { E.run = null; clearInterval(tick); exam(); } };
    $('#submit').onclick = () => {
      const left = list.filter(n => !answered(n)).length;
      if (left && !confirm(`아직 답하지 않은 문항이 ${left}개 있어요. 제출할까요?`)) return;
      clearInterval(tick);
      let pts = 0;
      R.sc = {};
      list.forEach(n => { const q = BY[n], a = R.ans[n]; const sc = q.t === 'mc' ? (a === q.ans ? 1 : 0) : (gradeFill(q, a == null ? '' : String(a)) || 0); R.sc[n] = sc; pts += sc; S.res[n] = sc; const wi = S.wrong.indexOf(n); if (sc === 1) { if (wi > -1) S.wrong.splice(wi, 1); } else if (wi === -1) S.wrong.push(n); });
      R.pts = pts; R.pct = Math.round(pts / list.length * 100); R.secs = Math.floor((Date.now() - R.t0) / 1000); R.done = true;
      const d = new Date();
      S.exams.push({ date: `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, range: E.range, total: list.length, pct: R.pct });
      save(); examResult(); goTop();
    };
    draw();
  }
  function examResult() {
    const R = E.run, list = R.list;
    const g = R.pct >= 95 ? '¡Excelente! 🏆' : R.pct >= 85 ? '¡Muy bien! 🌟' : R.pct >= 70 ? '¡Bien! 👍' : '¡Ánimo! 다시 한 번 💪';
    const cs = {};
    list.forEach(n => { const c = BY[n].cat; cs[c] = cs[c] || { t: 0, p: 0 }; cs[c].t++; cs[c].p += R.sc[n]; });
    const wrongs = list.filter(n => R.sc[n] < 1);
    kbd.hidden = true;
    app.innerHTML = `<div class="card result">
        <div style="color:var(--sub)">${S.name ? S.name + ' · ' : ''}모의고사 ${list.length}문항 · ${Math.floor(R.secs / 60)}분 ${R.secs % 60}초</div>
        <div class="score">${R.pct}<small> 점</small></div>
        <span class="grade">${g}</span>
        <div style="margin-top:8px;color:var(--sub);font-size:14px">맞힌 점수 ${R.pts} / ${list.length}</div>
        <div class="rcats">${Object.keys(cs).sort((a, b) => Object.keys(CATS).indexOf(a) - Object.keys(CATS).indexOf(b)).map(c => { const p = Math.round(cs[c].p / cs[c].t * 100); return `<div class="catrow" style="cursor:default"><span><b style="color:${c.startsWith('10') ? 'var(--blue)' : 'var(--red)'}">L${c.startsWith('10') ? 10 : 9}</b> ${CATS[c][1]}</span><div class="mini"><i style="width:${p}%;background:${p >= 80 ? 'var(--ok)' : p >= 60 ? 'var(--mid)' : 'var(--no)'}"></i></div><span>${cs[c].p}/${cs[c].t}</span></div>`; }).join('')}</div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:18px;flex-wrap:wrap"><button class="btn ghost" id="again">새 모의고사</button>${wrongs.length ? '<button class="btn red" id="redo">틀린 문제만 연습하기</button>' : ''}</div>
      </div>
      ${wrongs.length ? `<h3>틀린 문제 다시 보기 (${wrongs.length})</h3><div class="review" id="rv"></div>` : '<div class="card empty">모두 맞혔어요! 🎉</div>'}`;
    const rv = $('#rv');
    if (rv) wrongs.forEach(n => rv.appendChild(qCard(BY[n], { mode: 'exam', answer: R.ans[n] == null ? null : R.ans[n], showResult: true })));
    $('#again').onclick = () => { E.run = null; exam(); };
    const rd = $('#redo'); if (rd) rd.onclick = () => { P.set = wrongs.slice(); P.i = 0; E.run = null; go('practice'); };
  }

  /* ---------- WRONG ---------- */
  function wrong() {
    const ws = S.wrong.slice().sort((a, b) => a - b);
    app.innerHTML = `<h2>❌ 오답노트 <small style="font-size:15px;color:var(--sub);font-weight:400">${ws.length}문항</small></h2>
      ${ws.length ? `<div class="tipbox">틀리거나 🔺(악센트·부호)였던 문제가 모여 있어요. 다시 풀어서 맞히면 오답노트에서 빠져요.</div>
        <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap"><button class="btn red" id="redo">오답 ${ws.length}문항 다시 풀기 ▶</button><button class="btn ghost" id="clr">오답노트 비우기</button></div>
        <div class="catlist">${Object.keys(CATS).map(c => { const k = ws.filter(n => BY[n].cat === c).length; return k ? `<div class="catrow" style="cursor:default"><span>${CATS[c][0]} · ${CATS[c][1]}</span><div></div><span><b style="color:var(--no)">${k}</b></span></div>` : ''; }).join('')}</div>`
        : '<div class="card empty">오답노트가 비어 있어요. 📚 연습이나 📝 모의고사를 풀어 보세요!</div>'}`;
    const rd = $('#redo'); if (rd) rd.onclick = () => { P.set = ws; P.i = 0; go('practice'); };
    const cl = $('#clr'); if (cl) cl.onclick = () => { if (confirm('오답노트를 비울까요?')) { S.wrong = []; save(); wrong(); } };
  }

  /* ---------- PDF ---------- */
  function pdf() {
    app.innerHTML = `<h2>📄 PDF 문제지 · 답안지</h2>
      <div class="pdfs">
        <a class="pdfcard" href="pdf/DIS_1206_questions.pdf" target="_blank" rel="noopener"><span class="ic">📝</span><b>문제지 (200문항)</b><small>객관식 135 · 주관식 65 · A4 15쪽 · 이름·점수 칸 포함</small></a>
        <a class="pdfcard" href="pdf/DIS_1206_answers.pdf" target="_blank" rel="noopener"><span class="ic">✅</span><b>답안지 (정답 · 해설)</b><small>빠른 정답표 + 문항별 정답 · 허용답 · 해설</small></a>
      </div>
      <div class="card" style="margin-top:14px;font-size:14px;color:var(--sub)">문제지를 인쇄해서 손으로 풀고, 답안지로 채점해 보세요. 주관식은 악센트(á é í ó ú)와 ¿ ¡ 부호까지 정확히 써야 해요.</div>`;
  }

  /* ---------- 라우팅 ---------- */
  const VIEWS = { home, practice, exam, wrong, pdf };
  function go(v) {
    if (v !== 'exam') clearInterval(tick);
    $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    if (location.hash.slice(1) !== v) history.replaceState(null, '', '#' + v);
    kbd.hidden = true;
    VIEWS[v](); goTop();
  }
  $$('.tabs button').forEach(b => b.onclick = () => go(b.dataset.v));
  updBadge();
  go(VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'home');
})();
