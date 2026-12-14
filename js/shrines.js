// Shrines: touch one and the party is blessed for the next battles. The blessing is kept in the save (S.shrine, a
// list of { k, n, fx }) and party.js gearFx merges each active one's fx into every hero's effects, so it reaches the
// stats (atkP...), experience and magic find of a battle and the treasure found in chests like any piece of gear.
export const SHRINE_N = 10; // battles a blessing lasts
const ALL_EL = { fire: 0.3, ice: 0.3, thunder: 0.3, water: 0.3, wind: 0.3, earth: 0.3, light: 0.3, dark: 0.3 };
export const SHRINES = {
  exp: { n: '經驗神殿', c: '#7ad86a', d: '經驗值 +50%', fx: { exp: 0.5 }, icon: 'star' },
  mf: { n: '尋寶神殿', c: '#ffcc3a', d: '全隊尋寶率 +50%', fx: { mf: 50 }, icon: 'gem' },
  atk: { n: '戰鬥神殿', c: '#ff5a3a', d: '攻擊與魔力 +25%', fx: { atkP: 0.25, magP: 0.25 }, icon: 'sword' },
  def: { n: '護甲神殿', c: '#6aa8ff', d: '防禦與精神 +30%', fx: { defP: 0.3, sprP: 0.3 }, icon: 'shield' },
  mana: { n: '法力神殿', c: '#a86aff', d: '每回合回復 8% MP', fx: { mpregen: 0.08 }, icon: 'drop' },
  elem: { n: '元素神殿', c: '#3ad8d0', d: '所有屬性傷害 +30%', fx: { elUp: ALL_EL }, icon: 'bolt' },
  heal: { n: '回復神殿', c: '#ff7aa8', d: '全隊 HP、MP 完全回復', instant: true, icon: 'cross' },
};
export const SHRINE_KEYS = Object.keys(SHRINES);
// the blessings still running
export const activeShrines = (S) => (S.shrine || []).filter(b => b.n > 0 && SHRINES[b.k]);
export function blessShrine(S, k) {
  const B = SHRINES[k]; if (!B || B.instant) return;
  S.shrine = activeShrines(S).filter(b => b.k !== k); // the same shrine again starts its count over
  S.shrine.push({ k, n: SHRINE_N, fx: B.fx });
}
// after every battle: one fewer to go. returns the names of the blessings that just ran out
export function tickShrines(S) {
  const out = [];
  for (const b of S.shrine || []) { b.n--; if (b.n <= 0 && SHRINES[b.k]) out.push(SHRINES[b.k].n); }
  S.shrine = activeShrines(S);
  return out;
}
