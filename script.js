'use strict';
/* ============ helpers ============ */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const W = s => s.trim().split(/\s+/);
const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick = a => a[Math.random() * a.length | 0];
const rngN = (a, b) => Array.from({length: b - a + 1}, (_, i) => a + i);

/* ============ font engine ============ */
// S: map from literal strings (A-Z, a-z, 0-9). R: map from Unicode code-point ranges. M: add combining marks.
const S = (u, l, d) => { const m = {}; [...u].forEach((c, i) => m[String.fromCharCode(65 + i)] = c);
  [...(l || u)].forEach((c, i) => m[String.fromCharCode(97 + i)] = c); if (d) [...d].forEach((c, i) => m[i] = c); return c => m[c] ?? c; };
const R = (U, L, D, x = {}) => c => { if (x[c]) return x[c]; const k = c.charCodeAt(0);
  if (U && k >= 65 && k <= 90) return String.fromCodePoint(U + k - 65);
  if (L && k >= 97 && k <= 122) return String.fromCodePoint(L + k - 97);
  if (D && k >= 48 && k <= 57) return String.fromCodePoint(D + k - 48); return c; };
const M = (...m) => c => c.trim() ? c + m.join('') : c;
const then = (f, g) => (c, i) => g(f(c, i), i);
const ZU = [...rngN(0x300, 0x314), ...rngN(0x33d, 0x344), 0x346, 0x34a, 0x34b, 0x34c, 0x350, 0x351, 0x352, 0x357, 0x35b];
const ZD = [...rngN(0x316, 0x319), ...rngN(0x31c, 0x320), ...rngN(0x323, 0x326), ...rngN(0x329, 0x333), 0x339, 0x33a, 0x33b, 0x33c, 0x345, 0x347, 0x348, 0x349, 0x34d, 0x34e, 0x353, 0x354, 0x355, 0x356, 0x359, 0x35a];
const Z = n => c => { if (!c.trim()) return c; let s = c; for (let i = 0; i < n; i++) s += String.fromCharCode(pick(Math.random() < .5 ? ZU : ZD)); return s; };

const circ = Object.fromEntries([['0', '⓪'], ...[...'123456789'].map((d, i) => [d, String.fromCodePoint(0x2460 + i)])]);
const bold = R(0x1D400, 0x1D41A, 0x1D7CE), cursive = R(0x1D49C, 0x1D4B6, 0, {B:'ℬ',E:'ℰ',F:'ℱ',H:'ℋ',I:'ℐ',L:'ℒ',M:'ℳ',R:'ℛ',e:'ℯ',g:'ℊ',o:'ℴ'}),
  goth = R(0x1D504, 0x1D51E, 0, {C:'ℭ',H:'ℌ',I:'ℑ',R:'ℜ',Z:'ℨ'}), outline = R(0x1D538, 0x1D552, 0x1D7D8, {C:'ℂ',H:'ℍ',N:'ℕ',P:'ℙ',Q:'ℚ',R:'ℝ',Z:'ℤ'}),
  mono = R(0x1D670, 0x1D68A, 0x1D7F6);

