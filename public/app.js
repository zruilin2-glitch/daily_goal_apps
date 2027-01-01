// 每日目標怪獸：所有畫面。規則與資料在 model.js，怪獸繪圖在 monster.js（沿用「今天粗甚麼」v19）
import * as M from './model.js';
import * as C from './cloud.js';
import { monsterSVG, shopPrice, shopItem, SHOP, bgClass, MONSTER_PARTS, OUTFIT_PARTS, OUTFIT_KEYS, partKeys, DEFAULT_MONSTER, partOptions, isPremiumOption, colorCss, fmtSize } from './monster.js';

const $app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const COIN = '🪙';
const ICON = {
  today: '<rect x="4" y="4" width="16" height="16" rx="5"/><path d="m8 12.2 2.8 2.8L16 9.5"/>',
  goals: '<path d="M10 6h10M10 12h10M10 18h10"/><circle cx="5" cy="6" r="1.4"/><circle cx="5" cy="12" r="1.4"/><circle cx="5" cy="18" r="1.4"/>',
  stats: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 2.8V7M16 2.8V7"/><path d="M8 14h2M14 14h2M8 17.3h2"/>',
  monster: '<path d="M5 20v-8a7 7 0 0 1 14 0v8l-2.3-1.6L14.3 20 12 18.4 9.7 20l-2.4-1.6z"/><path d="M7 7.2 5.4 3.8M17 7.2l1.6-3.4"/><circle cx="9.6" cy="11.5" r=".9"/><circle cx="14.4" cy="11.5" r=".9"/>',
  friends: '<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c.6-3.3 3-5 6-5s5.4 1.7 6 5"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 6M17.5 14.8c1.8.6 3 2.2 3.4 4.7"/>',
  back: '<path d="M15 4.5 7.5 12l7.5 7.5"/>',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const TABS = [['today', '今日目標'], ['goals', '目標設定'], ['stats', '數據統計'], ['monster', '我的怪獸'], ['friends', '好友狀況']];
const coinChip = n => `<span class="coin-chip" aria-label="${n} 枚金幣"><i aria-hidden="true">${COIN}</i>${n}</span>`;
const scaleOf = lv => 0.72 + 0.5 * (1 - 1 / 1.06 ** (lv - 1));
const drawMon = (m, lv, cats, label) => monsterSVG(m, { scale: scaleOf(lv), feats: M.featsFrom(cats || {}), label: esc(label || '') });
const dateText = k => { const d = M.parse(k); return `${d.getMonth() + 1} 月 ${d.getDate()} 日（${M.WEEK[M.dow(k)]}）`; };

function shell(title, body, { tab, sub = '', back = '', still = false } = {}) {
  $app.innerHTML = `<header class="topbar">${back ? `<a class="icon-btn" href="${back}" aria-label="返回">${icon('back')}</a>` : ''}
      <div class="topbar-title"><h1>${esc(title)}</h1>${sub ? `<small>${sub}</small>` : ''}</div><div class="topbar-actions">${coinChip(M.rewards().coins)}</div></header>
    <main class="page with-tabs ${still ? 'still' : ''}" id="main" tabindex="-1">${body}</main>
    <nav class="tabbar" aria-label="主要分頁">${TABS.map(([id, l]) => `<a class="tab ${tab === id ? 'on' : ''}" href="#${id}"${tab === id ? ' aria-current="page"' : ''}>${icon(id)}<span>${l}</span></a>`).join('')}</nav>`;
}

let toastEl, toastT;
function toast(msg) {
  if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); }
  toastEl.textContent = msg; requestAnimationFrame(() => toastEl.classList.add('show'));
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2400);
}
// 視窗：按背景或 Esc 關閉，焦點留在裡面
function modal(html, { cls = '', onClose } = {}) {
  const back = document.activeElement, w = document.createElement('div');
  w.className = 'modal-wrap ' + cls; w.innerHTML = cls ? html : `<div class="modal card" role="dialog" aria-modal="true">${html}</div>`;
  document.body.append(w);
  const close = () => { if (!w.isConnected) return; w.remove(); if (back?.isConnected) back.focus({ preventScroll: true }); onClose?.(); };
  w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-close]')) close(); });
  w.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { const f = [...w.querySelectorAll('button,input')], a = f[0], z = f.at(-1);
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  return { w, close };
}
function ask(msg, ok, fn, danger = false) {
  const m = modal(`<p>${esc(msg)}</p><div class="modal-actions"><button class="btn ghost" data-close>取消</button><button class="btn ${danger ? 'danger' : 'primary'}" data-ok>${esc(ok)}</button></div>`);
  $('[data-ok]', m.w).onclick = () => { m.close(); fn(); }; $('[data-close]', m.w).focus();
}

