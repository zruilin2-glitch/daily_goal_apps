// 怪獸：外觀由設計點決定（身體、顏色、眼睛、嘴巴、角、耳朵、花紋），再加上服飾（帽子、眼鏡、耳機、脖子）
//   主人（Eric）專屬的 Premium：更多體型、漸層顏色、尾巴、特效
//   吃越多道菜長越大；之後的「成長變化」放在 monster.traits
export const MONSTER_PARTS = {
  shape: { label: '身體', options: {
    ball: '圓球', drop: '水滴', square: '方塊', long: '長條', ghost: '幽靈', egg: '蛋蛋',
    chubby: '超胖球', bun: '包子', pudding: '布丁', mochi: '麻糬', jelly: '果凍',
  } },
  color: {
    label: '顏色',
    options: {
      strawberry: '草莓', peach: '蜜桃', tomato: '番茄', orange: '橘子', lemon: '檸檬', mint: '薄荷',
      sky: '天空', night: '夜空', grape: '葡萄', taro: '芋頭', cocoa: '可可', marshmallow: '棉花糖',
      gold: '金色', rainbow: '彩虹', sunset: '夕陽', ocean: '海洋', galaxy: '銀河',
    },
  },
  eyes: { label: '眼睛', options: { two: '雙眼', big: '大眼睛', one: '單眼', three: '三眼', sleepy: '瞇瞇眼', wink: '眨眼', angry: '生氣' } },
  mouth: { label: '嘴巴', options: { fang: '小虎牙', smile: '微笑', big: '大嘴', tongue: '吐舌頭', teeth: '鯊魚牙', cat: '貓嘴', o: '喔' } },
  horns: { label: '角', options: { none: '沒有', devil: '小惡魔', unicorn: '獨角', bull: '牛角', antlers: '鹿角', antenna: '觸角' } },
  ears: { label: '耳朵', options: { none: '沒有', cat: '貓耳', bunny: '兔耳', bear: '熊耳', wings: '小翅膀' } },
  pattern: { label: '花紋', options: { none: '沒有', spots: '斑點', stripes: '條紋', heart: '愛心肚', stars: '星星' } },
  tail: { label: '尾巴', premium: true, options: { none: '沒有', devil: '惡魔尾', cat: '貓尾', dino: '恐龍尾', fluffy: '狐狸尾' } },
  effect: { label: '特效', premium: true, options: { none: '沒有', sparkle: '閃閃', halo: '天使光環', aura: '光暈', hearts: '愛心泡泡' } },
};
// 服飾：所有人都能穿，一開始就全部開放
export const OUTFIT_PARTS = {
  hat: { label: '帽子', options: { none: '沒有', beanie: '毛帽', cap: '棒球帽', crown: '皇冠', party: '派對帽', bow: '蝴蝶結', chef: '廚師帽', pirate: '海盜帽', cake: '蛋糕帽', ramen: '拉麵碗帽' } },
  glasses: { label: '眼鏡', options: { none: '沒有', shades: '墨鏡', heart: '愛心墨鏡', round: '圓框眼鏡', star: '星星眼鏡' } },
  headphones: { label: '耳機', options: { none: '沒有', muffs: '耳罩耳機', kitty: '貓耳耳機', buds: '無線耳機' } },
  neck: { label: '脖子', options: { none: '沒有', scarf: '圍巾', bowtie: '領結', bell: '鈴鐺', pearls: '珍珠項鍊', bib: '圍兜兜', medal: '金牌' } },
  bg: { label: '背景', options: { none: '沒有', beach: '海邊', sakura: '櫻花', nightmarket: '夜市', ramenshop: '拉麵店', space: '太空' } },
};
// 硬幣商店：限定服飾和背景，用硬幣買了才能穿（價格要和 supabase/schema.sql 的 shop_price 一樣）
export const SHOP = {
  hat: { chef: 20, pirate: 25, cake: 30, ramen: 30 },
  glasses: { star: 15 },
  neck: { bib: 10, medal: 20 },
  bg: { beach: 20, sakura: 25, nightmarket: 30, ramenshop: 30, space: 40 },
};
export const shopPrice = (part, v) => SHOP[part]?.[v] || 0;
export const shopItem = (part, v) => `${part}:${v}`;
// 背景畫在怪獸後面的容器上（CSS class）
export const bgClass = m => m?.bg && m.bg !== 'none' ? ` mbg mbg-${m.bg}` : '';
// 只有主人（Premium）能選的選項
export const PREMIUM = {
  shape: ['chubby', 'bun', 'pudding', 'mochi', 'jelly'],
  color: ['gold', 'rainbow', 'sunset', 'ocean', 'galaxy'],
  tail: ['devil', 'cat', 'dino', 'fluffy'],
  effect: ['sparkle', 'halo', 'aura', 'hearts'],
};
export const isPremiumOption = (part, v) => !!PREMIUM[part]?.includes(v);
export const PART_KEYS = Object.keys(MONSTER_PARTS);
export const OUTFIT_KEYS = Object.keys(OUTFIT_PARTS);
// 可選的部位與選項（朋友看不到 Premium 的）
export function partOptions(part, premium) {
  const P = MONSTER_PARTS[part] || OUTFIT_PARTS[part];
  return Object.entries(P.options).filter(([v]) => premium || !isPremiumOption(part, v));
}
export const partKeys = premium => PART_KEYS.filter(k => premium || !MONSTER_PARTS[k].premium);

export const MONSTER_COLORS = {
  strawberry: '#ff8fab', peach: '#ffc2a1', tomato: '#ff6b6b', orange: '#ffa94d', lemon: '#ffd93d', mint: '#63d9c4',
  sky: '#6cb8ff', night: '#6a6fd6', grape: '#a98bff', taro: '#d4b2f0', cocoa: '#c89b74', marshmallow: '#f4f0fb',
  gold: '#ffc83d', rainbow: '#ff8fab', sunset: '#ffa94d', ocean: '#63d9c4', galaxy: '#6a6fd6',
};
// Premium 漸層色（上 → 下）
const GRADIENTS = {
  gold: ['#fff1a8', '#ffc83d', '#e89a12'],
  rainbow: ['#ff8fab', '#ffd93d', '#63d9c4', '#6cb8ff', '#a98bff'],
  sunset: ['#ffd93d', '#ff8f6b', '#c86bd6'],
  ocean: ['#b8f3e6', '#63d9c4', '#3f7fe0'],
  galaxy: ['#a98bff', '#4b4fb8', '#1d1f5e'],
};
// 選色按鈕用的 CSS 背景
export const colorCss = k => GRADIENTS[k] ? `linear-gradient(180deg, ${GRADIENTS[k].join(', ')})` : (MONSTER_COLORS[k] || MONSTER_COLORS.strawberry);

