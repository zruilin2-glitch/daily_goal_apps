// 資料與規則：目標、紀錄、經驗值、金幣。MVP 先存在瀏覽器，之後換成後端時只改這個檔案。
import { DEFAULT_MONSTER, shopItem, shopPrice } from './monster.js';

export const CATS = {
  water: { icon: '💧', label: '喝水', feat: 'water', change: '身上冒出水珠' },
  sport: { icon: '🏃', label: '運動', feat: 'sport', change: '長出肌肉手臂' },
  read: { icon: '📚', label: '閱讀學習', feat: 'cafe', change: '眼睛閃亮有精神' },
  sleep: { icon: '😴', label: '睡眠', feat: 'sleep', change: '頭上飄出 Zzz' },
  eat: { icon: '🥗', label: '飲食', feat: 'veg', change: '頭上長出葉子' },
  mind: { icon: '🧘', label: '心靈', feat: 'snack', change: '臉頰粉嫩圓潤' },
  life: { icon: '🧹', label: '生活', feat: 'taiwanese', change: '額頭綁上毛巾' },
};
export const catOf = k => CATS[k] || CATS.life;
export const FEAT_AT = [5, 20];
export const WEEK = ['一', '二', '三', '四', '五', '六', '日'];

// ── 日期（一律用當地日期，一週從星期一開始）──
export const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
export const today = () => key(new Date());
export const dow = k => (parse(k).getDay() + 6) % 7;
export const weekStart = k => addDays(k, -dow(k));

// ── 目標 ──
// freq：daily 每天｜weekly 一週累積幾次｜days 指定星期幾｜once 臨時任務（只有 since 那一天）
export const isWeekly = g => g.freq === 'weekly';
export const isOnce = g => g.freq === 'once';
export const scheduled = (g, k) => isOnce(g) ? g.since === k : g.since <= k && (!g.until || k < g.until) && (g.freq !== 'days' || g.days.includes(dow(k)));
export const periodOf = (g, k) => isWeekly(g) ? weekStart(k) : k;
export const stepOf = g => g.total / g.times;
export const num = v => (Math.round(v * 10) / 10).toLocaleString('zh-TW');
export const freqText = g => isOnce(g) ? '今天的臨時任務' : g.freq === 'daily' ? '每天' : g.freq === 'weekly' ? '每週累積' : `每週${g.days.length === 7 ? '每天' : g.days.map(d => WEEK[d]).join('、')}`;
export const planText = g => g.unit ? `${num(g.total)}${g.unit}，分 ${g.times} 次` : `${g.times} 次`;

let KEY = 'goal-monster-mvp-1', send = () => {}; // send：雲端模式時，把每個變更交給 cloud.js
export let S = null;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 不能存也照常使用 */ } }
export function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
  if (!S?.goals) { S = seed(); save(); }
}
// ── 雲端模式（cloud.js 會呼叫）──
export let cloud = false;
export function useCloud(id, fn) {
  cloud = true; KEY = `goal-cloud-${id}`; send = (...op) => fn(op);
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; } // 先用上次的資料，再等雲端更新
  S ||= { goals: [], logs: [], owned: [], spent: 0, me: { name: '' }, monster: { ...DEFAULT_MONSTER }, premium: false, friends: null };
}
export function setCloudData(d) { S = { ...S, ...d, monster: { ...DEFAULT_MONSTER, ...d.monster } }; save(); }
export function setFriends(L) { S.friends = L; save(); }
export function leaveCloud() { try { localStorage.removeItem(KEY); } catch { /* 沒關係 */ } S = null; cloud = false; send = () => {}; }
export function reset(empty = false) {
  S = seed();
  if (empty) Object.assign(S, { goals: [], logs: [], owned: [], spent: 0, monster: { ...DEFAULT_MONSTER, name: '小怪獸' } });
  save();
}
export const uid = () => crypto.randomUUID();
export const goalOf = id => S.goals.find(g => g.id === id);