// ───────── 1. 今日目標 ─────────
function segs(g, f) {
  if (g.times > 12) return `<div class="q-bar"><i style="width:${f * 100}%"></i></div>`;
  return `<div class="q-segs" aria-hidden="true">${Array.from({ length: g.times }, (_, i) => `<i style="--w:${Math.round(Math.max(0, Math.min(1, f * g.times - i)) * 100)}%"></i>`).join('')}</div>`;
}
const amtText = (g, p, k) => k && M.isWeekly(g) ? `<span>這天 ${M.num(M.dayAmt(g, k))}${esc(g.unit || '次')}</span>` : g.unit ? `<span>${M.num(p.amt)}／${M.num(g.total)}${esc(g.unit)}</span>` : `<span>${g.freq === 'weekly' ? '這週累積' : M.isOnce(g) ? `${k ? '當天' : '今天'}額外加的` : k ? '當天' : '今天'}</span>`;
const stepText = g => g.unit ? `${M.num(M.stepOf(g))}${g.unit}` : '1 次';
// k：從日曆點進來的那一天；沒有就是今天
function row(g, fresh, k) {
  const p = M.progress(g, k);
  return `<li class="q-row ${p.done ? 'done' : ''} ${fresh === g.id ? 'fresh' : ''}" data-id="${g.id}">
    <div class="q-under add" aria-hidden="true">＋${esc(stepText(g))}</div><div class="q-under sub" aria-hidden="true">撤銷一次</div>
    <div class="q-card" role="button" tabindex="0" aria-label="${esc(g.name)}，${p.times}／${g.times} 次${p.done ? '，已達成' : ''}。點兩下輸入實際量，右方向鍵完成一次，左方向鍵撤銷">
      <span class="q-ic" aria-hidden="true">${M.catOf(g.cat).icon}</span>
      <div class="q-main"><div class="q-name"><b>${esc(g.name)}</b>${M.isWeekly(g) ? '<span class="chip">每週</span>' : M.isOnce(g) ? '<span class="chip q-once">臨時</span>' : ''}${p.done ? '<span class="q-stamp">達成</span>' : ''}</div>${segs(g, p.f)}
        <div class="q-meta">${amtText(g, p, k)}<b>${p.times}／${g.times} 次</b></div>${p.over ? `<div class="q-over">超額 ＋${M.num(p.over)}${esc(g.unit || '次')}</div>` : ''}</div>
      <button class="q-plus" type="button" aria-label="${esc(g.name)} ${p.done ? '再加一次' : '完成一次'}">＋</button>
    </div></li>`;
}
function renderToday({ still = false, fresh = null } = {}) {
  const t = M.today(), list = M.goalsToday(), extra = M.extraDone(t), R = M.rewards(), m = M.S.monster, st = M.dayStat(t);
  const todo = list.filter(g => !M.progress(g).done), done = list.filter(g => M.progress(g).done);
  const wk = list.filter(M.isWeekly);
  shell('今日目標', `
    <a class="card q-hero" href="#monster"><div class="q-pen${bgClass(m)}">${drawMon(m, R.level, R.cats, m.name)}</div>
      <div class="q-hero-info"><b>${esc(m.name)}<small>Lv.${R.level}</small></b>
        <div><div class="q-bar" role="img" aria-label="經驗值 ${R.into}／${R.need}"><i style="width:${R.into / R.need * 100}%"></i></div><div class="q-line"><span>經驗值</span><span>${R.into}／${R.need}</span></div></div>
        <div class="q-line q-sum"><span>今天 ${st.done}／${st.total}</span>${wk.length ? `<span>每週 ${wk.filter(g => M.progress(g).done).length}／${wk.length}</span>` : ''}${extra ? `<span>臨時 ＋${extra}</span>` : ''}</div></div></a>
    ${list.length ? '<p class="hint">右滑完成一次，左滑撤銷，點兩下輸入實際的量</p>' : ''}
    <div class="sec-h"><h2>未達成 <span>${todo.length} 個</span></h2><button class="q-pill q-add" type="button" id="once">＋ 臨時任務</button></div>
    ${todo.length ? `<ul class="q-list">${todo.map(g => row(g, fresh)).join('')}</ul>` : `<div class="card q-none">${list.length ? '全部達成了！' + esc(m.name) + '吃得好飽。' : `還沒有目標。<br><br><a class="btn game" href="#goal-new">新增第一個目標</a>`}</div>`}
    ${done.length ? `<div class="sec-h"><h2>已達成</h2><span>${done.length} 個</span></div><ul class="q-list">${done.map(g => row(g, fresh)).join('')}</ul>` : ''}
    ${M.cloud ? '' : `<div class="foot"><span>示範 模式：資料只存在這個瀏覽器，好友是示範資料</span><button class="link-btn" id="reset">清空，從我自己的目標開始</button></div>`}`,
  { tab: 'today', sub: dateText(t), still });
  if ($('#reset')) $('#reset').onclick = () => ask('清掉示範的目標、紀錄和怪獸，從零開始？', '從零開始', () => { M.reset(true); location.hash = '#design'; toast('清好了，先設計你的怪獸'); });
  $('#once').onclick = () => onceModal();
  document.querySelectorAll('.q-row').forEach(li => bindRow(li));
}
const repaint = (k, fresh = null) => { const y = scrollY; k ? renderStats(true, fresh) : renderToday({ still: true, fresh }); scrollTo(0, y); };
// 臨時任務：當天額外加的，可以先加進來，也可以直接記成做完了
function onceModal(k) {
  const m = modal(`<h2>${k ? dateText(k) + '的' : '今天的'}臨時任務</h2><form class="q-form" novalidate>
    <label class="field"><span>做什麼</span><input id="o-name" maxlength="20" autocomplete="off" placeholder="例如：整理衣櫃"></label>
    <fieldset class="cuisine-field"><legend>類型</legend><div class="cuisine-opts">${Object.entries(M.CATS).map(([k, c]) => `<label class="cuisine-opt"><input type="radio" name="ocat" value="${k}" ${k === 'life' ? 'checked' : ''}><span><i>${c.icon}</i>${c.label}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>分幾次完成</legend><div class="q-step"><button type="button" class="q-plus" data-s="-1" aria-label="減少">−</button><b id="o-times" aria-live="polite">1</b><button type="button" class="q-plus" data-s="1" aria-label="增加">＋</button></div></fieldset>
    <label class="toggle"><div><b>好友看得到內容</b></div><input type="checkbox" id="o-vis" checked><span class="switch"></span></label>
    <p class="form-error" role="alert" hidden></p>
    <div class="q-duo"><button class="btn ghost" type="button" data-did>已經做完了</button><button class="btn game" type="submit">加到${k ? '這天' : '今天'}</button></div></form>
    <button class="link-btn" type="button" data-close style="align-self:center">取消</button>`);
  let times = 1; const f = $('form', m.w), inp = $('#o-name', m.w); inp.focus(); inp.oninput = () => { $('.form-error', m.w).hidden = true; };
  f.addEventListener('click', e => { const s = e.target.closest('[data-s]'); if (s) { times = Math.max(1, Math.min(50, times + +s.dataset.s)); $('#o-times', m.w).textContent = times; } });
  const go = did => {
    const name = inp.value.trim(); if (!name) { const er = $('.form-error', m.w); er.textContent = '寫一下要做什麼'; er.hidden = false; return inp.focus(); }
    const g = M.addOnceTask({ name, cat: f.ocat.value, times, visible: $('#o-vis', m.w).checked, since: k }); m.close();
    if (did) return change(g, () => M.addLog(g, g.total, k), k);
    repaint(k, g.id); toast(`「${name}」加到${k ? dateText(k) : '今天'}了`);
  };
  f.onsubmit = e => { e.preventDefault(); go(false); }; $('[data-did]', m.w).onclick = () => go(true);
}
// 加一次、輸入實際量、撤銷都走這裡：算出獎勵差額，再播動畫
function change(g, fn, k) {
  const a = M.rewards(), was = M.progress(g, k).done; fn();
  const b = M.rewards(), p = M.progress(g, k), now = p.done;
  repaint(k, now !== was ? g.id : null);
  const pen = $('.q-hero .q-pen'), dx = b.xp - a.xp, dc = b.coins - a.coins; // 從日曆補登時沒有怪獸卡
  if (now && !was) { pen?.classList.add('yum'); navigator.vibrate?.(30); toast(dx > 0 ? `${g.name}達成！+${dx} 經驗${dc > 0 ? ` +${dc}${COIN}` : ''}` : `${g.name}達成！${k ? '那天' : '今天'}的經驗值已經拿滿了`); }
  else if (now && p.over) toast(`${g.name}超額 ＋${M.num(p.over)}${g.unit || '次'}`);
  if (dx || dc) pen?.insertAdjacentHTML('beforeend', `<span class="q-pop">${dx > 0 ? '+' : '−'}${Math.abs(dx)} 經驗 ${dc ? `${dc > 0 ? '+' : '−'}${Math.abs(dc)}${COIN}` : ''}</span>`);
  if (b.level > a.level) setTimeout(() => levelUp(b), 900);
}
const addOnce = (g, k) => { change(g, () => M.addLog(g, M.stepOf(g), k), k); };
const undo = (g, k) => { const L = M.logsOf(g, k).filter(l => !k || l.date === k), l = L.at(-1); if (!l) return toast(k ? '這天沒有紀錄可以撤銷' : '還沒有紀錄可以撤銷'); change(g, () => M.removeLog(l.id), k); toast(`撤銷了 ${g.unit ? M.num(l.amt) + g.unit : '1 次'}`); };
function bindRow(li, k) {
  const g = M.goalOf(li.dataset.id), c = $('.q-card', li); let x0, y0, dx = 0, on = false, axis = '', lastTap = 0;
  const TH = 70;
  const end = commit => {
    if (!on) return; on = false; c.classList.remove('drag'); c.style.transform = '';
    const d = dx; dx = 0; setTimeout(() => li.classList.remove('r', 'l', 'go'), 200);
    if (commit && axis === 'x' && Math.abs(d) >= TH) d > 0 ? addOnce(g, k) : undo(g, k);
  };
  c.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.q-plus')) return; on = true; axis = ''; dx = 0; x0 = e.clientX; y0 = e.clientY; });
  c.addEventListener('pointermove', e => {
    if (!on) return; const mx = e.clientX - x0, my = e.clientY - y0;
    if (!axis) { if (Math.hypot(mx, my) < 8) return; axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'; if (axis === 'x') { c.setPointerCapture(e.pointerId); c.classList.add('drag'); } }
    if (axis !== 'x') return;
    dx = mx; const s = Math.sign(mx), a = Math.abs(mx), v = a < 110 ? a : 110 + (a - 110) * .25;
    c.style.transform = `translateX(${s * v}px)`;
    li.classList.toggle('r', mx > 0); li.classList.toggle('l', mx < 0); li.classList.toggle('go', a >= TH);
  });
  c.addEventListener('pointerup', e => {
    if (on && !axis) { const n = e.timeStamp; if (n - lastTap < 420) { lastTap = 0; setTimeout(() => amountModal(g, k), 0); } else lastTap = n; }
    end(true);
  });
  c.addEventListener('pointercancel', () => end(false));
  $('.q-plus', li)?.addEventListener('click', () => addOnce(g, k));
  c.addEventListener('keydown', e => {
    if (e.target !== c) return;
    const f = { ArrowRight: () => addOnce(g, k), ArrowLeft: () => undo(g, k), Enter: () => amountModal(g, k), ' ': () => amountModal(g, k) }[e.key];
    if (f) { e.preventDefault(); f(); if (!$('.modal-wrap')) $(`.q-row[data-id="${g.id}"] .q-card`)?.focus({ preventScroll: true }); }
  });
}
function amountModal(g, k) {
  const p = M.progress(g, k), u = g.unit || '次', st = M.stepOf(g), left = Math.max(0, g.total - p.amt), logs = M.logsOf(g, k);
  const quick = [...new Set([st / 2, st, left].map(v => Math.round(v * 10) / 10))].filter(v => v > 0 && (g.unit || Number.isInteger(v)));
  const m = modal(`<h2>${M.catOf(g.cat).icon} ${esc(g.name)}</h2><p class="muted small">${k ? `${dateText(k)}，${M.isWeekly(g) ? '那週' : ''}` : ''}目前 ${M.num(p.amt)}／${M.num(g.total)}${esc(u)}。輸入這次實際做了多少：</p>
    <form><div class="q-amt"><input id="amt" type="number" inputmode="decimal" min="0" step="any" aria-label="這次的量" placeholder="${M.num(st).replace(/,/g, '')}"><span>${esc(u)}</span></div></form>
    <div class="q-quick">${quick.map(v => `<button class="q-pill" type="button" data-v="${v}">${v === Math.round(left * 10) / 10 ? '補滿 ' : ''}${M.num(v)}${esc(u)}</button>`).join('')}</div>
    <p class="form-error" role="alert" hidden></p>
    ${logs.length ? `<div><b class="small">${M.isWeekly(g) ? (k ? '那週' : '這週') : k ? '當天' : '今天'}的紀錄</b><ul class="q-logs">${logs.map(l => `<li><span>${M.isWeekly(g) ? `週${M.WEEK[M.dow(l.date)]} ` : ''}${M.key(new Date(l.ts)) === l.date ? new Date(l.ts).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false }) : '補登'}　${M.num(l.amt)}${esc(u)}</span><button class="q-x" data-del="${l.id}">刪除</button></li>`).join('')}</ul></div>` : ''}
    <div class="modal-actions"><button class="btn ghost" data-close>取消</button><button class="btn game" data-ok>記下來</button></div>
    ${M.isOnce(g) ? '<button class="link-btn danger" type="button" data-drop style="align-self:center">刪除這個臨時任務</button>' : ''}`);
  const drop = $('[data-drop]', m.w); if (drop) drop.onclick = () => { m.close(); ask(`刪除「${g.name}」？它的紀錄和經驗值也會一起拿掉。`, '刪除', () => { M.removeOnceTask(g.id); repaint(k); toast('刪除了'); }, true); };
  const inp = $('#amt', m.w); inp.focus();
  const ok = v => { const e = $('.form-error', m.w); if (!(v > 0) || v > g.total * 100) { e.textContent = v > 0 ? '這個數字太大了，再確認一下' : '請輸入大於 0 的數字'; e.hidden = false; inp.focus(); return; } m.close(); change(g, () => M.addLog(g, v, k), k); };
  $('form', m.w).onsubmit = e => { e.preventDefault(); ok(+inp.value); }; $('[data-ok]', m.w).onclick = () => ok(+inp.value);
  m.w.addEventListener('click', e => { const q = e.target.closest('[data-v]'), d = e.target.closest('[data-del]');
    if (q) { inp.value = q.dataset.v; inp.focus(); } if (d) { m.close(); change(g, () => M.removeLog(d.dataset.del), k); } });
}
function levelUp(R) {
  const z = M.sizeAt(R.level), mo = M.S.monster;
  const m = modal(`<div role="dialog" aria-modal="true" aria-label="升級"><div class="big">升級！</div><div class="mon">${drawMon(mo, R.level, R.cats, mo.name)}</div>
    <p>${esc(mo.name)}長到 Lv.${R.level} 了<br>${fmtSize(z.cm)} 公分，${fmtSize(z.kg)} 公斤<br>升級獎勵 ＋${M.RULE.levelCoin}${COIN}</p><button class="btn game" data-close>太棒了</button></div>`, { cls: 'q-level' });
  $('[data-close]', m.w).focus(); navigator.vibrate?.([40, 60, 80]);
}

// ───────── 2. 目標設定 ─────────
const TPL = [['喝水', 'water', 'daily', 2000, 'cc', 2], ['走路', 'sport', 'daily', 8000, '步', 4], ['看書', 'read', 'daily', 20, '分鐘', 1], ['運動', 'sport', 'weekly', 3, '', 3], ['早睡', 'sleep', 'daily', 1, '', 1], ['冥想', 'mind', 'daily', 10, '分鐘', 1], ['打掃', 'life', 'days', 1, '', 1]];
let draft = null; // 從範本或好友帶過來的設定
const fromTpl = ([name, cat, freq, total, unit, times]) => ({ name, cat, freq, total, unit, times, days: freq === 'days' ? [5] : [], visible: true });
function renderGoals() {
  const L = M.activeGoals(), item = g => `<a class="card q-set" href="#goal-${g.id}"><span class="q-ic">${M.catOf(g.cat).icon}</span><span class="q-main"><b>${esc(g.name)}</b><small>${M.freqText(g)}，${esc(M.planText(g))}</small></span><span class="chip q-eye">${g.visible ? '好友可見' : '🔒 私人'}</span></a>`;
  const sec = (t, a) => a.length ? `<div class="sec-h"><h2>${t}</h2><span>${a.length} 個</span></div>${a.map(item).join('')}` : '';
  shell('目標設定', `<a class="btn game block" href="#goal-new">＋ 新增目標</a>
    <div class="q-tpl" aria-label="常用目標">${TPL.map((t, i) => `<button class="q-pill" data-t="${i}">${M.catOf(t[1]).icon} ${t[0]}</button>`).join('')}</div>
    ${sec('每日', L.filter(g => g.freq === 'daily'))}${sec('每週', L.filter(g => g.freq !== 'daily'))}
    ${L.length ? '' : '<div class="card q-none">點上面的常用目標，或自己新增一個</div>'}`, { tab: 'goals' });
  $('.q-tpl').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { draft = fromTpl(TPL[b.dataset.t]); location.hash = '#goal-new'; } };
}
function renderGoalForm(id) {
  const old = id && M.goalOf(id); if (id && (!old || old.until || M.isOnce(old))) { location.replace('#goals'); return; }
  const g = { days: [], visible: true, name: '', cat: 'water', freq: 'daily', total: 1, unit: '', times: 1, ...(old || draft || {}) }; const from = draft?.from; draft = null;
  g.days = [...g.days];
  shell(old ? '修改目標' : '新增目標', `<form class="card q-form" novalidate>
    ${from ? `<div class="q-prev">沿用${esc(from)}的目標，可以改成適合你的量</div>` : ''}
    <label class="field"><span>目標名稱</span><input id="f-name" maxlength="20" autocomplete="off" placeholder="例如：喝水" value="${esc(g.name)}"></label>
    <fieldset class="cuisine-field"><legend>類型（會影響怪獸長出的變化）</legend><div class="cuisine-opts">${Object.entries(M.CATS).map(([k, c]) => `<label class="cuisine-opt"><input type="radio" name="cat" value="${k}" ${g.cat === k ? 'checked' : ''}><span><i>${c.icon}</i>${c.label}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>多久一次</legend><div class="q-seg" id="f-freq">${[['daily', '每天'], ['weekly', '一週累積'], ['days', '指定星期']].map(([k, l]) => `<button type="button" data-f="${k}">${l}</button>`).join('')}</div></fieldset>
    <fieldset id="f-days"><legend>星期幾</legend><div class="q-days">${M.WEEK.map((w, i) => `<button type="button" class="q-pill" data-d="${i}" aria-label="星期${w}">${w}</button>`).join('')}</div></fieldset>
    <fieldset><legend id="l-times">分幾次完成</legend><div class="q-step"><button type="button" class="q-plus" data-s="-1" aria-label="減少">−</button><b id="f-times" aria-live="polite"></b><button type="button" class="q-plus" data-s="1" aria-label="增加">＋</button></div></fieldset>
    <div class="q-two"><label class="field"><span>總量（可不填）</span><input id="f-total" type="number" inputmode="decimal" min="0" step="any" placeholder="2000" value="${g.unit ? g.total : ''}"></label><label class="field"><span>單位</span><input id="f-unit" maxlength="6" autocomplete="off" placeholder="cc" value="${esc(g.unit)}"></label></div>
    <div class="q-prev" id="f-prev" aria-live="polite"></div>
    <label class="toggle"><div><b>好友看得到內容</b><small>關掉的話，好友只看到「私人目標」和次數</small></div><input type="checkbox" id="f-vis" ${g.visible ? 'checked' : ''}><span class="switch"></span></label>
    <p class="form-error" role="alert" hidden></p>
    <button class="btn game block" type="submit">${old ? '儲存' : '開始這個目標'}</button>
    ${old ? '<button class="link-btn danger" type="button" id="f-del">刪除這個目標</button>' : ''}</form>`, { tab: 'goals', back: '#goals' });
  const total = () => +$('#f-total').value, unit = () => $('#f-unit').value.trim();
  const upd = () => {
    document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === g.freq));
    document.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', g.days.includes(+b.dataset.d)));
    $('#f-days').hidden = g.freq !== 'days'; $('#f-times').textContent = g.times;
    $('#l-times').textContent = g.freq === 'weekly' ? '一週幾次' : '一天分幾次';
    const w = g.freq === 'weekly' ? '這週' : '當天', t = total();
    $('#f-prev').textContent = t > 0 ? `右滑一次記 ${M.num(t / g.times)}${unit()}，${w}滿 ${M.num(t)}${unit()} 就達成` : `右滑一次記 1 次，${w}滿 ${g.times} 次就達成`;
  };
  const form = $('form');
  form.addEventListener('input', upd);
  form.addEventListener('click', e => {
    const f = e.target.closest('[data-f]'), d = e.target.closest('[data-d]'), s = e.target.closest('[data-s]');
    if (f) g.freq = f.dataset.f; if (d) { const n = +d.dataset.d; g.days = g.days.includes(n) ? g.days.filter(x => x !== n) : [...g.days, n].sort(); } if (s) g.times = Math.max(1, Math.min(50, g.times + +s.dataset.s));
    if (f || d || s) upd();
  });
  form.onsubmit = e => {
    e.preventDefault(); const er = $('.form-error'), bad = (m, el) => { er.textContent = m; er.hidden = false; $(el)?.focus(); };
    g.name = $('#f-name').value.trim(); if (!g.name) return bad('幫目標取個名字', '#f-name');
    if (g.freq === 'days' && !g.days.length) return bad('至少選一個星期幾', '[data-d]');
    const t = total(); if ($('#f-total').value && !(t > 0)) return bad('總量要大於 0', '#f-total');
    if (t > 0 && !unit()) return bad('填了總量，也要填單位，例如 cc、步、分鐘', '#f-unit');
    if (unit() && !(t > 0)) return bad('填了單位，也要填總量', '#f-total');
    Object.assign(g, { cat: form.cat.value, total: t > 0 ? t : g.times, unit: t > 0 ? unit() : '', visible: $('#f-vis').checked });
    if (!old) Object.assign(g, { id: M.uid(), since: M.today() }); delete g.from;
    M.saveGoal(g); toast(old ? '已儲存' : `「${g.name}」加入了`); location.hash = old ? '#goals' : '#today';
  };
  if (old) $('#f-del').onclick = () => ask(`刪除「${old.name}」？之後不會再出現，過去的紀錄和經驗值會留著。`, '刪除', () => { M.dropGoal(old.id); location.hash = '#goals'; toast('刪除了'); }, true);
  upd();
}