export const DEFAULT_MONSTER = {
  name: '', shape: 'ball', color: 'strawberry', eyes: 'two', mouth: 'fang', horns: 'none', ears: 'none', pattern: 'none',
  tail: 'none', effect: 'none', hat: 'none', glasses: 'none', headphones: 'none', neck: 'none', bg: 'none', traits: {},
};
// 存到資料庫 extra 欄位的設計點（後來加的都放這裡，不用再改資料表）
export const EXTRA_KEYS = ['tail', 'effect', ...OUTFIT_KEYS];

// 餐廳類型 → 餵給怪獸的菜
export const CUISINES = {
  noodles: { label: '麵食', dish: '🍜', dishName: '一碗麵' },
  hotpot: { label: '火鍋', dish: '🍲', dishName: '一鍋火鍋' },
  dessert: { label: '甜點', dish: '🍰', dishName: '一塊蛋糕' },
  cafe: { label: '咖啡', dish: '☕', dishName: '一杯咖啡' },
  bbq: { label: '燒肉', dish: '🥩', dishName: '一盤燒肉' },
  taiwanese: { label: '台菜熱炒', dish: '🥘', dishName: '一盤熱炒' },
  snack: { label: '小吃', dish: '🥟', dishName: '一籠小籠包' },
  seafood: { label: '海鮮', dish: '🦐', dishName: '一盤蝦' },
  brunch: { label: '早午餐', dish: '🥞', dishName: '一份鬆餅' },
  other: { label: '其他', dish: '🍽️', dishName: '一道菜' },
};
export const cuisineOf = key => CUISINES[key] || CUISINES.other;

// 成長：一開始 20 公分、30 公斤，每吃一餐身高體重都 ×1.1（用現在的大小算），沒有上限；刪紀錄就縮回去
export const START_CM = 20, START_KG = 30;
export function sizeOf(n) {
  const k = 1.1 ** Math.max(0, n);
  return { cm: START_CM * k, kg: START_KG * k, pct: (k - 1) * 100 };
}
export const fmtSize = v => v >= 1000 ? Math.round(v).toLocaleString('zh-TW') : v >= 100 ? String(Math.round(v)) : (Math.round(v * 10) / 10).toFixed(1);
// 畫面上的大小：越吃越大但越長越慢，才不會超出畫面（真正的數字看 sizeOf）
export const growthScale = n => 0.7 + 0.6 * (1 - 1 / 1.1 ** Math.max(0, n));
export const levelOf = n => 1 + Math.max(0, n);

// ── 菜系圖鑑：同一菜系吃 3 次長出變化，吃 10 次變化升級 ──
export const FEAT_STEPS = [3, 10];
export const FEATS = {
  noodles: '嘴邊垂一根麵條', hotpot: '頭上冒熱氣、臉紅紅', dessert: '身上出現糖霜', cafe: '眼睛閃亮有精神', bbq: '肚子更圓、有烤痕',
  taiwanese: '額頭綁毛巾', snack: '臉頰鼓成包子', seafood: '長出小魚鰭', brunch: '頭上一塊奶油', other: '',
};
export function cuisineCounts(dishes = []) {
  const c = {}; for (const d of dishes) c[d || 'other'] = (c[d || 'other'] || 0) + 1; return c;
}
// 每個菜系現在是第幾階（0 = 還沒有變化）
export function featsOf(dishes = []) {
  const c = cuisineCounts(dishes), f = {};
  for (const [k, n] of Object.entries(c)) if (FEATS[k]) f[k] = FEAT_STEPS.filter(x => n >= x).length;
  return f;
}
// 稱號：吃幾餐、吃過幾種菜系
export const COUNT_TITLES = [[1, '新手吃貨'], [10, '常客'], [30, '大胃王'], [100, '傳說饕客']];
export const KIND_TITLES = [[3, '好奇寶寶'], [6, '美食探險家'], [9, '美食圖鑑大師']];
export function titlesOf(dishes = []) {
  const kinds = Object.keys(cuisineCounts(dishes)).filter(k => k !== 'other').length;
  const top = (list, n) => [...list].reverse().find(([x]) => n >= x)?.[1] || null;
  return { count: top(COUNT_TITLES, dishes.length), kind: top(KIND_TITLES, kinds), kinds };
}
// 下一個稱號還差多少
export function nextTitles(dishes = []) {
  const kinds = Object.keys(cuisineCounts(dishes)).filter(k => k !== 'other').length;
  const nc = COUNT_TITLES.find(([x]) => dishes.length < x), nk = KIND_TITLES.find(([x]) => kinds < x);
  return { count: nc && { title: nc[1], left: nc[0] - dishes.length }, kind: nk && { title: nk[1], left: nk[0] - kinds } };
}