// 一筆紀錄：amt 是實際的量，f 是當下佔目標的比例（之後改目標不會影響過去）
export const logsOf = (g, k) => { const p = periodOf(g, k); return S.logs.filter(l => l.gid === g.id && periodOf(g, l.date) === p); };
export function progress(g, k = today()) {
  const L = logsOf(g, k), amt = L.reduce((a, l) => a + l.amt, 0), f = L.reduce((a, l) => a + l.f, 0);
  return { amt, f: Math.min(1, f), times: Math.floor(f * g.times + 1e-6), over: Math.max(0, Math.round((amt - g.total) * 100) / 100), done: f >= 1 - 1e-6, count: L.length };
}
export function addLog(g, amt, k = today()) { const l = { id: uid(), gid: g.id, date: k, ts: Date.now(), amt, f: amt / g.total }; S.logs.push(l); save(); send('logs', [l]); }
export function undoLog(g, k = today()) {
  const L = logsOf(g, k); if (!L.length) return null;
  const last = L[L.length - 1]; removeLog(last.id); return last;
}
export function removeLog(id) { S.logs = S.logs.filter(l => l.id !== id); save(); send('delLog', id); }
export function saveGoal(g) {
  const i = S.goals.findIndex(x => x.id === g.id);
  const redo = [];
  if (i < 0) S.goals.push(g);
  else { // 改了量，這一期的比例跟著重算；以前的不動
    const p = periodOf(g, today());
    S.goals[i] = g;
    for (const l of S.logs) if (l.gid === g.id && periodOf(g, l.date) === p) { l.f = l.amt / g.total; redo.push(l); }
  }
  save(); send('goal', { ...g }); if (redo.length) send('logs', redo.map(l => ({ ...l })));
}
// 刪除：以後不再出現，過去的紀錄和經驗值留著
export function dropGoal(id) { const g = goalOf(id); g.until = today(); save(); send('goal', { ...g }); }
export const activeGoals = () => S.goals.filter(g => !g.until && !isOnce(g)); // 固定的目標
export const goalsToday = () => S.goals.filter(g => !g.until && scheduled(g, today()));
// 臨時任務：當天額外加的。做完有獎勵、算連續；沒做完不影響當天的達成狀況
export function addOnceTask({ name, cat, times, visible }) { const g = { id: uid(), name, cat, freq: 'once', days: [], total: times, unit: '', times, visible, since: today() }; S.goals.push(g); save(); send('goal', { ...g }); return g; }
export function removeOnceTask(id) { S.goals = S.goals.filter(g => g.id !== id); S.logs = S.logs.filter(l => l.gid !== id); save(); send('delGoal', id); }
export function saveMonster(m) { S.monster = m; save(); send('monster', { ...m }); }
export const extraDone = k => S.goals.filter(g => isOnce(g) && g.since === k && progress(g, k).done).length;

// ── 獎勵：全部由紀錄算出來，撤銷就自動扣回 ──
export const RULE = { daily: { xp: 10, coin: 1 }, weekly: { xp: 30, coin: 3 }, capXp: 60, capCoin: 6, levelCoin: 5 };
export function completions() {
  const sum = {}, out = [], byId = Object.fromEntries(S.goals.map(g => [g.id, g]));
  for (const l of [...S.logs].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.ts - b.ts)) {
    const g = byId[l.gid]; if (!g) continue;
    const id = `${g.id}|${periodOf(g, l.date)}`, was = sum[id] || 0; sum[id] = was + l.f;
    if (was < 1 - 1e-6 && sum[id] >= 1 - 1e-6) out.push({ g, date: l.date });
  }
  return out;
}
export const levelNeed = l => 20 + 10 * (l - 1);
export function levelFrom(xp) { let l = 1; while (xp >= levelNeed(l)) { xp -= levelNeed(l); l++; } return { level: l, into: xp, need: levelNeed(l) }; }
export function rewards() {
  const day = {}, cats = {}; let xp = 0, earned = 0;
  const list = completions();
  for (const { g, date } of list) {
    const r = isWeekly(g) ? RULE.weekly : RULE.daily, d = day[date] ||= { xp: 0, coin: 0 };
    const x = Math.min(r.xp, RULE.capXp - d.xp), c = Math.min(r.coin, RULE.capCoin - d.coin);
    d.xp += x; d.coin += c; xp += x; earned += c;
    cats[g.cat] = (cats[g.cat] || 0) + 1;
  }
  const lv = levelFrom(xp); // 每升一級送金幣；降級就跟著扣回
  return { xp, coins: earned + RULE.levelCoin * (lv.level - 1) - S.spent, cats, total: list.length, today: day[today()] || { xp: 0, coin: 0 }, ...lv };
}
export function featsFrom(cats) { const f = {}; for (const [k, n] of Object.entries(cats)) f[catOf(k).feat] = FEAT_AT.filter(x => n >= x).length; return f; }
export const sizeAt = l => { const k = 1.06 ** (l - 1); return { cm: 20 * k, kg: 30 * k }; };
export const TITLES = [[1, '踏出第一步'], [30, '持之以恆'], [100, '習慣大師'], [365, '傳說怪獸王']];
export const titleOf = n => [...TITLES].reverse().find(([x]) => n >= x)?.[1];
export function buy(part, v) { S.spent += shopPrice(part, v); S.owned.push(shopItem(part, v)); save(); send('buy', shopItem(part, v)); }

// ── 統計 ──
// 某一天的「每日」目標完成幾個（每週累積和臨時任務不算進單日）
export function dayStat(k) {
  const L = S.goals.filter(g => !isWeekly(g) && !isOnce(g) && scheduled(g, k));
  return { total: L.length, done: L.filter(g => progress(g, k).done).length };
}
export function streaks() {
  const set = new Set(completions().map(c => c.date)); let cur = 0, best = 0, run = 0, prev = null;
  for (const d of [...set].sort()) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  let k = today(); if (!set.has(k)) k = addDays(k, -1);
  while (set.has(k)) { cur++; k = addDays(k, -1); }
  return { cur, best };
}
export function goalRate(g, days = 30) {
  let n = 0, d = 0; const end = today(), seen = new Set();
  for (let i = 0; i < days; i++) {
    const k = addDays(end, -i); if (!scheduled(g, k)) continue;
    const p = periodOf(g, k); if (seen.has(p)) continue; seen.add(p);
    const ok = progress(g, k).done; if (!ok && p === periodOf(g, end)) continue; // 還沒過完的這一期先不算
    n++; if (ok) d++;
  }
  return { n, d, pct: n ? Math.round(d / n * 100) : 0 };
}