// ───────── 3. 數據統計 ─────────
let sv = 'month', wk0 = null, mo0 = null, pick = null, only = '';
function renderStats(still = false, fresh = null) {
  const seg = `<div class="q-seg" role="group" aria-label="檢視">${[['week', '週'], ['month', '月曆'], ['sum', '統計']].map(([k, l]) => `<button data-sv="${k}" aria-pressed="${sv === k}">${l}</button>`).join('')}</div>`;
  const y = scrollY; shell('數據統計', seg + ({ week: weekView, month: () => monthView(fresh), sum: sumView })[sv](), { tab: 'stats', still }); if (still) scrollTo(0, y);
  document.querySelectorAll('#main .q-row').forEach(li => bindRow(li, pick));
  if ($('#once')) $('#once').onclick = () => onceModal(pick);
  $('#main').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.sv) sv = d.sv; else if (d.go) { if (sv === 'week') wk0 = M.addDays(wk0, 7 * d.go); else { const x = M.parse(mo0); x.setMonth(x.getMonth() + +d.go); mo0 = M.key(x); pick = null; } }
    else if (d.day) pick = d.day; else if ('only' in d) only = d.only; else return;
    renderStats(true);
    if (d.day) { const top = $('#day').getBoundingClientRect().top, want = innerHeight * .5; if (top > want) scrollBy({ top: top - want, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } // 讓選的那天露出來，日曆也還看得到
  };
}
const nav = (t, end) => `<div class="q-nav"><button data-go="-1" aria-label="上一個">‹</button><h2>${t}</h2><button data-go="1" aria-label="下一個" ${end ? 'disabled' : ''}>›</button></div>`;
function weekView() {
  const t = M.today(); wk0 ||= M.weekStart(t); const D = M.WEEK.map((_, i) => M.addDays(wk0, i)), md = k => `${+k.slice(5, 7)}/${+k.slice(8)}`;
  const ex = D.map(M.extraDone), L = M.S.goals.filter(g => !M.isOnce(g) && g.since <= D[6] && (!g.until || g.until > D[0]));
  const cell = (g, k) => {
    if (k > t) return M.scheduled(g, k) ? '<div class="q-dot future"></div>' : '<div class="q-dot off">－</div>';
    if (!M.scheduled(g, k)) return '<div class="q-dot off">－</div>';
    if (M.isWeekly(g)) { const n = M.S.logs.filter(l => l.gid === g.id && l.date === k).length; return n ? `<div class="q-dot full">${g.unit ? '✓' : n > 1 ? n : '✓'}</div>` : '<div class="q-dot"></div>'; }
    const p = M.progress(g, k); return p.done ? '<div class="q-dot full">✓</div>' : `<div class="q-dot" style="--w:${p.f * 100}%"></div>`;
  };
  return nav(`${md(D[0])} 到 ${md(D[6])}`, wk0 >= M.weekStart(t)) + `<section class="card"><div class="q-wk" style="margin-bottom:12px">${D.map((k, i) => `<small class="${k === t ? 'now' : ''}">${M.WEEK[i]}<br>${+k.slice(8)}</small>`).join('')}</div>
    ${L.map(g => { const ds = D.filter(k => k <= t && M.scheduled(g, k)), p = M.isWeekly(g) ? M.progress(g, D[0]) : null;
      return `<div class="q-wgoal"><div><b>${M.catOf(g.cat).icon} ${esc(g.name)}</b><span>${p ? `${p.times}／${g.times} 次` : `${ds.filter(k => M.progress(g, k).done).length}／${ds.length} 天`}</span></div><div class="q-wk">${D.map(k => cell(g, k)).join('')}</div></div>`; }).join('') || '<p class="q-none">這週還沒有目標</p>'}${ex.some(Boolean) ? `<div class="q-wgoal"><div><b>⭐ 臨時任務</b><span>完成 ${ex.reduce((a, b) => a + b, 0)} 個</span></div><div class="q-wk">${ex.map(n => n ? `<div class="q-dot full">${n}</div>` : '<div class="q-dot off">－</div>').join('')}</div></div>` : ''}</section>`;
}
function monthView(fresh) {
  const t = M.today(); mo0 ||= t.slice(0, 8) + '01'; const f = M.parse(mo0), n = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(), pad = M.dow(mo0), R = M.rewards();
  if (!pick && mo0.slice(0, 7) === t.slice(0, 7)) pick = t;
  if (only && !M.goalOf(only)) only = '';
  const og = only && M.goalOf(only), mini = monsterSVG({ ...M.S.monster, bg: 'none' }, { scale: 1 });
  const day = i => { const k = mo0.slice(0, 8) + String(i).padStart(2, '0'); if (k > t) return `<button class="q-day future" disabled><span>${i}</span></button>`;
    let w = 0, full = false, txt = '沒有目標'; const star = og ? 0 : M.extraDone(k);
    if (og) { if (M.isWeekly(og)) { full = M.S.logs.some(l => l.gid === og.id && l.date === k); txt = full ? '有做' : '沒做'; } else if (M.scheduled(og, k)) { const p = M.progress(og, k); w = p.f; full = p.done; txt = full ? '達成' : `${Math.round(w * 100)}%`; } }
    else { const s = M.dayStat(k); if (s.total) { w = s.done / s.total; full = s.done === s.total; txt = `達成 ${s.done}／${s.total}`; } }
    return `<button class="q-day ${full ? 'full' : ''} ${k === t ? 'now' : ''}" style="--w:${Math.round(w * 100)}%" data-day="${k}" aria-pressed="${pick === k}" aria-label="${dateText(k)}，${txt}${star ? `，臨時任務 ${star} 個` : ''}"><span>${i}</span>${full ? mini : ''}${star ? '<em>⭐</em>' : ''}</button>`; };
  const list = pick ? M.S.goals.filter(g => M.scheduled(g, pick) || M.isWeekly(g) && M.dayAmt(g, pick)) : [];
  return `<div class="q-tpl"><button class="q-pill" data-only="" aria-pressed="${!only}">全部</button>${M.S.goals.filter(g => !M.isOnce(g)).map(g => `<button class="q-pill" data-only="${g.id}" aria-pressed="${only === g.id}">${M.catOf(g.cat).icon} ${esc(g.name)}</button>`).join('')}</div>`
    + nav(`${f.getFullYear()} 年 ${f.getMonth() + 1} 月`, mo0.slice(0, 7) >= t.slice(0, 7))
    + `<section class="card"><div class="q-cal">${M.WEEK.map(w => `<small>${w}</small>`).join('')}${'<i></i>'.repeat(pad)}${Array.from({ length: n }, (_, i) => day(i + 1)).join('')}</div>
      <div class="q-key"><span><i style="background:var(--p-red)"></i>${og ? '達成' : '當天全部達成'}</span><span><i style="background:linear-gradient(0deg,var(--p-sun) 50%,var(--surface) 50%)"></i>達成一部分</span>${og ? '' : '<span>⭐ 完成臨時任務</span>'}</div></section>`
    + (pick ? `<div class="sec-h" id="day"><h2>${dateText(pick)}</h2><button class="q-pill q-add" type="button" id="once">＋ 臨時任務</button></div>
      ${list.length ? `<p class="hint">${pick === t ? '' : '忘了記可以在這裡補。'}右滑加一次，左滑撤銷，點兩下輸入實際的量</p><ul class="q-list">${list.map(g => row(g, fresh, pick)).join('')}</ul>` : '<div class="card q-none">這天還沒有目標，可以補一個臨時任務</div>'}` : '<p class="hint">點日期可以看當天的進度，也可以補登記</p>');
}
function sumView() {
  const s = M.streaks(), R = M.rewards(), L = M.activeGoals(), rs = L.map(g => [g, M.goalRate(g)]), n = rs.reduce((a, [, r]) => a + r.n, 0), d = rs.reduce((a, [, r]) => a + r.d, 0);
  const tile = (v, u, l) => `<div class="card"><small>${l}</small><b>${v}<em>${u}</em></b></div>`;
  const t30 = M.addDays(M.today(), -29), sumAmt = g => M.S.logs.filter(l => l.gid === g.id && l.date >= t30).reduce((a, l) => a + l.amt, 0);
  return `<div class="q-tiles">${tile(s.cur, '天', '目前連續達成')}${tile(s.best, '天', '最長連續')}${tile(n ? Math.round(d / n * 100) : 0, '%', '近 30 天達成率')}${tile(R.total, '次', '總共達成')}</div>
    <p class="hint">一天至少達成一個目標，就算連續</p>
    <section class="card"><h3>各目標達成率（近 30 天）</h3>${rs.sort((a, b) => b[1].pct - a[1].pct).map(([g, r]) => `<div class="q-rate"><div><b>${M.catOf(g.cat).icon} ${esc(g.name)}</b><b>${r.n ? r.pct + '%' : '還沒有資料'}</b></div><div class="q-bar" aria-hidden="true"><i style="width:${r.pct}%"></i></div><small>達成 ${r.d}／${r.n} ${M.isWeekly(g) ? '週' : '天'}，累積 ${M.num(sumAmt(g))}${esc(g.unit || '次')}</small></div>`).join('') || '<p class="muted">還沒有目標</p>'}</section>`;
}