const INK = '#121018'; // 墨黑外框（貼紙風）
const PINK = '#ff7b9c';
// 身體：外形路徑、臉的高度、腳、肚子、頭頂兩側（角與耳朵）、頭頂中央、身體側邊（翅膀、尾巴）、
//       head = 臉旁邊的身體邊緣（沒有耳朵時，耳機戴在這裡）、neck = 圍巾的高度
const BODY = {
  ball: { d: 'M100 52c38 0 66 28 66 66s-28 64-66 64-66-26-66-64 28-66 66-66z', face: 112, feet: [72, 128], belly: [100, 140, 34, 26], L: [66, 66], C: [100, 52], side: [38, 128], head: [36, 108] },
  drop: { d: 'M100 30c22 30 64 58 64 98 0 32-28 54-64 54s-64-22-64-54c0-40 42-68 64-98z', face: 124, feet: [74, 126], belly: [100, 150, 34, 22], L: [74, 70], C: [100, 32], side: [40, 136], head: [42, 114], neck: 158 },
  square: { d: 'M62 56h76c16 0 26 10 26 26v74c0 16-10 26-26 26H62c-16 0-26-10-26-26V82c0-16 10-26 26-26z', face: 112, feet: [68, 132], belly: [100, 146, 40, 22], L: [64, 58], C: [100, 56], side: [38, 130], head: [36, 104] },
  long: { d: 'M100 24c26 0 44 18 44 44v86c0 18-18 28-44 28s-44-10-44-28V68c0-26 18-44 44-44z', face: 84, feet: [80, 120], belly: [100, 138, 26, 30], L: [76, 34], C: [100, 24], side: [58, 120], head: [56, 78] },
  egg: { d: 'M100 40c36 0 62 58 62 96 0 30-28 46-62 46s-62-16-62-46c0-38 26-96 62-96z', face: 118, feet: [72, 128], belly: [100, 152, 34, 22], L: [74, 62], C: [100, 40], side: [40, 140], head: [42, 112] },
  ghost: { d: 'M36 118c0-42 28-74 64-74s64 32 64 74v62l-16-10-16 10-16-10-16 10-16-10-16 10-16-10-16 10z', face: 108, feet: [], belly: [100, 140, 34, 22], L: [66, 60], C: [100, 44], side: [38, 128], head: [36, 104] },
  // ── Premium 體型 ──
  // 超胖球：往兩側鼓出去，一看就很胖
  chubby: { d: 'M100 64c58 0 94 28 94 64s-36 54-94 54-94-18-94-54 36-64 94-64z', face: 116, feet: [56, 144], belly: [100, 150, 60, 26], L: [56, 74], C: [100, 64], side: [12, 136], head: [10, 112], neck: 158 },
  bun: { d: 'M100 58c50 0 78 42 78 86 0 26-32 38-78 38s-78-12-78-38c0-44 28-86 78-86z', face: 130, feet: [70, 130], belly: [100, 162, 40, 12], L: [62, 76], C: [100, 58], side: [24, 150], head: [26, 128], neck: 160,
    deco: '<path d="M100 58l-6 22M100 58l6 22M100 58l-18 18M100 58l18 18M100 58l-30 12M100 58l30 12" stroke="#121018" stroke-width="3" stroke-linecap="round" opacity=".28"/>' },
  jelly: { d: 'M100 48c40 0 62 30 62 70v46c0 8-6 12-12 6-6-6-12-6-14 4-2 8-10 10-14 2-4-8-12-8-16 0-4 8-12 8-16 0-4-8-12-8-16 0-4 8-12 6-14-2-2-10-8-10-14-4-6 6-12 2-12-6v-46c0-40 22-70 62-70z', face: 112, feet: [], belly: [100, 140, 34, 20], L: [66, 60], C: [100, 48], side: [38, 130], head: [38, 106],
    deco: '<path d="M62 84c4-14 14-22 26-24" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7"/><circle cx="58" cy="100" r="4" fill="#fff" opacity=".7"/>' },
  pudding: { d: 'M70 62h60c10 0 16 6 18 16l18 88c2 10-4 16-14 16H48c-10 0-16-6-14-16l18-88c2-10 8-16 18-16z', face: 124, feet: [72, 128], belly: [100, 156, 36, 18], L: [70, 68], C: [100, 62], side: [40, 152], head: [44, 120], neck: 160,
    deco: '<path d="M40 50h120v40c-6 0-8 10-14 10s-8-12-14-12-6 16-14 16-8-14-14-14-6 10-14 10-8-14-16-14-6 12-14 12-6-10-12-10-6 8-10 8z" fill="#8a4b1c" opacity=".9"/>' },
  mochi: { d: 'M100 92c50 0 72 32 72 60 0 20-20 30-72 30s-72-10-72-30c0-28 22-60 72-60z', face: 138, feet: [66, 134], belly: [100, 168, 40, 10], L: [62, 104], C: [100, 92], side: [30, 158], head: [32, 142], neck: 162 },
};

// 舊版的體型（葫蘆、雲朵、飯糰、星星）已經拿掉，舊資料改畫成最像的新體型
const LEGACY_SHAPE = { pear: 'ball', cloud: 'chubby', onigiri: 'bun', star: 'ball' };
export const shapeKey = k => BODY[k] ? k : (LEGACY_SHAPE[k] || 'ball');

// 每隻眼睛的位置與大小（墨鏡要一隻眼睛配一片）
function eyeSpots(type, y) {
  switch (type) {
    case 'one': return [[100, y, 19]];
    case 'three': return [[78, y + 2, 9], [122, y + 2, 9], [100, y - 14, 11]];
    case 'big': return [[80, y, 15], [120, y, 15]];
    case 'sleepy': return [[81, y + 2, 10], [119, y + 2, 10]];
    default: return [[82, y, 10], [118, y, 10]];
  }
}