const FONTS = [
  ['Classic', c => c],
  ['Bold', bold], ['Italic', R(0x1D434, 0x1D44E, 0, {h:'ℎ'})], ['Bold Italic', R(0x1D468, 0x1D482, 0x1D7CE)],
  ['Cursive', cursive], ['Bold Cursive', R(0x1D4D0, 0x1D4EA, 0x1D7CE)],
  ['Gothic', goth], ['Bold Gothic', R(0x1D56C, 0x1D586, 0x1D7CE)], ['Outline', outline],
  ['Sans', R(0x1D5A0, 0x1D5BA, 0x1D7E2)], ['Sans Bold', R(0x1D5D4, 0x1D5EE, 0x1D7EC)],
  ['Sans Italic', R(0x1D608, 0x1D622, 0x1D7E2)], ['Sans Bold Italic', R(0x1D63C, 0x1D656, 0x1D7EC)], ['Monospace', mono],
  ['Bubble', R(0x24B6, 0x24D0, 0, circ)], ['Dark Bubble', R(0x1F150, 0x1F150)], ['Boxed', R(0x1F130, 0x1F130)],
  ['Dark Box', R(0x1F170, 0x1F170)], ['Parentheses', R(0x1F110, 0x249C)], ['Fullwidth Aesthetic', R(0xFF21, 0xFF41, 0xFF10)],
  ['Regional Letters', R(0x1F1E6, 0x1F1E6)],
  ['Small Caps', S('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ')],
  ['Upside Down', S('∀ᗺƆᗡƎℲ⅁HIſ⋊˥WNOԀΌᴚS⊥∩ΛMX⅄Z', 'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz', '0⇂ᘔƐ߈ϛ9ㄥ86'), true],
  ['Superscript', S('ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁⱽᵂˣʸᶻ', 'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᵠʳˢᵗᵘᵛʷˣʸᶻ', '⁰¹²³⁴⁵⁶⁷⁸⁹')],
  ['Canadian', S('ᗩᗷᑕᗪEᖴGᕼIᒍKᒪᗰᑎOᑭᑫᖇᔕTᑌᐯᗯ᙭YᘔUPPER'.slice(0, 26))],
  ['Mystic', S('ꍏꌃꉓꀸꍟꎇꁅꃅꀤꀭꀘ꒒ꎭꈤꂦᖘꆰꋪꌗ꓄ꀎᐯꅏꊼꌩꁴ')], ['Kanji Style', S('卂乃匚ᗪ乇千Ꮆ卄丨ﾌҜㄥ爪几ㄖ卩Ɋ尺丂ㄒㄩᐯ山乂ㄚ乙')],
  ['Currency', S('₳฿₵ĐɆ₣₲ⱧłJ₭Ⱡ₥₦Ø₱QⱤ₴₮ɄV₩ӾɎⱫ')],
  ['Strikethrough', M('\u0336')], ['Underline', M('\u0332')], ['Double Underline', M('\u0333')], ['Overline', M('\u0305')],
  ['Slashed', M('\u0338')], ['Crossed', M('\u033D')], ['Dotted', M('\u0324')], ['Wavy', M('\u0303')], ['Bridge', M('\u032A')], ['Halo', M('\u030A')],
  ['Glitch Light', Z(2)], ['Glitch Heavy', Z(6)], ['aLtErNaTe', (c, i) => i % 2 ? c.toLowerCase() : c.toUpperCase()],
  ['Bold Strike', then(bold, M('\u0336'))], ['Cursive Underline', then(cursive, M('\u0332'))], ['Gothic Overline', then(goth, M('\u0305'))],
  ['Outline Crossed', then(outline, M('\u033D'))], ['Mono Wavy', then(mono, M('\u0303'))]
].map(([n, f, rev]) => ({n, f, rev: !!rev}));

