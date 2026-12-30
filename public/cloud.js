// 雲端：登入、把本機的變更送到 Supabase、把資料抓回來。
// 畫面先更新，變更排進佇列依序送出；沒網路就留著，連上再送。
import * as M from './model.js';

const cfg = window.APP_CONFIG || {};
export const enabled = !!(cfg.SUPABASE_URL && cfg.SUPABASE_KEY);
export let user = null;
let sb = null, queue = [], busy = null, ver = 0, onPull = () => {}, onFail = () => {};
const qKey = () => `goal-queue-${user.id}`;
const saveQ = () => { try { localStorage.setItem(qKey(), JSON.stringify(queue)); } catch { /* 存不了就只留在記憶體 */ } };
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });

export async function init({ pulled, failed }) {
  onPull = pulled; onFail = failed;
  await loadScript('vendor/supabase-2.121.0.js');
  sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);
  const { data } = await sb.auth.getSession(); let u = data.session?.user;
  if (!u && !navigator.onLine) { try { u = JSON.parse(localStorage.getItem('goal-last-user')); } catch { /* 沒有就要登入 */ } } // 離線時先用上次的帳號
  if (u) begin(u);
  addEventListener('online', () => user && sync());
  document.addEventListener('visibilitychange', () => { if (!document.hidden && user) sync(); });
  setInterval(() => { if (user && queue.length && !document.hidden) sync(); }, 20000);
}
function begin(u) {
  user = { id: u.id, email: u.email };
  try { localStorage.setItem('goal-last-user', JSON.stringify(user)); queue = JSON.parse(localStorage.getItem(qKey())) || []; } catch { queue = []; }
  M.useCloud(user.id, op => { queue.push(op); ver++; saveQ(); flush(); });
}

// ───────── 登入 ─────────
const AUTH_ERR = { invalid_credentials: 'Email 或密碼不對', user_already_exists: '這個 Email 已經註冊過了，請直接登入', email_exists: '這個 Email 已經註冊過了，請直接登入', weak_password: '密碼太簡單，請換一個', email_address_invalid: '這個 Email 不能用，請檢查一下', validation_failed: 'Email 格式不對', email_not_confirmed: '這個 Email 還沒驗證，請跟主人說一聲', over_request_rate_limit: '試太多次了，等幾分鐘再試', over_email_send_rate_limit: '註冊需要的驗證信寄不出去，請跟主人說一聲', signup_disabled: '目前沒有開放註冊' };
const offline = e => !e?.code && (/fetch|network|load failed/i.test(e?.message || '') || e?.name === 'AuthRetryableFetchError');
export const errText = e => offline(e) ? '連不上網路，請再試一次' : AUTH_ERR[e?.code] || (/[\u4e00-\u9fff]/.test(e?.message || '') ? e.message : `出了點問題，請再試一次（${e?.code || e?.message || '不明原因'}）`);
export async function login(email, password) { const { data, error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error; await enter(data.user, ''); }
export async function signup(email, password, name) {
  const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name } } }); if (error) throw error;
  if (!data.session) throw { code: 'email_not_confirmed', message: '' };
  await enter(data.user, name);
}
async function enter(u, name) { await must(sb.rpc('init_profile', { p_name: name || u.user_metadata?.name || '' })); begin(u); await pull(); }
export async function logout() {
  await flush(); if (queue.length) throw new Error('還有紀錄沒上傳，連上網路再登出，才不會弄丟');
  await sb.auth.signOut({ scope: 'local' }); try { localStorage.removeItem('goal-last-user'); localStorage.removeItem(qKey()); } catch { /* 沒關係 */ }
  M.leaveCloud(); user = null; queue = [];
}

// ───────── 同步 ─────────
const must = async q => { const { data, error } = await q; if (error) throw error; return data; };
const goalRow = g => ({ id: g.id, name: g.name, cat: g.cat, freq: g.freq, days: g.days || [], total: g.total, unit: g.unit || '', times: g.times, visible: g.visible, since: g.since, until: g.until || null });
const logRow = l => ({ id: l.id, goal_id: l.gid, date: l.date, ts: new Date(l.ts).toISOString(), amt: l.amt, f: l.f });
const SEND = {
  goal: g => sb.from('goals').upsert(goalRow(g)),
  delGoal: id => sb.from('goals').delete().eq('id', id),
  logs: L => sb.from('logs').upsert(L.map(logRow)),
  delLog: id => sb.from('logs').delete().eq('id', id),
  monster: m => { const { name, traits, ...o } = m; return sb.rpc('save_monster', { p_monster: { name, ...o } }); },
  buy: item => sb.rpc('buy_item', { p_item: item }),
};
export function flush() {
  busy ||= (async () => {
    while (queue.length) {
      const [kind, arg] = queue[0], { error, status } = await SEND[kind](arg);
      if (error) {
        if (!status || status >= 500 || status === 401 || status === 429 || offline(error)) break; // 暫時的問題，之後再送
        onFail(errText(error)); queue.shift(); saveQ(); ver++; queue.length || setTimeout(pull, 0); continue; // 伺服器不接受：放棄這筆，改用雲端的資料
      }
      queue.shift(); saveQ();
    }
  })().catch(() => {}).finally(() => { busy = null; });
  return busy;
}
export async function sync() { await flush(); if (!queue.length) await pull().catch(() => {}); }
const all = async (table, cols, order) => { // 一次最多拿 1000 筆，要分頁
  const out = []; for (;;) { let q = sb.from(table).select(cols).range(out.length, out.length + 999); for (const o of order) q = q.order(o); const d = await must(q); out.push(...d); if (d.length < 1000) return out; }
};
export async function pull() {
  const v = ver, uid = user.id;
  let me = await must(sb.from('profiles').select('*').eq('id', uid).maybeSingle());
  if (!me) me = await must(sb.rpc('init_profile', { p_name: '' }));
  const [goals, logs, buys] = await Promise.all([all('goals', '*', ['created_at', 'id']), all('logs', 'id,goal_id,date,ts,amt,f', ['ts', 'id']), all('purchases', 'item,price', ['item'])]);
  if (v !== ver || user?.id !== uid) return; // 抓的途中又有新變更，這份不要用，下次再抓
  M.setCloudData({
    goals: goals.map(({ user_id, created_at, ...g }) => ({ ...g, until: g.until || undefined })),
    logs: logs.map(l => ({ id: l.id, gid: l.goal_id, date: l.date, ts: Date.parse(l.ts), amt: l.amt, f: l.f })),
    owned: buys.map(b => b.item), spent: buys.reduce((a, b) => a + b.price, 0),
    me: { name: me.name, owner: me.is_owner, invite: me.invite_code }, premium: me.premium, monster: me.monster,
  });
  onPull();
}

// ───────── 好友 ─────────
export async function friends() {
  const L = await must(sb.rpc('get_friends', { p_today: M.today() }));
  M.setFriends(L.map(f => ({ ...f, goals: f.goals.map(({ done, ...g }) => [g, done]) })));
}
export const getInvite = code => must(sb.rpc('get_invite', { p_code: code }));
export const acceptInvite = code => must(sb.rpc('accept_invite', { p_code: code }));
export const removeFriend = id => must(sb.rpc('remove_friend', { p_friend: id }));
export const setPremium = (id, on) => must(sb.rpc('set_premium', { p_friend: id, p_on: on }));
export async function resetInvite() { M.S.me.invite = await must(sb.rpc('reset_invite')); M.save(); }
export async function rename(name) { await must(sb.rpc('rename_me', { p_name: name })); M.S.me.name = name; M.save(); }