function eyes(type, y) {
  const pupil = (x, r, yy = y) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="${INK}"/><circle cx="${x + r * .35}" cy="${yy - r * .4}" r="${r * .38}" fill="#fff"/>`;
  const ball = (x, r, p, yy = y) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3.5"/>${pupil(x, p, yy)}`;
  switch (type) {
    case 'one': return ball(100, 19, 9);
    case 'three': return ball(78, 9, 4.5, y + 2) + ball(122, 9, 4.5, y + 2) + ball(100, 11, 5.5, y - 14);
    case 'sleepy': return `<path d="M72 ${y}q9 8 18 0M110 ${y}q9 8 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    case 'wink': return ball(82, 10, 5) + `<path d="M110 ${y + 2}q8-9 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    case 'angry': return ball(82, 10, 5) + ball(118, 10, 5) + `<path d="M70 ${y - 16}l22 8M130 ${y - 16}l-22 8" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    case 'big': return [80, 120].map(x => ball(x, 15, 9) + `<circle cx="${x - 4}" cy="${y + 5}" r="2" fill="#fff"/>`).join('');
    // 以下是 PK 用的表情（不在設計選單裡）
    // 賤笑：半瞇眼、眼珠斜看、單邊挑眉
    case 'smug': return [82, 118].map(x => `<path d="M${x - 12} ${y - 1}a12 10 0 0 0 24 0z" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="${x + 5}" cy="${y + 3}" r="4.6" fill="${INK}"/>
      <path d="M${x - 14} ${y - 1}h28" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`).join('') + `<path d="M104 ${y - 18}q13-10 26-3" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    // 痛：> <
    case 'ouch': return `<path d="M72 ${y - 9}l14 9-14 9M128 ${y - 9}l-14 9 14 9" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    // 被打暈：蚊香眼
    case 'dizzy': return [82, 118].map(x => `<path d="M${x} ${y}m-10 0a10 10 0 1 1 10 10a7 7 0 1 1 -7 -7a4 4 0 1 1 4 4" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`).join('');
    default: return ball(82, 10, 5) + ball(118, 10, 5);
  }
}
function mouth(type, y) {
  const line = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  switch (type) {
    // 吃東西時張到最大的嘴（特寫用）
    case 'chomp': return `<ellipse cx="100" cy="${y + 8}" rx="34" ry="26" fill="${INK}"/>
      <path d="M78 ${y - 8}l6 11 6-11zM110 ${y - 8}l6 11 6-11z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="100" cy="${y + 24}" rx="20" ry="9" fill="${PINK}"/>`;
    case 'big': return `<path d="M80 ${y}h40c0 16-9 24-20 24s-20-8-20-24z" fill="${INK}"/><path d="M90 ${y + 18}c4-6 16-6 20 0-3 4-7 6-10 6s-7-2-10-6z" fill="${PINK}"/>`;
    case 'tongue': return line(`M84 ${y}q16 12 32 0`) + `<path d="M94 ${y + 5}h12v7a6 6 0 0 1-12 0z" fill="${PINK}" stroke="${INK}" stroke-width="3"/>`;
    case 'smile': return line(`M88 ${y}q12 10 24 0`);
    case 'teeth': return `<path d="M76 ${y - 2}h48c-2 14-12 22-24 22s-22-8-24-22z" fill="${INK}"/><path d="M78 ${y - 2}l5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 1-8z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    case 'cat': return line(`M86 ${y}q7 8 14 0q7 8 14 0`);
    case 'o': return `<ellipse cx="100" cy="${y + 4}" rx="7" ry="9" fill="${INK}"/>`;
    // PK 表情：賤笑（歪一邊、露一顆牙）、痛（抖抖嘴）
    case 'smirk': return `<path d="M80 ${y + 2}q20 16 40-6q-2 18-22 18q-12 0-18-12z" fill="${INK}"/><path d="M106 ${y + 7}l3 6 4-8z" fill="#fff"/>` + line(`M80 ${y + 2}q20 16 40-6`) + line(`M118 ${y - 7}l5-3`);
    case 'ouch': return line(`M82 ${y + 6}q4-7 9 0t9 0 9 0 9 0`);
    default: return line(`M84 ${y}q16 12 32 0`) + `<path d="M104 ${y + 4}l4 9 4-7z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  }
}
// 角：畫在身體後面，根部藏在頭裡
function horns(type, b) {
  const [lx, ly] = b.L, [cx, cy] = b.C, rx = 200 - lx;
  const pair = (path, fill, tilt = 18) => [[lx, ly, -tilt, 1], [rx, ly, tilt, -1]].map(([x, y, r, f]) =>
    `<path transform="translate(${x} ${y}) rotate(${r}) scale(${f} 1)" d="${path}" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join('');
  switch (type) {
    case 'devil': return pair('M-10 10C-10-6-4-22 6-30 3-16 8-4 10 10z', '#ff5a5f');
    case 'bull': return pair('M8 8C-14 6-30-6-30-28-20-16-8-12 8-10z', '#fff3d6', 6);
    case 'unicorn': return `<g transform="translate(${cx} ${cy + 6})"><path d="M-11 6L0-40 11 6z" fill="#ffd93d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-7-8l12-6M-4-22l8-4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`;
    case 'antlers': return [[lx, ly, -12], [rx, ly, 12]].map(([x, y, r]) => {
      const d = 'M0 10V-26M0-10l-12-12M0-20l9-12';
      return `<g transform="translate(${x} ${y}) rotate(${r})"><path d="${d}" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#c89b74" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
    }).join('');
    case 'antenna': return [[lx + 6, ly, -1], [rx - 6, ly, 1]].map(([x, y, f]) =>
      `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M0 8Q-4-14-16-26" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-16" cy="-28" r="8" fill="#ffd93d" stroke="${INK}" stroke-width="4"/></g>`).join('');
    default: return '';
  }
}
function ears(type, b, fill) {
  const [lx, ly] = b.L, rx = 200 - lx;
  const both = fn => fn(lx, ly, -1) + fn(rx, ly, 1);
  switch (type) {
    case 'cat': return both((x, y, f) => `<g transform="translate(${x} ${y + 6}) scale(${-f} 1)"><path d="M14 8L4-26-14 2z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M8 2L3-14-6 0z" fill="${PINK}" opacity=".7"/></g>`);
    case 'bunny': return both((x, y, f) => `<g transform="translate(${x} ${y}) rotate(${f * 12})"><ellipse cy="-24" rx="10" ry="30" fill="${fill}" stroke="${INK}" stroke-width="4"/><ellipse cy="-22" rx="4.5" ry="20" fill="${PINK}" opacity=".7"/></g>`);
    case 'bear': return both((x, y, f) => `<g transform="translate(${x + f * -2} ${y + 4})"><circle r="15" fill="${fill}" stroke="${INK}" stroke-width="4"/><circle r="7" fill="${PINK}" opacity=".7"/></g>`);
    default: return '';
  }
}
function wings(b) {
  const [sx, sy] = b.side, rx = 200 - sx;
  const d = 'M4 0C-18-22-40-16-42 2-34-4-26-2-22 6-16 0-8 2-4 10z';
  return [[sx, 1], [rx, -1]].map(([x, f]) => `<path transform="translate(${x} ${sy - 30}) scale(${f} 1)" d="${d}" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join('');
}
function pattern(type, b) {
  switch (type) {
    case 'spots': return [[66, 96, 9], [136, 88, 7], [130, 150, 10], [62, 150, 6], [100, 70, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" opacity=".16"/>`).join('');
    case 'stripes': return [70, 94, 160].map(y => `<path d="M20 ${y}q20-8 40 0t40 0 40 0 40 0 40 0" fill="none" stroke="${INK}" stroke-width="7" opacity=".14"/>`).join('');
    case 'stars': return [[62, 92], [140, 96], [128, 160]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.5)" d="M0-14l4 9 10 1-8 7 3 10-9-5-9 5 3-10-8-7 10-1z" fill="#fff" opacity=".8"/>`).join('');
    default: return '';
  }
}

// ── Premium：尾巴（畫在身體後面，從右側長出來）──
function tail(type, b, fill) {
  const [sx, sy] = b.side;
  const x = 200 - sx - 4, y = Math.min(sy + 26, 170);
  const g = inner => `<g transform="translate(${x} ${y})">${inner}</g>`;
  const rope = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 8}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;
  switch (type) {
    case 'devil': return g(rope('M-6 0C20 8 34-8 30-30', 5) + `<path d="M30-30l-12-4 14-16 10 18z" fill="#ff5a5f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
    case 'cat': return g(rope('M-8 0C22 6 36-14 28-44', 11));
    case 'dino': return g(`<path d="M-10-14C14-14 34-2 48 18 28 16 8 12-10 12z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M6-12l6-10 6 12M22-6l8-8 4 12M34 4l9-4 1 10" fill="#ffd93d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    case 'fluffy': return g(`<path d="M-8 4C2-30 40-40 50-20 56-8 44 6 30 8 18 10 4 12-8 4z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M38-28C48-28 56-18 50-8 46-2 40 0 34-2 40-10 40-20 38-28z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    default: return '';
  }
}
// ── Premium：特效 ──
function effectBack(type, b, fill) {
  if (type !== 'aura') return '';
  return `<ellipse cx="100" cy="${(b.C[1] + 182) / 2}" rx="96" ry="${(182 - b.C[1]) / 2 + 26}" fill="${fill}" opacity=".35"/><ellipse cx="100" cy="${(b.C[1] + 182) / 2}" rx="84" ry="${(182 - b.C[1]) / 2 + 16}" fill="#fff" opacity=".35"/>`;
}
function effectFront(type, b) {
  const spark = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-12C1-4 4-1 12 0 4 1 1 4 0 12-1 4-4 1-12 0-4-1-1-4 0-12z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const heart = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 10C-16 0-12-12-5-10-2-9 0-6 0-5 0-6 2-9 5-10 12-12 16 0 0 10z" fill="#ff5a5f" stroke="${INK}" stroke-width="2.5"/>`;
  switch (type) {
    case 'sparkle': return spark(18, 70, 1.1) + spark(184, 92, .9) + spark(28, 160, .7) + spark(178, 168, 1) + spark(150, 40, .6);
    case 'hearts': return heart(22, 84, 1.1) + heart(180, 70, .9) + heart(170, 150, .7) + heart(30, 150, .6);
    case 'halo': { const [cx, cy] = b.C; return `<ellipse cx="${cx}" cy="${cy - 22}" rx="30" ry="8" fill="none" stroke="${INK}" stroke-width="10"/><ellipse cx="${cx}" cy="${cy - 22}" rx="30" ry="8" fill="none" stroke="#ffd93d" stroke-width="5"/>`; }
    default: return '';
  }
}

// ── 服飾 ──
// 眼鏡：一隻眼睛配一片鏡片（三隻眼就三片），鏡腳接到臉的兩側
function glasses(type, mm, b) {
  if (!type || type === 'none') return '';
  const spots = eyeSpots(mm.eyes, b.face).map(([x, y, r]) => [x, y, Math.max(r + 3, 12)]).sort((p, q) => p[0] - q[0]);
  const lens = ([x, y, r]) => {
    if (type === 'heart') return `<path transform="translate(${x} ${y + 2}) scale(${r / 13})" d="M0 13C-22 0-16-16-6-14-2-13 0-9 0-7 0-9 2-13 6-14 16-16 22 0 0 13z" fill="#ff5a5f" stroke="${INK}" stroke-width="${3.5 * 13 / r}" stroke-linejoin="round"/><circle cx="${x - r * .4}" cy="${y - r * .25}" r="${r * .18}" fill="#fff" opacity=".8"/>`;
    if (type === 'star') return `<path transform="translate(${x} ${y}) scale(${r / 12})" d="M0-15l4.4 9 9.9 1.3-7.2 6.9 1.8 9.8L0 7.3-8.9 12l1.8-9.8-7.2-6.9 9.9-1.3z" fill="#ffd93d" stroke="${INK}" stroke-width="${3 * 12 / r}" stroke-linejoin="round"/><circle cx="${x - r * .25}" cy="${y - r * .2}" r="${r * .15}" fill="#fff"/>`;
    if (type === 'round') return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".18" stroke="${INK}" stroke-width="3.5"/>`;
    return `<rect x="${x - r}" y="${y - r * .8}" width="${r * 2}" height="${r * 1.6}" rx="${r * .55}" fill="${INK}"/><path d="M${x - r * .55} ${y - r * .3}l${r * .5} -${r * .25}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>`;
  };
  const frame = type === 'heart' ? '#ff5a5f' : INK;
  const [hx, hy] = b.head;
  const L = spots[0], R = spots[spots.length - 1];
  let bridges = '';
  for (let i = 1; i < spots.length; i++) {
    const a = spots[i - 1], c = spots[i];
    bridges += `<path d="M${a[0] + a[2] * .7} ${a[1] - a[2] * .2}Q${(a[0] + c[0]) / 2} ${Math.min(a[1], c[1]) - 6} ${c[0] - c[2] * .7} ${c[1] - c[2] * .2}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  const arms = `<path d="M${L[0] - L[2]} ${L[1] - 2}L${hx + 2} ${hy - 4}M${R[0] + R[2]} ${R[1] - 2}L${198 - hx} ${hy - 4}" stroke="${frame === INK ? INK : INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  return arms + bridges + spots.map(lens).join('');
}
// 耳機：有耳朵就戴在耳朵上，沒有耳朵（或只有翅膀）就戴在頭兩側
function headphones(type, mm, b) {
  if (!type || type === 'none') return '';
  const hasEars = ['cat', 'bunny', 'bear'].includes(mm.ears);
  const [lx, ly] = hasEars ? [b.L[0] + (mm.ears === 'bear' ? -2 : 0), b.L[1] + 6] : b.head;
  const rx = 200 - lx, [, cy] = b.C;
  if (type === 'buds') {
    const bud = (x, f) => `<g transform="translate(${x} ${ly}) scale(${f} 1)"><circle r="8" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M2 6l3 16" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M2 6l3 16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
    return bud(lx, 1) + bud(rx, -1);
  }
  const top = Math.min(cy, ly) - (hasEars ? 30 : 16);
  const ctrl = 2 * top - ly;
  const band = `M${lx} ${ly - 8}Q100 ${ctrl} ${rx} ${ly - 8}`;
  const cup = x => `<rect x="${x - 10}" y="${ly - 15}" width="20" height="30" rx="9" fill="#ff5a5f" stroke="${INK}" stroke-width="4"/><rect x="${x - 4}" y="${ly - 9}" width="8" height="18" rx="4" fill="#fff" opacity=".55"/>`;
  // 貓耳耳機：頭帶上立著兩隻大貓耳（白色帶粉紅內耳），一眼就分得出來
  const bandY = x => { const t = (x - lx) / (rx - lx); return (1 - t) ** 2 * (ly - 8) + 2 * (1 - t) * t * ctrl + t * t * (ly - 8); };
  const kitty = type === 'kitty' ? [-1, 1].map(f => { const x = 100 + f * 26, y = bandY(x) + 2;
    return `<g transform="translate(${x} ${y}) rotate(${f * 14})"><path d="M-13 4L-2-26 13 4z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-6 1L-1-15 6 1z" fill="#ff9cb5"/></g>`; }).join('') : '';
  const col = type === 'kitty' ? '#ff9cb5' : '#ff5a5f';
  const cupK = x => cup(x).replace(/#ff5a5f/g, col);
  return `<path d="${band}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${band}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>${kitty}${cupK(lx)}${cupK(rx)}`;
}
function hat(type, b) {
  if (!type || type === 'none') return '';
  const [cx, cy] = b.C;
  const g = inner => `<g transform="translate(${cx} ${cy + 8})">${inner}</g>`;
  const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
  switch (type) {
    case 'beanie': return g(`<path d="M-30 0C-30-30 30-30 30 0z" fill="#2b4bff" ${S}/><rect x="-33" y="-6" width="66" height="12" rx="6" fill="#ffd93d" ${S}/><circle cy="-26" r="8" fill="#fff" ${S}/>`);
    case 'cap': return g(`<path d="M-28 2C-28-30 28-30 28 2z" fill="#ff5a5f" ${S}/><path d="M18-2h30c4 0 4 8 0 8H14z" fill="#ff5a5f" ${S}/><circle cy="-24" r="3" fill="${INK}"/>`);
    case 'crown': return g(`<path d="M-26 4V-24l13 12 13-20 13 20 13-12V4z" fill="#ffd93d" ${S}/><circle cy="-6" r="4" fill="#ff5a5f" stroke="${INK}" stroke-width="2.5"/>`);
    case 'party': return g(`<path d="M-20 2L0-40 20 2z" fill="#a98bff" ${S}/><path d="M-12-14l18-8M-6-28l10-4" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cy="-42" r="6" fill="#ffd93d" ${S}/>`);
    // 商店限定
    case 'chef': return g(`<path d="M-22 4v-16c-14-2-14-24 2-22 2-14 20-14 22-4 6-12 24-6 20 6 16 2 12 22-2 20v16z" fill="#fff" ${S}/><path d="M-22-4h44" stroke="${INK}" stroke-width="3"/>`);
    case 'pirate': return g(`<path d="M-40 6c10-8 18-38 40-38s30 30 40 38c-26-8-54-8-80 0z" fill="#2a2340" ${S}/><path d="M-30 0c20-6 40-6 60 0" fill="none" stroke="#ffd93d" stroke-width="3"/><circle cy="-14" r="6.5" fill="#fff"/><path d="M-6-5l12 7M6-5l-12 7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);
    case 'cake': return g(`<rect x="-24" y="-20" width="48" height="24" rx="6" fill="#ffc2d6" ${S}/><path d="M-22-12q5.5 7 11 0t11 0 11 0 11 0" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><circle cx="-12" cy="-23" r="4" fill="#ff5a5f" stroke="${INK}" stroke-width="2.5"/><circle cx="12" cy="-23" r="4" fill="#ff5a5f" stroke="${INK}" stroke-width="2.5"/><rect x="-3.5" y="-38" width="7" height="16" rx="2" fill="#6cb8ff" stroke="${INK}" stroke-width="3"/><path d="M0-50c6 5 5 10 0 11-5-1-6-6 0-11z" fill="#ffb800" stroke="${INK}" stroke-width="2.5"/>`);
    case 'ramen': return g(`<path d="M-26-12c3-14 9-14 11 0M-10-12c3-18 11-18 13 0M6-12c3-14 9-14 11 0" fill="#ffe08a" stroke="${INK}" stroke-width="3"/><path d="M-32-12h64c0 16-14 22-32 22s-32-6-32-22z" fill="#ff5a5f" ${S}/><path d="M-26-4h52" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/><path d="M12-34l16 24M19-36l14 24" stroke="#a0662f" stroke-width="4.5" stroke-linecap="round"/>`);
    case 'bow': return `<g transform="translate(${cx + 22} ${cy + 6}) rotate(15)"><path d="M0 0L-18-12V12zM0 0L18-12V12z" fill="#ff5a5f" ${S}/><circle r="5" fill="#ff5a5f" ${S}/></g>`;
    default: return '';
  }
}
// 脖子：圍巾包在身體上（裁成身體的形狀），尾巴垂在外面
function neckBack(type, b, clip) {
  const ny = b.neck ?? Math.min(b.face + 44, 160);
  if (type === 'scarf') return `<g clip-path="url(#${clip})"><rect x="0" y="${ny}" width="200" height="15" fill="#ff5a5f"/>
      <path d="M0 ${ny + 7.5}h200" stroke="#fff" stroke-width="3" stroke-dasharray="8 8"/><path d="M0 ${ny}h200M0 ${ny + 15}h200" stroke="${INK}" stroke-width="4"/></g>`;
  if (type === 'bell' || type === 'pearls') return `<g clip-path="url(#${clip})"><path d="M0 ${ny + 2}Q100 ${ny + 14} 200 ${ny + 2}" fill="none" stroke="${INK}" stroke-width="${type === 'bell' ? 10 : 2}"/>${type === 'bell' ? `<path d="M0 ${ny + 2}Q100 ${ny + 14} 200 ${ny + 2}" fill="none" stroke="#2b4bff" stroke-width="5"/>` : ''}</g>`;
  return '';
}
function neckFront(type, b) {
  const ny = b.neck ?? Math.min(b.face + 44, 160);
  const S = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
  switch (type) {
    case 'scarf': return `<path d="M122 ${ny + 8}h16l4 30-8-4-4 6-8-4z" fill="#ff5a5f" ${S}/><path d="M126 ${ny + 20}h12" stroke="#fff" stroke-width="3"/>`;
    case 'bib': return `<g transform="translate(100 ${ny - 2})"><path d="M-24 0h48c0 20-10 28-24 28S-24 20-24 0z" fill="#fff" stroke="#ff5a5f" stroke-width="4.5" stroke-linejoin="round"/><path transform="translate(0 13) scale(.45)" d="M0 14C-22 0-16-16-6-14-2-13 0-9 0-7 0-9 2-13 6-14 16-16 22 0 0 14z" fill="#ff5a5f"/></g>`;
    case 'medal': return `<g transform="translate(100 ${ny})"><path d="M-16-6l10 20h12l10-20" fill="#2b4bff" ${S}/><path d="M-6-6l6 14 6-14" fill="#ff5a5f"/><circle cy="22" r="11" fill="#ffd93d" ${S}/><path d="M0 15l2.2 4.4 4.8.7-3.5 3.4.8 4.8L0 26l-4.3 2.3.8-4.8-3.5-3.4 4.8-.7z" fill="#fff"/></g>`;
    case 'bowtie': return `<g transform="translate(100 ${ny + 4})"><path d="M0 0L-16-10V10zM0 0L16-10V10z" fill="#ff5a5f" ${S}/><rect x="-5" y="-5" width="10" height="10" rx="3" fill="#ff5a5f" ${S}/></g>`;
    case 'bell': return `<g transform="translate(100 ${ny + 10})"><path d="M-9 8C-9-4-6-9 0-9S9-4 9 8z" fill="#ffd93d" ${S}/><path d="M-11 8h22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cy="11" r="3" fill="${INK}"/></g>`;
    case 'pearls': return [-36, -24, -12, 0, 12, 24, 36].map(dx => `<circle cx="${100 + dx}" cy="${ny + 2 + 12 * (1 - (dx / 100) ** 2) - 0.5 * Math.abs(dx) / 10}" r="5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`).join('');
    default: return '';
  }
}

// ── 菜系變化（吃 3 次出現、10 次升級）──
// back：畫在身體上（裁成身體形狀）；front：畫在臉和服飾前面
function featsBack(f, b, fill) {
  let out = '';
  if (f.dessert) { // 糖霜彩色小點
    const pts = [[60, 80], [140, 76], [74, 150], [130, 156], [100, 66], [52, 120], [150, 120], [90, 170], [118, 88], [80, 100], [126, 132], [64, 170]];
    out += pts.slice(0, f.dessert > 1 ? 12 : 6).map(([x, y], i) => `<rect x="${x}" y="${y}" width="13" height="5" rx="2.5" stroke="#121018" stroke-width="1.2" transform="rotate(${(i * 47) % 180} ${x + 6.5} ${y + 2.5})" fill="${['#ff5a5f', '#2b4bff', '#ffd93d', '#fff', '#63d9c4'][i % 5]}"/>`).join('');
    if (f.dessert > 1) out += `<path d="M0 0H200V${b.C[1] + 16}c-10 0-10 12-20 12s-10-8-20-8-10 14-20 14-10-10-20-10-10 12-20 12-10-8-20-8-10 10-20 10-10-12-20-12-10 8-20 8V0z" fill="#fff" opacity=".85"/>`;
  }
  if (f.bbq) { // 烤痕
    const [bx, by] = b.belly;
    out += [-14, 0, 14].slice(0, f.bbq > 1 ? 3 : 2).map(dx => `<path d="M${bx + dx - 10} ${by - 12}l20 20" stroke="#5a2a12" stroke-width="5.5" stroke-linecap="round" opacity=".75"/>`).join('');
  }
  return out;
}
function featsFront(f, b, mm) {
  const fy = b.face, [cx, cy] = b.C;
  let out = '';
  // ── 目標類型的變化（這個 App 新增的）──
  if (f.water) { // 水珠
    const [hx] = b.head, pts = [[hx - 2, fy - 22, 1], [204 - hx, fy - 6, .8], [hx + 6, fy + 34, .7], [196 - hx, fy + 40, 1]];
    out += pts.slice(0, f.water > 1 ? 4 : 2).map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-14C6-5 10 0 10 5a10 10 0 0 1-20 0C-10 0-6-5 0-14z" fill="#6cb8ff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="-3" cy="4" r="2.5" fill="#fff"/></g>`).join('');
  }
  if (f.sport) { // 肌肉手臂
    const [sx, sy] = b.side, y = Math.min(sy + 6, 156), k = f.sport > 1 ? 1.25 : .95, c = MONSTER_COLORS[mm.color] || MONSTER_COLORS.strawberry;
    out += [[sx + 4, 1], [196 - sx, -1]].map(([x, d]) => `<g transform="translate(${x} ${y}) scale(${d * k} ${k})"><path d="M6 8C-8 14-26 10-30-2c-2-8 0-20 4-28 4-6 13-3 12 4l-2 12c4-6 14-7 20 0z" fill="${c}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/><path d="M-15-9c3-4 8-4 11-1" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/></g>`).join('');
  }
  if (f.sleep) { // Zzz
    const z = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-8-8H8L-8 8H8" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(${x} ${y}) scale(${k})" d="M-8-8H8L-8 8H8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += z(cx + 50, cy - 2, .8) + z(cx + 70, cy - 20, f.sleep > 1 ? 1.2 : .9);
  }
  if (f.veg) { // 頭上長葉子
    const leaf = (r, k) => `<path transform="rotate(${r}) scale(${k})" d="M0 0C-12-8-12-22 0-32 12-22 12-8 0 0z" fill="#5cc46a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    out += `<g transform="translate(${cx} ${cy + 3})">${leaf(-38, .85)}${leaf(38, .85)}${f.veg > 1 ? leaf(0, 1.05) + `<circle cy="-32" r="6" fill="#ff7b9c" stroke="${INK}" stroke-width="3"/>` : ''}</g>`;
  }
  if (f.snack) { const r = f.snack > 1 ? 15 : 12; out += [66, 134].map(x => `<circle cx="${x}" cy="${fy + 20}" r="${r}" fill="#ffb3c6" stroke="${INK}" stroke-width="2.5"/><circle cx="${x - 4}" cy="${fy + 15}" r="3" fill="#fff"/>`).join(''); }
  if (f.hotpot) {
    out += [72, 128].map(x => `<ellipse cx="${x}" cy="${fy + 18}" rx="11" ry="6" fill="#ff3b5c" opacity=".45"/>`).join('');
    const puffs = f.hotpot > 1 ? [-24, 0, 24] : [-12, 12];
    out += puffs.map((dx, i) => `<path d="M${cx + dx} ${cy - 8}c-8-8 8-14 0-22s8-14 0-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9" transform="translate(0 ${i % 2 ? -4 : 0})"/>`).join('');
  }
  if (f.cafe) {
    const sp = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-8C1-2 2-1 8 0 2 1 1 2 0 8-1 2-2 1-8 0-2-1-1-2 0-8z" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    out += sp(60, fy - 14, .9) + sp(140, fy - 14, .9) + (f.cafe > 1 ? sp(50, fy + 4, .6) + sp(150, fy + 4, .6) : '');
  }
  if (f.noodles) {
    const w = f.noodles > 1 ? 2 : 1;
    out += Array.from({ length: w }, (_, i) => `<path d="M${108 + i * 8} ${fy + 26}c-4 8 6 12 0 20s4 12 0 ${f.noodles > 1 ? 22 : 14}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${108 + i * 8} ${fy + 26}c-4 8 6 12 0 20s4 12 0 ${f.noodles > 1 ? 22 : 14}" fill="none" stroke="#ffd93d" stroke-width="3.5" stroke-linecap="round"/>`).join('');
  }
  if (f.taiwanese) { // 毛巾頭帶
    const y = fy - 30, [hx] = b.head;
    out += `<path d="M${hx + 4} ${y}Q100 ${y - 8} ${196 - hx} ${y}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${hx + 4} ${y}Q100 ${y - 8} ${196 - hx} ${y}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`
      + `<path d="M${196 - hx} ${y}l14-8M${196 - hx} ${y}l16 6" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${196 - hx} ${y}l14-8M${196 - hx} ${y}l16 6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`
      + (f.taiwanese > 1 ? `<circle cx="100" cy="${y - 4}" r="5" fill="#ff5a5f"/>` : '');
  }
  if (f.seafood) {
    const [sx, sy] = b.side, y = Math.min(sy + 4, 160);
    out += [[sx + 2, 1], [198 - sx, -1]].map(([x, k]) => `<path transform="translate(${x} ${y}) scale(${k} 1)" d="M0 0C-12-4-20-14-18-22-8-18-2-10 2-4z" fill="#6cb8ff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`).join('');
    if (f.seafood > 1) out += [-1, 1].map(k => `<path d="M${cx + k * 10} ${cy + 6}C${cx + k * 20} ${cy - 30} ${cx + k * 50} ${cy - 30} ${cx + k * 62} ${cy - 14}" fill="none" stroke="#ff6b4a" stroke-width="3.5" stroke-linecap="round"/>`).join('');
  }
  if (f.brunch) {
    out += `<g transform="translate(${cx + 12} ${cy + 4}) rotate(-8)"><rect x="-12" y="-9" width="24" height="12" rx="3" fill="#fff1a8" stroke="${INK}" stroke-width="3"/>${f.brunch > 1 ? `<path d="M-14 3c-2 8 4 10 2 16" stroke="#c87a2a" stroke-width="5" stroke-linecap="round" fill="none"/>` : ''}</g>`;
  }
  return out;
}

// 嘴巴在圖裡的相對高度（0–1），特寫時對準嘴巴
export const mouthFrac = (shape, scale = 1) => (186 - (186 - (BODY[shapeKey(shape)].face + 30)) * scale + 30) / 230;

// PK 被打的傷：1 臉頰腫、2 黑眼圈、3 OK 繃、4 頭上腫包＋兩個黑眼圈、5 冒星星
function bruiseEyes(spots, n) {
  const list = [...spots].sort((p, q) => p[0] - q[0]);
  const hit = n >= 4 ? list : list.slice(0, 1);
  return hit.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y + 1}" rx="${r + 8}" ry="${r + 7}" fill="#6d3fa8" opacity=".55"/>`).join('');
}
function bruises(n, b) {
  const fy = b.face, [cx, cy] = b.C;
  let s = `<ellipse cx="130" cy="${fy + 17}" rx="15" ry="12" fill="#ff4d6a" opacity=".8" stroke="${INK}" stroke-width="2.5"/><ellipse cx="126" cy="${fy + 13}" rx="4" ry="3" fill="#fff" opacity=".7"/>`;
  if (n >= 3) s += [-35, 35].map(r => `<g transform="translate(70 ${fy + 22}) rotate(${r})"><rect x="-15" y="-5.5" width="30" height="11" rx="5.5" fill="#f3cf9f" stroke="${INK}" stroke-width="2.5"/><rect x="-5" y="-4" width="10" height="8" fill="#ddb07c"/></g>`).join('');
  if (n >= 4) s += `<circle cx="${cx + 16}" cy="${cy + 2}" r="13" fill="#ff7a93" stroke="${INK}" stroke-width="3.5"/><circle cx="${cx + 12}" cy="${cy - 3}" r="3.5" fill="#fff" opacity=".8"/>`;
  if (n >= 5) s += [[cx - 34, cy - 14], [cx + 2, cy - 30], [cx + 40, cy - 12]].map(([x, y]) =>
    `<path transform="translate(${x} ${y}) scale(.9)" d="M0-11l3.2 6.6 7.3.9-5.4 5 1.4 7.2L0 5.2-6.5 8.7l1.4-7.2-5.4-5 7.3-.9z" fill="#ffd93d" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`).join('');
  return `<g class="m-hurt">${s}</g>`;
}

let uid = 0;
// 畫一隻怪獸。scale 是成長大小（growthScale），以腳底為基準放大
// dishes：吃過的菜（菜系 key 陣列），用來畫菜系變化；不傳就沒有變化
export function monsterSVG(m, { scale = 1, label = '', cls = '', dishes = null, feats = null, hurt = 0 } = {}) {
  const mm = { ...DEFAULT_MONSTER, ...(m || {}) };
  const b = BODY[shapeKey(mm.shape)];
  const f = feats || (dishes ? featsOf(dishes) : {});
  const id = ++uid;
  const clip = `mc${id}`;
  const grad = GRADIENTS[mm.color];
  const fill = grad ? `url(#mg${id})` : (MONSTER_COLORS[mm.color] || MONSTER_COLORS.strawberry);
  const solid = MONSTER_COLORS[mm.color] || MONSTER_COLORS.strawberry;
  const fy = b.face;
  const [bx, by, brx0, bry0] = b.belly;
  const brx = brx0 + (f.bbq ? 6 * f.bbq : 0), bry = bry0 + (f.bbq ? 4 * f.bbq : 0); // 吃燒肉：肚子更圓
  const s = Math.round(scale * 1000) / 1000;
  const join = b.round ? 'round' : 'round';
  const belly = mm.pattern === 'heart'
    ? `<path transform="translate(${bx} ${by - 6}) scale(1.4)" d="M0 14C-22 0-16-16-6-14-2-13 0-9 0-7 0-9 2-13 6-14 16-16 22 0 0 14z" fill="#fff" opacity=".55"/>`
    : `<ellipse cx="${bx}" cy="${by}" rx="${brx}" ry="${bry}" fill="#fff" opacity=".35"/>`;
  const gradDef = grad ? `<linearGradient id="mg${id}" x1="0" y1="0" x2="0" y2="1">${grad.map((c, i) => `<stop offset="${i / (grad.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>` : '';
  const galaxy = mm.color === 'galaxy' ? [[70, 90], [130, 76], [118, 150], [60, 140], [150, 120]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.4}" fill="#fff" opacity=".9"/>`).join('') : '';
  return `<svg class="monster ${cls}" viewBox="-10 -30 220 230" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
    <defs><clipPath id="${clip}"><path d="${b.d}"/></clipPath>${gradDef}</defs>
    <ellipse cx="100" cy="190" rx="${48 * s}" ry="6" fill="${INK}" opacity=".12"/>
    <g class="m-body" transform="translate(100 186) scale(${s}) translate(-100 -186)">
      ${effectBack(mm.effect, b, solid)}
      ${tail(mm.tail, b, fill)}
      ${horns(mm.horns, b)}
      ${mm.ears === 'wings' ? wings(b) : ears(mm.ears, b, fill)}
      <path d="${b.d}" fill="${fill}"/>
      <g clip-path="url(#${clip})">${b.deco || ''}${galaxy}${pattern(mm.pattern, b)}${belly}${featsBack(f, b, fill)}</g>
      ${neckBack(mm.neck, b, clip)}
      <path d="${b.d}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linejoin="${join}"/>
      <g class="m-feet">${b.feet.map(x => `<ellipse cx="${x}" cy="182" rx="15" ry="9" fill="${fill}" stroke="${INK}" stroke-width="4"/>`).join('')}</g>
      <ellipse cx="72" cy="${fy + 18}" rx="8" ry="5" fill="#ff6b8a" opacity=".35"/><ellipse cx="128" cy="${fy + 18}" rx="8" ry="5" fill="#ff6b8a" opacity=".35"/>
      ${featsFront({ snack: f.snack, hotpot: f.hotpot }, b, mm)}
      ${hurt >= 2 ? bruiseEyes(eyeSpots(mm.eyes, fy), hurt) : ''}
      <g class="m-eyes">${eyes(mm.eyes, fy)}</g>
      <g class="m-glasses">${glasses(mm.glasses, mm, b)}</g>
      <g class="m-mouth">${mouth(mm.mouth, fy + 22)}</g>
      ${featsFront({ cafe: f.cafe, noodles: f.noodles, taiwanese: f.taiwanese, seafood: f.seafood, brunch: f.brunch, water: f.water, sport: f.sport, sleep: f.sleep, veg: f.veg }, b, mm)}
      ${neckFront(mm.neck, b)}
      ${headphones(mm.headphones, mm, b)}
      ${hat(mm.hat, b)}
      ${effectFront(mm.effect, b)}
      ${hurt ? bruises(hurt, b) : ''}
    </g>
  </svg>`;
}