/* ============ decorations (index-aligned: LEFT[i] pairs with RIGHT[i]) ============ */
const LEFT = W(`꧁༒ ★彡 ༺ ⚡ ▄︻デ══━一 👑 ☠︎ ༒ ༻ 【 『 「 《 〖 〘 ❮ ✦ ✧ ❖ ◈ ◆ ❥ ♛ ♔ ⚔️ 🗡️ 🔥 💀 👾 🎮 🕹️ ⭐ 🌟 ✨ 💫 ☄️ 🌙 ☾ ☽ ♡ ❤️ 💜 💙 🖤 ⚜️ ☬ ⛧ ۞ ߷ ⸸ ✠ ✞ ☯ ☢ ☣ ⌬ ⟦ ⟪ ⦃ ◥ ◤ ▰ ▓ ░ ▒ ░▒▓ ═══ ━━ ╰☆☆ ╔═ ╠ ▀▄▀▄ ✿ ❀ ❁ ✾ ⚘ 🌸 🦋 🐉 🦅 🐺 🦁 🐍 🕷️ 🦂 🌪️ ❄️ 💎 🏆 🎯 💣 🔱 ⛓️ 🛡️ ✪ ✯ ✰ ⋆ ⋆⭒ ˚₊‧ ⋆˙⟡ ♪ ♫ ᯓ ༄ ࿇ ░▒▓█ ●▬▬▬ ━╤デ ︻╦╤─ 々 ミ★ ☆彡`);
const RIGHT = W(`༒꧂ 彡★ ༻ ⚡ 一━══デ︻▄ 👑 ☠︎ ༒ ༺ 】 』 」 》 〗 〙 ❯ ✦ ✧ ❖ ◈ ◆ ❥ ♛ ♕ ⚔️ 🗡️ 🔥 💀 👾 🎮 🕹️ ⭐ 🌟 ✨ 💫 ☄️ 🌙 ☽ ☾ ♡ ❤️ 💜 💙 🖤 ⚜️ ☬ ⛧ ۞ ߷ ⸸ ✠ ✞ ☯ ☢ ☣ ⌬ ⟧ ⟫ ⦄ ◤ ◥ ▰ ▓ ░ ▒ ▓▒░ ═══ ━━ ☆☆╯ ═╗ ╣ ▄▀▄▀ ✿ ❀ ❁ ✾ ⚘ 🌸 🦋 🐉 🦅 🐺 🦁 🐍 🕷️ 🦂 🌪️ ❄️ 💎 🏆 🎯 💣 🔱 ⛓️ 🛡️ ✪ ✯ ✰ ⋆ ⭒⋆ ‧₊˚ ⟡˙⋆ ♪ ♫ ᯓ★ ༄ ࿇ █▓▒░ ▬▬▬● デ╤━ ─╤╦︻ 々 ★ミ 彡☆`);
const SP = ['', ...W('• · ★ ☆ ⚡ ~ 么 ♡ ✦ ✧ ✿ ˙ ⋆ ░ | / ♛ ☠ ♥ ◆ ▪ ‿ ⁀ ─ ═ ♪ ⊹ ꕥ ₊ ⚔ ✞ ☯ ❥ ツ ミ 乂')];
const TOTAL = FONTS.length * LEFT.length * RIGHT.length * SP.length;

const SYM = {
  'Gaming': W('⚔️ 🗡️ 🔫 💣 🏹 🛡️ 🎯 🎮 🕹️ 👾 💀 ☠︎ ☠ 🔥 ⚡ 💥 🪓 ⛓️ 🔱 🧨 🥷 👹 👺 😈 ▄︻デ══━一 ︻╦╤─ ╾━╤デ╦︻ ꧁༒ ༒꧂ 🐉 🦂 🕷️ 🐺 ☢ ☣ ⚰️ 🩸'),
  'Crowns & Wings': W('👑 ♛ ♚ ♔ ♕ 🔱 ⚜️ 🪽 🕊️ 🦅 🦋 😇 ༺ ༻ ꧁ ꧂ ✠ ✝ ☥ ♜ 🏆 🥇 🎖️ ⚚ 𖤍 ⸸ 𓂀 ᭄ ༄'),
  'Stars & Aesthetic': W('★ ☆ ✦ ✧ ✪ ✯ ✰ ⋆ ⭐ 🌟 ✨ 💫 ☄️ 🌙 ☾ ☽ ❖ ◈ ◇ ◆ ⟡ ˚₊‧ ⋆˙ ⊹ ꕥ ᯓ ✿ ❀ ❁ 🌸 🦋 ☁️ ⛧ 𖥔 ⋆⭒˚'),
  'Love & Hearts': W('♡ ♥ ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💖 💗 💓 💞 💕 💘 💝 ❥ ❣ ღ 😍 🥰 💋 🌹 💌 💔 ❦ ☙ ❧'),
  'Borders & Lines': W('═══ ━━━ ─── ═╗ ╔═ ╚═ ═╝ ║ ╠ ╣ ▬▬▬ ▰▰▰ ▱▱▱ ░▒▓█ █▓▒░ ▀▄▀▄ ◥◤ ◢◣ ┏━┓ ┗━┛ 【 】 『 』 「 」 《 》 〖 〗 ⟦ ⟧ ❮ ❯ ━╤デ ︻デ ⎯⎯ ~~~ ≋≋≋ ∿∿ ∙∙∙ ⋯')
};