// ───────── 4. 我的怪獸 ─────────
function renderMonster() {
  const R = M.rewards(), m = M.S.monster, z = M.sizeAt(R.level), title = M.titleOf(R.total), nt = M.TITLES.find(([x]) => R.total < x);
  shell('我的怪獸', `<div class="q-stage${bgClass(m)}">${drawMon(m, R.level, R.cats, m.name)}</div>
    <section class="card"><div class="q-mhead"><h2>${esc(m.name)}</h2><span class="q-lv" style="font-size:22px">Lv.${R.level}</span></div>
      <p class="muted">${fmtSize(z.cm)} 公分，${fmtSize(z.kg)} 公斤 ${title ? `<span class="title-chip">${title}</span>` : ''}</p>
      <div style="margin:12px 0 4px" class="q-bar"><i style="width:${R.into / R.need * 100}%"></i></div><div class="q-line"><span>再 ${R.need - R.into} 經驗值升級</span><span>${R.into}／${R.need}</span></div>
      <hr><div class="q-line" style="font-size:15px;color:var(--text)"><span>今天拿到</span><b>${R.today.xp}／${M.RULE.capXp} 經驗，${R.today.coin}／${M.RULE.capCoin} ${COIN}</b></div></section>
    <a class="btn game block" href="#design">換造型和服飾</a>
    <section class="card"><h3>成長變化</h3><p class="muted small">同一類目標達成 5 次會長出變化，20 次會升級。每升一級送 ${M.RULE.levelCoin} 金幣。${nt ? `再達成 ${nt[0] - R.total} 次得到「${nt[1]}」。` : ''}</p>
      <ul class="dex-grid q-dex">${Object.entries(M.CATS).map(([k, c]) => { const n = R.cats[k] || 0, lv = M.FEAT_AT.filter(x => n >= x).length; return `<li class="dex-cell ${n ? 'seen' : ''} lv${lv}"><i>${c.icon}</i><b>${c.label}</b><span>${n} 次</span><small>${lv ? c.change + (lv > 1 ? '（升級）' : '') : `再 ${5 - n} 次：${c.change}`}</small></li>`; }).join('')}</ul></section>
    <section class="card growth"><div class="growth-pair"><figure><div class="growth-pen">${drawMon({ ...m, bg: 'none' }, 1)}</div><figcaption><b>一開始</b><span>20 公分</span></figcaption></figure><span class="growth-arrow">→</span><figure><div class="growth-pen now${bgClass(m)}">${drawMon(m, R.level, R.cats)}</div><figcaption><b>現在</b><span>${fmtSize(z.cm)} 公分</span></figcaption></figure></div></section>
    ${M.cloud ? `<section class="card account"><h3>我的帳號</h3><p class="muted small">${esc(C.user.email)}${M.S.me.owner ? '，你是主人' : ''}</p><form class="q-re"><input id="me-name" maxlength="12" autocomplete="nickname" aria-label="好友看到的名字" value="${esc(M.S.me.name)}"><button class="btn small ghost">改名字</button></form><button class="link-btn" id="out">登出</button></section>` : ''}`, { tab: 'monster' });
  if (!M.cloud) return;
  $('.account form').onsubmit = async e => { e.preventDefault(); const v = $('#me-name').value.trim(); if (!v) return toast('名字不能空白'); try { await C.rename(v); toast('名字改好了'); } catch (x) { toast(C.errText(x)); } };
  $('#out').onclick = () => ask('登出？資料都在雲端，下次登入就會回來。', '登出', async () => { try { await C.logout(); history.replaceState(null, '', '#today'); route(); } catch (x) { toast(C.errText(x)); } });
}
let dt = 'shape';
const PART = k => MONSTER_PARTS[k] || OUTFIT_PARTS[k];
function renderDesign() {
  const m = { ...DEFAULT_MONSTER, ...M.S.monster }, premium = M.S.premium !== false; // Premium 由主人決定，和等級無關（沿用 v19）
  const owns = (p, v) => !shopPrice(p, v) || M.S.owned.includes(shopItem(p, v));
  shell(M.S.monster.name ? '換造型和服飾' : '設計你的怪獸', `${premium ? '<div class="notice premium-notice"><b class="notice-h">PREMIUM 怪獸工作室</b><br><span>標 ★ 的是 Premium 專屬造型，服飾大家都能穿。</span></div>' : ''}<form class="card designer" novalidate><div id="d"></div>
    <label class="field"><span>怪獸的名字</span><input id="m-name" maxlength="12" autocomplete="off" value="${esc(m.name)}"></label><p class="form-error" role="alert" hidden></p>
    <button class="btn game block" type="submit">儲存造型</button><button class="link-btn" type="button" id="rnd">隨機來一隻</button></form>`, { tab: 'monster', back: M.S.monster.name ? '#monster' : '' });
  const box = $('#d');
  const draw = (b = true) => {
    const of = OUTFIT_KEYS.includes(dt), tabs = of ? OUTFIT_KEYS : partKeys(premium), sx = $('.part-tabs', box)?.scrollLeft || 0;
    const th = v => dt === 'color' ? `<i class="swatch" style="background:${colorCss(v)}"></i>` : dt === 'bg' ? `<i class="bg-swatch${bgClass({ bg: v })}"></i>` : monsterSVG({ ...m, [dt]: v });
    box.innerHTML = `<div class="designer-stage${bgClass(m)}"><div class="designer-mon ${b ? 'boing' : ''}">${monsterSVG(m, { label: '預覽' })}</div></div>
      <div class="design-mode" role="group" aria-label="類別" style="margin:14px 0 10px"><button type="button" data-mode="shape" aria-pressed="${!of}">造型</button><button type="button" data-mode="hat" aria-pressed="${of}">服飾和商店</button></div>
      <div class="part-tabs">${tabs.map(k => `<button type="button" class="part-tab" data-tab="${k}" aria-selected="${k === dt}">${PART(k).label}${MONSTER_PARTS[k]?.premium ? '<i class="star-tag" aria-label="Premium">★</i>' : ''}</button>`).join('')}</div>
      ${of ? `<div class="wallet-bar"><span>標價的用金幣買，買了永久擁有</span><span>${COIN} <b>${M.rewards().coins}</b></span></div>` : ''}
      <div class="opts ${dt}" style="margin:6px 0 14px">${partOptions(dt, premium).map(([v, l]) => { const pm = isPremiumOption(dt, v), ow = owns(dt, v);
        return `<button type="button" class="opt ${pm ? 'premium' : ''} ${ow ? '' : 'locked'}" data-v="${v}" aria-pressed="${m[dt] === v}">${th(v)}<span>${l}</span>${pm ? '<i class="star-tag" aria-label="Premium">★</i>' : !ow ? `<i class="price-tag">${COIN}${shopPrice(dt, v)}</i>` : ''}</button>`; }).join('')}</div>`;
    $('.part-tabs', box).scrollLeft = sx;
  };
  box.onclick = e => {
    const a = e.target.closest('[data-mode],[data-tab]'); if (a) { const s = a.dataset.tab ? `[data-tab="${a.dataset.tab}"]` : `[data-mode="${a.dataset.mode}"]`; dt = a.dataset.mode || a.dataset.tab; draw(false); $(s, box).focus({ preventScroll: true }); return; }
    const o = e.target.closest('.opt'); if (!o) return; const v = o.dataset.v, l = PART(dt).options[v], pr = shopPrice(dt, v);
    if (!owns(dt, v)) { const c = M.rewards().coins; if (c < pr) return toast(`${l}要 ${pr} 枚，還差 ${pr - c} 枚`);
      return ask(`用 ${COIN}${pr} 買「${l}」？買完剩 ${c - pr} 枚。`, '買！', () => { M.buy(dt, v); m[dt] = v; draw(); $('.topbar-actions').innerHTML = coinChip(M.rewards().coins); toast(`買到${l}了！記得按儲存`); }); }
    m[dt] = v; draw(); $(`.opt[data-v="${v}"]`, box)?.focus({ preventScroll: true });
  };
  $('#rnd').onclick = () => { for (const k of [...partKeys(premium), ...OUTFIT_KEYS]) { const o = partOptions(k, premium).map(([v]) => v).filter(v => owns(k, v)); m[k] = (OUTFIT_KEYS.includes(k) || MONSTER_PARTS[k]?.premium) && Math.random() < .5 ? 'none' : o[Math.floor(Math.random() * o.length)]; } draw(); scrollTo(0, 0); };
  $('form').onsubmit = e => { e.preventDefault(); m.name = $('#m-name').value.trim(); if (!m.name) { const x = $('.form-error'); x.textContent = '幫怪獸取個名字'; x.hidden = false; $('#m-name').focus(); return; } const first = !M.S.monster.name; M.saveMonster(m); toast(first ? `${m.name}誕生了！` : '造型更新了'); const to = first ? '#today' : '#monster'; if (location.hash === to) route(); else location.hash = to; };
  draw(false);
}