// ── 示範資料 ──
const G = (id, name, cat, freq, total, unit, times, extra = {}) => ({ id, name, cat, freq, days: [], total, unit, times, visible: true, ...extra });
function seed() {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const t = today(), since = addDays(t, -34);
  const goals = [
    G('water', '喝水', 'water', 'daily', 2000, 'cc', 2, { since }),
    G('read', '睡前看書', 'read', 'daily', 20, '分鐘', 1, { since }),
    G('veg', '吃蔬菜', 'eat', 'daily', 3, '', 3, { since: addDays(t, -20) }),
    G('diary', '寫日記', 'mind', 'daily', 1, '', 1, { since: addDays(t, -12), visible: false }),
    G('run', '運動', 'sport', 'weekly', 3, '', 3, { since: weekStart(since) }),
    G('clean', '打掃房間', 'life', 'days', 1, '', 1, { since, days: [2, 5] }),
  ];
  const logs = [];
  const put = (g, date, amt, n) => logs.push({ id: uid(), gid: g.id, date, ts: parse(date).getTime() + 3.2e7 + n * 3.6e6, amt, f: amt / g.total });
  for (let k = since; k < t; k = addDays(k, 1)) for (const g of goals) {
    if (!scheduled(g, k)) continue;
    if (g.freq === 'weekly') { if ([0, 2, 5].includes(dow(k)) && rnd() < .85) put(g, k, 1, 0); continue; }
    const n = rnd() < .76 ? g.times : Math.floor(rnd() * g.times);
    for (let i = 0; i < n; i++) put(g, k, stepOf(g), i);
  }
  for (const [i, name, cat, ago] of [[1, '幫媽媽搬家', 'life', 9], [2, '爬山', 'sport', 4], [3, '報名英文檢定', 'read', 1]]) {
    const g = G('once' + i, name, cat, 'once', 1, '', 1, { since: addDays(t, -ago) }); goals.push(g); put(g, g.since, 1, 2);
  }
  put(goals[0], t, 1000, 0); put(goals[2], t, 1, 0); put(goals[1], t, 20, 1);
  return {
    goals, logs, premium: true, spent: 45, owned: ['hat:chef', 'bg:sakura'], hinted: false,
    monster: { ...DEFAULT_MONSTER, name: '嚕嚕', shape: 'ball', color: 'strawberry', eyes: 'big', mouth: 'fang', horns: 'devil', ears: 'none', pattern: 'spots', bg: 'sakura' },
    friends: [
      { id: 'an', who: '小安', premium: true, level: 17, streak: 12, week: [1, 1, .7, 1, 1, .5, 1], cats: { water: 22, read: 8, sleep: 6 }, monster: { ...DEFAULT_MONSTER, name: '波波', shape: 'drop', color: 'sky', eyes: 'two', mouth: 'smile', ears: 'cat', neck: 'scarf' },
        goals: [[G('a1', '喝水', 'water', 'daily', 1800, 'cc', 6), 6], [G('a2', '背 20 個單字', 'read', 'daily', 20, '個', 2), 2], [G('a3', '11 點半前睡', 'sleep', 'daily', 1, '', 1), 0], [G('a4', '瑜珈', 'sport', 'weekly', 2, '', 2), 1]] },
      { id: 'zhe', who: '阿哲', level: 23, streak: 31, week: [1, 1, 1, 1, 1, 1, .5], cats: { sport: 34, eat: 12 }, monster: { ...DEFAULT_MONSTER, name: '鐵牛', shape: 'square', color: 'orange', eyes: 'angry', mouth: 'teeth', horns: 'bull', hat: 'cap', bg: 'beach' },
        goals: [[G('z1', '走路', 'sport', 'daily', 8000, '步', 4), 3], [G('z2', '重訓', 'sport', 'days', 1, '', 1, { days: [0, 2, 4] }), 1], [G('z3', '', 'life', 'daily', 2, '', 2, { visible: false }), 1]] },
      { id: 'mimi', who: 'Mimi', level: 9, streak: 3, week: [.5, 0, 1, .5, 1, 1, .3], cats: { mind: 9, life: 5 }, monster: { ...DEFAULT_MONSTER, name: '麻糬', shape: 'mochi', color: 'taro', eyes: 'sleepy', mouth: 'cat', ears: 'bunny', neck: 'bowtie' },
        goals: [[G('m1', '冥想', 'mind', 'daily', 10, '分鐘', 1), 1], [G('m2', '不喝手搖', 'eat', 'daily', 1, '', 1), 0], [G('m3', '', 'life', 'daily', 1, '', 1, { visible: false }), 0]] },
    ],
  };
}