/* ============ generator core ============ */
function stylize(text, f, sp) {
  let a = Array.from(text); if (f.rev) a.reverse();
  const words = []; let cur = [];
  a.forEach((ch, i) => { if (/\s/.test(ch)) { words.push(cur); cur = []; } else cur.push(f.f(ch, i)); });
  words.push(cur);
  return words.filter(w => w.length).map(w => w.join(sp)).join(' ');
}
const build = (text, s) => [s.l >= 0 ? LEFT[s.l] : '', stylize(text, FONTS[s.f], SP[s.s]), s.r >= 0 ? RIGHT[s.r] : ''].filter(Boolean).join(' ');
function randSpec() {
  const p = Math.random() * LEFT.length | 0;
  return { f: Math.random() * FONTS.length | 0, l: Math.random() < .9 ? p : -1,
    r: Math.random() < .9 ? (Math.random() < .6 ? p : Math.random() * RIGHT.length | 0) : -1,
    s: Math.random() < .25 ? 1 + (Math.random() * (SP.length - 1) | 0) : 0 };
}
const initSpecs = () => Array.from({length: 50}, (_, i) => { const p = (i * 7 + 3) % LEFT.length;
  return { f: i % FONTS.length, l: p, r: p, s: i % 5 === 4 ? 1 + (i % 8) : 0 }; });

/* ============ saved (localStorage) ============ */
const KEY = 'nickforge:saved'; let saved = [];
try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
if (!Array.isArray(saved)) saved = [];
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };
const isSaved = t => saved.includes(t);