// ───────── 5. 好友狀況 ─────────
const fday = f => { const d = f.goals.filter(([g]) => !M.isWeekly(g) && !M.isOnce(g)); return [d.filter(([g, n]) => n >= g.times).length, d.length]; };
// 雲端模式：先顯示上次抓到的，再抓最新的
async function loadFriends(again) {
  try { await C.friends(); } catch (x) { return toast(C.errText(x)); }
  if (location.hash.startsWith('#friend') && !document.querySelector('.modal-wrap')) again();
}
let friendsAt = 0;
function inviteModal() {
  const url = `${location.origin}${location.pathname}#join-${M.S.me.invite}`;
  const m = modal(`<h2>邀請好友</h2><p class="small">把連結傳給朋友。他註冊並接受後，你們就看得到彼此的狀況。</p><input id="inv-url" readonly value="${esc(url)}" aria-label="邀請連結"><div class="modal-actions">${navigator.share ? '<button class="btn ghost" data-sh>分享</button>' : ''}<button class="btn game" data-cp>複製連結</button></div><button class="link-btn" data-new>連結外流了？換一個新的</button>`);
  $('[data-cp]', m.w).onclick = async () => { try { await navigator.clipboard.writeText($('#inv-url', m.w).value); toast('複製好了，貼給朋友吧'); } catch { $('#inv-url', m.w).select(); toast('請長按連結自己複製'); } };
  if (navigator.share) $('[data-sh]', m.w).onclick = () => navigator.share({ title: '每日目標怪獸', text: `${M.S.me.name}邀請你一起養怪獸`, url: $('#inv-url', m.w).value }).catch(() => {});
  $('[data-new]', m.w).onclick = async () => { try { await C.resetInvite(); m.close(); inviteModal(); toast('換好了，舊連結不能用了'); } catch (x) { toast(C.errText(x)); } };
}
function renderFriends(still = false) {
  if (M.cloud && !still && Date.now() - friendsAt > 5000) { friendsAt = Date.now(); loadFriends(() => location.hash === '#friends' ? renderFriends(true) : route(true)); }
  const F = M.S.friends;
  shell('好友狀況', `${!F ? '<div class="card q-none">正在看看好友的狀況…</div>' : F.length ? '' : '<div class="card q-none">還沒有好友。把邀請連結傳給朋友，就能看到彼此的怪獸和進度。</div>'}${(F || []).map(f => { const [d, n] = fday(f); return `<a class="card q-friend" href="#friend-${f.id}"><div class="q-pen${bgClass(f.monster)}">${drawMon(f.monster, f.level, f.cats, f.monster.name)}</div>
      <div class="q-hero-info"><b>${esc(f.who)}<small>Lv.${f.level}</small>${f.premium ? '<i class="star-tag" aria-label="Premium">★</i>' : ''}</b><span class="muted small">${esc(f.monster.name)}，連續 ${f.streak} 天</span><div class="q-bar"><i style="width:${n ? d / n * 100 : 0}%"></i></div><span class="small"><b>今天達成 ${d}／${n}</b></span></div></a>`; }).join('')}
    <a class="card q-set" href="#friend-me"><span class="q-ic">👀</span><span class="q-main"><b>好友看到的我</b><small>確認私人目標有沒有藏好</small></span></a>
    <button class="btn ${M.cloud ? 'game' : 'ghost'} block" id="inv">邀請好友</button>`, { tab: 'friends', still });
  $('#inv').onclick = () => M.cloud ? inviteModal() : toast('邀請連結要等接上帳號後才能用，現在是示範好友');
}
function renderFriend(id) {
  const R = M.rewards(), t = M.today(), me = id === 'me';
  const f = me ? { who: '好友看到的我', monster: M.S.monster, level: R.level, cats: R.cats, streak: M.streaks().cur, week: Array.from({ length: 7 }, (_, i) => { const s = M.dayStat(M.addDays(t, i - 6)); return s.total ? s.done / s.total : 0; }), goals: M.goalsToday().map(g => [g, M.progress(g).times]) } : (M.S.friends || []).find(x => x.id === id);
  if (!f) { location.replace('#friends'); return; }
  shell(f.who, `<div class="q-stage${bgClass(f.monster)}">${drawMon(f.monster, f.level, f.cats, f.monster.name)}</div>
    <section class="card"><div class="q-mhead"><h2>${esc(f.monster.name)}</h2><span class="q-lv" style="font-size:22px">Lv.${f.level}</span></div><p class="muted">連續達成 ${f.streak} 天</p>
      <div class="q-wk" style="margin-top:12px" role="img" aria-label="最近七天達成狀況">${f.week.map((w0, i) => { const [dn, tn] = fday(f), w = i === 6 && tn ? dn / tn : w0; const k = M.addDays(t, i - 6); return `<div><small>${M.WEEK[M.dow(k)]}</small><div class="q-dot ${w >= 1 ? 'full' : ''}" style="--w:${w * 100}%">${w >= 1 ? '✓' : ''}</div></div>`; }).join('')}</div></section>
    <section class="card"><h3>進行中的目標</h3>${f.goals.map(([g, n], i) => `<div class="q-fg"><span class="q-ic">${g.visible ? M.catOf(g.cat).icon : '🔒'}</span><div class="q-main"><b>${g.visible ? esc(g.name) : '私人目標'}</b>${segs(g, n / g.times)}<div class="q-meta"><span>${g.visible ? `${M.freqText(g)}${g.unit ? `，${M.num(g.total)}${esc(g.unit)}` : ''}` : ''}</span><b>${n}／${g.times} 次</b></div></div>${g.visible && !me ? `<button class="btn small ghost" data-i="${i}">沿用</button>` : ''}</div>`).join('') || '<p class="muted">沒有目標</p>'}</section>
    ${me || M.cloud && !M.S.me.owner ? '' : `<section class="card toggles"><label class="toggle"><div><b>送他 Premium <span class="star-tag">★</span></b><small>可以用更多體型、漸層色、尾巴和特效</small></div><input type="checkbox" id="prem" ${f.premium ? 'checked' : ''}><span class="switch"></span></label></section>`}${M.cloud && !me ? '<button class="link-btn danger" id="unf">解除好友</button>' : ''}`, { tab: 'friends', back: '#friends' });
  $('#unf')?.addEventListener('click', () => ask(`和${f.who}解除好友？你們會看不到彼此的狀況。`, '解除', async () => { try { await C.removeFriend(f.id); M.setFriends(M.S.friends.filter(x => x !== f)); location.hash = '#friends'; } catch (x) { toast(C.errText(x)); } }, true));
  $('#prem')?.addEventListener('change', async e => { if (M.cloud) try { await C.setPremium(f.id, e.target.checked); } catch (x) { e.target.checked = !e.target.checked; return toast(C.errText(x)); } f.premium = e.target.checked; M.save(); toast(f.premium ? `送 ${f.who} Premium 了` : `收回 ${f.who} 的 Premium 了`); });
  $('#main').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const { name, cat, freq, days, total, unit, times } = f.goals[b.dataset.i][0]; draft = { name, cat, freq, days, total, unit, times, from: f.who }; location.hash = '#goal-new'; };
}