/* ============ UI ============ */
const heart = on => `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
const card = (t, i, src) => `<div class="card"><div class="nick">${esc(t)}</div><button class="ib ${isSaved(t) ? 'on' : ''}" data-act="save" data-src="${src}" data-i="${i}" aria-label="Save">${heart(isSaved(t))}</button><button class="cp" data-act="copy" data-src="${src}" data-i="${i}">Copy</button></div>`;
const nameVal = () => $('#name').value.trim() || 'Nickname';

let genSpecs = [], genTexts = [], studioText = '';
let st = { f: FONTS.findIndex(x => x.n === 'Bold Cursive'), l: 0, r: 0, s: 0 };
const getText = (src, i) => src === 'gen' ? genTexts[i] : src === 'saved' ? saved[i] : studioText;

function renderGen() { genTexts = genSpecs.map(s => build(nameVal(), s)); $('#list').innerHTML = genTexts.map((t, i) => card(t, i, 'gen')).join(''); }
function resetGen() { genSpecs = initSpecs(); renderGen(); }
function addMore(n) {
  if (genSpecs.length >= 600) { genSpecs = []; genTexts = []; $('#list').innerHTML = ''; }
  const base = genSpecs.length;
  for (let k = 0; k < n; k++) { const s = randSpec(); genSpecs.push(s); genTexts.push(build(nameVal(), s)); }
  $('#list').insertAdjacentHTML('beforeend', genTexts.slice(base).map((t, k) => card(t, base + k, 'gen')).join(''));
}
function renderStudio() { studioText = build(nameVal(), st); $('#preview').textContent = studioText; refreshHearts(); }
function renderSaved() {
  $('#saved-list').innerHTML = saved.length ? saved.map((t, i) => card(t, i, 'saved')).join('')
    : '<p class="text-center text-slate-400 py-12">No saved names yet. Tap the heart on any name to keep it here.</p>';
  $('#clear-saved').classList.toggle('hidden', !saved.length);
  const b = $('#badge'); b.textContent = saved.length; b.classList.toggle('hidden', !saved.length);
}
function refreshHearts() {
  $$('[data-act=save]').forEach(b => { const on = isSaved(getText(b.dataset.src, +b.dataset.i)); b.classList.toggle('on', on); b.innerHTML = heart(on); });
}
function refreshAll() { resetGen(); renderStudio(); $('#hint').classList.toggle('hidden', !!$('#name').value.trim()); }

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); }
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    try { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch (_) { return false; }
  }
}
function toggleSave(t) {
  const i = saved.indexOf(t);
  if (i > -1) { saved.splice(i, 1); toast('Removed from saved'); } else { saved.unshift(t); toast('Saved ♥'); }
  persist(); renderSaved(); refreshHearts();
}

/* ============ events ============ */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const t = getText(b.dataset.src, +b.dataset.i); if (!t) return;
  if (b.dataset.act === 'save') return toggleSave(t);
  const label = b.dataset.label || 'Copy';
  if (await copyText(t)) {
    b.textContent = 'Copied! ✓'; b.classList.add('ok'); toast('Copied to clipboard');
    clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = label; b.classList.remove('ok'); }, 2000);
  } else toast('Copy failed – select the text manually');
});

let raf; $('#name').addEventListener('input', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(refreshAll); });
$('#clear').addEventListener('click', () => { $('#name').value = ''; $('#name').focus(); refreshAll(); });
$('#more').addEventListener('click', () => addMore(50));
new IntersectionObserver(es => { if (es[0].isIntersecting && !$('#tab-gen').classList.contains('hidden') && genSpecs.length < 600) addMore(30); }, { rootMargin: '500px' }).observe($('#sentinel'));

function showTab(n) {
  ['gen', 'studio', 'sym', 'saved'].forEach(x => $('#tab-' + x).classList.toggle('hidden', x !== n));
  $$('.nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === n));
  if (n === 'saved') renderSaved(); window.scrollTo({ top: 0 });
}
$$('.nav button').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));

/* Studio */
const opts = (arr, fn, none) => (none ? '<option value="-1">None</option>' : '') + arr.map((x, i) => `<option value="${i}">${esc(fn(x, i))}</option>`).join('');
$('#sel-l').innerHTML = opts(LEFT, x => x, true);
$('#sel-r').innerHTML = opts(RIGHT, x => x, true);
$('#sel-f').innerHTML = opts(FONTS, f => `${f.n} · ${stylize('Nick', f, '')}`);
$('#sel-s').innerHTML = SP.map((s, i) => `<option value="${i}">${s ? `${s}  (N${s}i${s}c${s}k)` : 'None'}</option>`).join('');
const syncSel = () => { $('#sel-l').value = st.l; $('#sel-r').value = st.r; $('#sel-f').value = st.f; $('#sel-s').value = st.s; };
[['l', '#sel-l'], ['f', '#sel-f'], ['s', '#sel-s'], ['r', '#sel-r']].forEach(([k, id]) => $(id).addEventListener('change', e => { st[k] = +e.target.value; renderStudio(); }));
$('#s-rand').addEventListener('click', () => { st = randSpec(); syncSel(); renderStudio(); });

/* Symbols */
let symMode = 'copy', symCat = Object.keys(SYM)[0];
function renderSym() {
  $('#chips').innerHTML = Object.keys(SYM).map(c => `<button data-cat="${esc(c)}" class="${c === symCat ? 'on' : ''}">${esc(c)}</button>`).join('');
  $('#grid').innerHTML = SYM[symCat].map(s => `<button class="sym" data-sym="${esc(s)}" aria-label="${esc(s)}">${esc(s)}</button>`).join('');
}
$('#chips').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { symCat = b.dataset.cat; renderSym(); } });
$$('.seg button').forEach(b => b.addEventListener('click', () => { symMode = b.dataset.mode; $$('.seg button').forEach(x => x.classList.toggle('on', x === b)); }));
$('#grid').addEventListener('click', async e => {
  const b = e.target.closest('[data-sym]'); if (!b) return; const s = b.dataset.sym;
  if (symMode === 'add') { const n = $('#name'); n.value = (n.value + s).slice(0, 40); refreshAll(); toast('Added to your name'); }
  else toast(await copyText(s) ? `Copied ${s}` : 'Copy failed');
});

/* Saved: two-tap clear (no blocking dialogs) */
let clr; $('#clear-saved').addEventListener('click', e => {
  const b = e.currentTarget;
  if (b.dataset.arm) { saved = []; persist(); renderSaved(); refreshHearts(); delete b.dataset.arm; b.textContent = 'Clear all saved'; return; }
  b.dataset.arm = 1; b.textContent = 'Tap again to confirm'; clearTimeout(clr);
  clr = setTimeout(() => { delete b.dataset.arm; b.textContent = 'Clear all saved'; }, 3000);
});

/* init */
$('#combo').textContent = TOTAL.toLocaleString() + '+ combos';
syncSel(); renderSym(); renderSaved(); refreshAll();
.nick, body {font-family: "Segoe UI Symbol", "Segoe UI Emoji", "Noto Sans Symbols 2", "Noto Color Emoji", sans-serif;}