// ───────── 登入、接受邀請（雲端模式）─────────
let joining = ''; try { joining = sessionStorage.getItem('goal-join') || ''; } catch { /* 沒關係 */ }
const setJoin = c => { joining = c; try { c ? sessionStorage.setItem('goal-join', c) : sessionStorage.removeItem('goal-join'); } catch { /* 沒關係 */ } };
let reg = null;
function renderLogin() {
  reg ??= true; const mon = monsterSVG({ ...DEFAULT_MONSTER, horns: 'devil', eyes: 'big' });
  $app.innerHTML = `<main class="page q-login"><div class="q-stage">${mon}</div><h1>每日目標怪獸</h1><p class="hint">${joining ? '朋友邀請你一起養怪獸！先註冊或登入' : '完成每天的目標，把怪獸養大'}</p>
    <form class="card q-form" novalidate><div class="q-seg"><button type="button" data-r="1" aria-pressed="${reg}">註冊</button><button type="button" data-r="" aria-pressed="${!reg}">登入</button></div>
      ${reg ? '<label class="field"><span>你的名字（好友會看到）</span><input id="l-name" maxlength="12" autocomplete="nickname"></label>' : ''}
      <label class="field"><span>Email</span><input id="l-mail" type="email" autocomplete="email" autocapitalize="none"></label>
      <label class="field"><span>密碼${reg ? '（至少 6 個字）' : ''}</span><input id="l-pass" type="password" autocomplete="${reg ? 'new' : 'current'}-password"></label>
      ${reg ? '<p class="small muted">目前還不能自己用信箱重設密碼，請記好它。</p>' : ''}
      <p class="form-error" role="alert" hidden></p><button class="btn game block" type="submit">${reg ? '開始養怪獸' : '登入'}</button></form></main>`;
  const f = $('form'), er = $('.form-error');
  f.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; const mail = $('#l-mail').value; reg = !!b.dataset.r; renderLogin(); $('#l-mail').value = mail; };
  f.onsubmit = async e => {
    e.preventDefault(); const mail = $('#l-mail').value.trim(), pass = $('#l-pass').value, name = $('#l-name')?.value.trim(), bad = t => { er.textContent = t; er.hidden = false; };
    if (reg && !name) return bad('填一下你的名字'); if (!/^\S+@\S+\.\S+$/.test(mail)) return bad('Email 格式不對'); if (pass.length < 6) return bad('密碼至少 6 個字');
    const b = $('[type=submit]'); b.disabled = true; b.textContent = '等一下…';
    try { reg ? await C.signup(mail, pass, name) : await C.login(mail, pass); reg = false; if (/^#(join|design|$)/.test(location.hash)) history.replaceState(null, '', '#today'); route(); }
    catch (x) { bad(C.errText(x)); b.disabled = false; b.textContent = reg ? '開始養怪獸' : '登入'; }
  };
}
async function joinModal() {
  const code = joining; setJoin(''); let d;
  try { d = await C.getInvite(code); } catch (x) { setJoin(code); return toast(C.errText(x)); }
  if (!d) return toast('這個邀請連結已經失效，請朋友再傳一次'); if (d.me) return toast('這是你自己的邀請連結，傳給朋友用的'); if (d.friend) return toast(`你和${d.name}已經是好友了`);
  const m = modal(`<div class="q-stage">${monsterSVG({ ...DEFAULT_MONSTER, ...d.monster })}</div><h2>${esc(d.name)}想加你好友</h2><p class="small">成為好友後，你們會看到彼此的怪獸和每天的進度。設成私人的目標，內容不會被看到。</p><div class="modal-actions"><button class="btn ghost" data-close>先不要</button><button class="btn game" data-ok>成為好友</button></div>`);
  $('[data-ok]', m.w).onclick = async () => { try { await C.acceptInvite(code); m.close(); toast(`你和${d.name}成為好友了！`); friendsAt = 0; if (location.hash === '#friends') route(); else location.hash = '#friends'; } catch (x) { toast(C.errText(x)); } };
}

function route(still) {
  document.querySelectorAll('.modal-wrap').forEach(x => x.remove());
  let h = location.hash.slice(1) || 'today';
  if (C.enabled) {
    if (h.startsWith('join-')) { setJoin(h.slice(5)); h = 'today'; history.replaceState(null, '', '#today'); }
    if (!C.user) return renderLogin();
    if (!M.S.monster.name) h = 'design'; else if (joining) joinModal(); // 新帳號先設計怪獸
  }
  if (h.startsWith('goal-')) renderGoalForm(h === 'goal-new' ? null : h.slice(5));
  else if (h.startsWith('friend-')) renderFriend(h.slice(7));
  else ({ goals: renderGoals, stats: () => renderStats(), monster: renderMonster, design: renderDesign, friends: () => renderFriends() }[h] || (() => renderToday()))();
  if (still !== true) scrollTo(0, 0);
}
let shown = M.today();
addEventListener('hashchange', () => route());
document.addEventListener('visibilitychange', () => { if (!document.hidden && M.today() !== shown) { shown = M.today(); wk0 = mo0 = pick = null; route(); } }); // 過了半夜再打開，換到新的一天
// 雲端更新了：正在填表單、開著視窗或拖曳時不要重畫
function refresh() {
  const h = location.hash.slice(1) || 'today';
  if (document.querySelector('.modal-wrap, .q-card.drag') || /^(goal-|design|friend)/.test(h)) return;
  if (!M.S.monster.name) return route();
  const y = scrollY; if (h === 'today') renderToday({ still: true }); else if (h === 'stats') renderStats(true); else { route(true); $('#main').classList.add('still'); } scrollTo(0, y);
}
if (C.enabled) {
  C.init({ pulled: refresh, failed: toast }).then(() => { route(); if (C.user) C.sync(); })
    .catch(() => { $app.innerHTML = '<main class="page"><div class="card q-none">載入失敗，請檢查網路再重新整理</div></main>'; });
} else { M.load(); route(); }
