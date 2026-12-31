/* Reel Vault – PWA front end. Data lives in Google Sheets via the Apps Script API. */
'use strict';

/* ---------- icons ---------- */
const I = {
  search: '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 9.5 16a6.5 6.5 0 0 0 4.2-1.6l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.4 2.7a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1L11 21h4l.4-2.7c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5L19.4 13zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z"/></svg>',
  add: '<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z"/></svg>',
  dice: '<svg viewBox="0 0 24 24"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2.5 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-4.5 4.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 15-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9z"/></svg>',
  circle: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"/></svg>',
  sort: '<svg viewBox="0 0 24 24"><path d="M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z"/></svg>',
  movie: '<svg viewBox="0 0 24 24"><path d="m18 4 2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V4h-4z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M3 17.2V21h3.8l11-11-3.8-3.8-11 11zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8L20.7 7z"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><path d="M17.6 6.4A8 8 0 1 0 19.7 14h-2.1a6 6 0 1 1-1.4-6.2L13 11h7V4l-2.4 2.4z"/></svg>',
};

/* ---------- state ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
};
const S = {
  movies: LS.get('rv_movies', []),
  status: LS.get('rv_status', null),
  dl: LS.get('rv_dl', null), // what the home PC reports from Radarr
  loaded: false,
  syncing: false,
  query: '',
  tab: LS.get('rv_tab', 'ALL'),
  wife: (() => { const v = LS.get('rv_wife', []); return Array.isArray(v) ? v.filter(x => ['Yes', 'Maybe', 'No'].includes(x)) : (['Yes', 'Maybe', 'No'].includes(v) ? [v] : []); })(), // empty = any
  sort: LS.get('rv_sort', 'TITLE_ASC'),
  scroll: 0,
  addQuery: '',
  addResults: null,
  draft: null,
  importPreview: null,
};
const cfg = { url: LS.get('rv_api', ''), token: LS.get('rv_token', '') };

const SORTS = {
  TITLE_ASC: 'Alphabetical A–Z', TITLE_DESC: 'Alphabetical Z–A',
  IMDB_DESC: 'IMDb highest first', IMDB_ASC: 'IMDb lowest first',
  POPCORNMETER_DESC: 'Popcornmeter highest first', POPCORNMETER_ASC: 'Popcornmeter lowest first',
  RUNTIME_ASC: 'Runtime shortest first', RUNTIME_DESC: 'Runtime longest first',
};

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[’‘`´']/g, '').replace(/[“”]/g, '"').replace(/[–—]/g, '-').toLowerCase();
const keyOf = s => fold(s).replace(/[^a-z0-9]+/g, '');
let toastTimer;
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}
function smallPoster(url) { return url ? url.replace(/\/t\/p\/(w\d+|original)\//, '/t/p/w185/') : ''; }
function posterHtml(url, cls = 'poster', small = false) {
  if (!url) return `<div class="${cls}">${I.movie}</div>`;
  return `<img class="${cls}" loading="lazy" decoding="async" alt="" src="${esc(small ? smallPoster(url) : url)}" onerror="this.outerHTML='<div class=&quot;${cls}&quot;>${I.movie.replace(/"/g, '&quot;')}</div>'">`;
}
function fmtRuntime(m) { if (!m) return null; const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h ${r}m` : `${r}m`; }
function byId(id) { return S.movies.find(m => m.id === id); }
function save() { LS.set('rv_movies', S.movies); }
function go(hash) { location.hash = hash; }
function back(fallback = '#/') { if (S.navDepth > 0) { S.navDepth--; history.back(); } else location.replace(fallback); }
// unwind to the library, then optionally open one screen on top of it
let pendingHash = null;
function resetTo(hash) {
  if (S.navDepth > 0) { pendingHash = hash; const n = S.navDepth; S.navDepth = 0; history.go(-n); }
  else if (hash === '#/') location.replace('#/');
  else { location.replace('#/'); setTimeout(() => { S.navDepth = 1; go(hash); }, 0); }
}

/* ---------- API ---------- */
async function api(action, data = {}) {
  if (!cfg.url || !cfg.token) throw new Error('App is not connected yet. Open Settings.');
  const res = await fetch(cfg.url, { method: 'POST', body: JSON.stringify(Object.assign({ token: cfg.token, action }, data)) });
  if (!res.ok) throw new Error('Server error ' + res.status);
  const j = await res.json();
  if (!j.ok) throw new Error(j.error || 'Request failed');
  return j;
}

async function sync(silent) {
  if (!cfg.url) { S.loaded = true; render(); return; }
  S.syncing = true; if (!silent) render();
  try {
    const j = await api('list');
    S.movies = j.movies; S.status = j.status; S.loaded = true;
    if (j.downloads) { S.dl = j.downloads; LS.set('rv_dl', S.dl); }
    save(); LS.set('rv_status', S.status);
  } catch (e) {
    S.loaded = true;
    toast(navigator.onLine ? e.message : 'Offline – showing your saved library');
  } finally {
    S.syncing = false;
    const r = route().name;
    // don't rebuild forms or steal focus from someone typing
    if (r === 'library' && document.activeElement && document.activeElement.id === 'q') refreshList();
    else if (!['new', 'review', 'edit', 'add', 'import'].includes(r)) render();
  }
}
function refreshList() {
  const l = visibleMovies();
  $('#list').innerHTML = l.length ? l.map(cardHtml).join('') : `<div class="empty">${S.movies.length ? 'No matching movies.' : ''}</div>`;
  $('#count').textContent = `${l.length} title${l.length === 1 ? '' : 's'}`;
  const sd = $('.syncdot'); if (sd) sd.remove();
}

/* ---------- library logic ---------- */
function cmpNullsLast(get, dir) {
  return (a, b) => {
    const x = get(a), y = get(b);
    if (x === null || x === undefined) return (y === null || y === undefined) ? 0 : 1;
    if (y === null || y === undefined) return -1;
    return dir * (x - y);
  };
}
const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
function sortMovies(list) {
  const s = S.sort;
  const t = (a, b) => collator.compare(fold(a.title), fold(b.title));
  const map = {
    TITLE_ASC: t, TITLE_DESC: (a, b) => -t(a, b),
    IMDB_DESC: cmpNullsLast(m => m.imdbRating, -1), IMDB_ASC: cmpNullsLast(m => m.imdbRating, 1),
    POPCORNMETER_DESC: cmpNullsLast(m => m.popcornmeter, -1), POPCORNMETER_ASC: cmpNullsLast(m => m.popcornmeter, 1),
    RUNTIME_ASC: cmpNullsLast(m => m.runtime, 1), RUNTIME_DESC: cmpNullsLast(m => m.runtime, -1),
  };
  const f = map[s] || t;
  return list.slice().sort((a, b) => f(a, b) || t(a, b));
}
function matches(m, q) {
  if (!q) return true;
  const hay = fold([m.title, m.year, (m.genres || []).join(' '), m.language].join(' | '));
  return q.split(/\s+/).every(w => hay.includes(w));
}
function visibleMovies() {
  const q = fold(S.query.trim());
  return sortMovies(S.movies.filter(m =>
    (S.tab === 'ALL' || (S.tab === 'WATCHED' ? m.watched : !m.watched)) &&
    (!S.wife.length || S.wife.includes(m.wife)) &&
    matches(m, q)));
}

/* ---------- downloads ---------- */
// ready / downloading / requested / none; null until the PC helper has reported at least once
function dlState(m) {
  if (!S.dl || !S.dl.at) return null;
  const d = (m.tmdbId && S.dl.map[m.tmdbId]) || {};
  if (d.s === 'ready') return { k: 'ready', t: 'Ready' };
  if (d.s === 'downloading') return { k: 'downloading', t: `Downloading${d.p ? ` ${d.p}%` : ''}` };
  if (d.r) return { k: 'requested', t: 'Requested', waiting: true };
  if (d.s === 'wanted') return { k: 'requested', t: 'Requested', note: d.n || 'Nothing found that fits your rules yet. Radarr will keep looking' };
  return { k: 'none', t: 'Not downloaded', note: d.n || '' };
}
function dlFlag(m) { const d = dlState(m); return d ? `<span class="dl ${d.k}">${d.t}</span>` : ''; }
function dlSection(m) {
  const d = dlState(m);
  if (!d) return '';
  const old = Date.now() - S.dl.at > 30 * 60000;
  const note = d.waiting ? (old ? 'Will start when your PC is on.' : 'Your PC picks this up within a few minutes.') : d.note;
  const can = m.tmdbId && (d.k === 'none' || (d.k === 'requested' && !d.waiting));
  return `<div class="line"><span class="k">Download</span><span class="v">${dlFlag(m)}</span></div>
    ${note ? `<div class="small dlnote">${esc(note)}.</div>`.replace('..', '.') : ''}
    ${old ? `<div class="small dlnote">PC last checked in ${esc(new Date(S.dl.at).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }))}.</div>` : ''}
    ${can ? `<button class="btn find" data-act="findMovie" data-id="${esc(m.id)}">${I.download}${d.k === 'none' ? 'Find movie' : 'Search again'}</button>` : ''}`;
}
async function findMovie(id, btn) {
  btn.disabled = true;
  try { const j = await api('requestDownload', { id }); S.dl = j.downloads; LS.set('rv_dl', S.dl); toast('Requested. Your PC will search for it'); }
  catch (e) { toast('Could not request: ' + e.message); }
  if (route().name === 'movie') render();
}

/* ---------- views ---------- */
function ratingPills(m, interactive) {
  const imdb = m.imdbRating !== null && m.imdbRating !== undefined
    ? `<span class="star">★</span> ${Number(m.imdbRating).toFixed(1)}` : '<span class="star">★</span> —';
  const pop = m.popcornmeter !== null && m.popcornmeter !== undefined ? `🍿 ${m.popcornmeter}%` : '🍿 —';
  if (!interactive) return `<div class="ratings"><span class="pill">IMDb ${imdb}</span><span class="pill">${pop}</span></div>`;
  const a = (url, inner) => url ? `<a class="pill" href="${esc(url)}" target="_blank" rel="noopener">${inner}</a>` : `<span class="pill dim">${inner}</span>`;
  return `<div class="ratings">${a(m.imdbUrl, 'IMDb ' + imdb)}${a(m.rtUrl, pop)}</div>`;
}

function viewLibrary() {
  const all = S.movies, list = visibleMovies();
  const w = all.filter(m => m.watched).length;
  const empty = !all.length
    ? (S.loaded ? (cfg.url ? 'Your movie library is empty.' : 'Not connected yet – open Settings.') : '')
    : (!list.length ? 'No matching movies.' : '');
  app.innerHTML = `
  <div class="bar"><h1>Reel Vault</h1>${S.syncing ? '<span class="syncdot" title="Syncing"></span>' : ''}
    <button class="icon-btn" data-act="settings" aria-label="Settings">${I.settings}</button></div>
  <div class="search"><span class="lead">${I.search}</span>
    <input id="q" type="search" inputmode="search" autocomplete="off" placeholder="Search your library" value="${esc(S.query)}" enterkeyhint="search">
    <button class="icon-btn clear ${S.query ? '' : 'hidden'}" data-act="clearq" aria-label="Clear search">${I.close}</button></div>
  <div class="tabs">
    <button class="tab ${S.tab === 'WATCHED' ? 'on' : ''}" data-tab="WATCHED">Seen [${w}]</button>
    <button class="tab ${S.tab === 'UNWATCHED' ? 'on' : ''}" data-tab="UNWATCHED">Unseen [${all.length - w}]</button>
    <button class="tab ${S.tab === 'ALL' ? 'on' : ''}" data-tab="ALL">All [${all.length}]</button></div>
  <div class="chips"><span class="label">With wife:</span>
    ${['ALL', 'Yes', 'Maybe', 'No'].map(v => `<button class="chip ${(v === 'ALL' ? !S.wife.length : S.wife.includes(v)) ? 'on' : ''}" data-wife="${v}" aria-pressed="${v === 'ALL' ? !S.wife.length : S.wife.includes(v)}">${v === 'ALL' ? 'Any' : v}</button>`).join('')}</div>
  <div class="sortline"><span id="count">${list.length} title${list.length === 1 ? '' : 's'}</span>
    <button data-act="sort">${I.sort}${esc(SORTS[S.sort])}</button></div>
  <div class="list" id="list">${!S.loaded && !all.length ? '<div class="spinner"></div>' : ''}
    ${empty ? `<div class="empty">${empty}</div>` : list.map(cardHtml).join('')}</div>
  <div class="fabs">
    <button class="fab small" data-act="random" aria-label="Random unseen movie" title="Random unseen movie">${I.dice}</button>
    <button class="fab" data-act="add">${I.add}Add Movie</button></div>`;
  const q = $('#q');
  q.addEventListener('input', () => {
    S.query = q.value;
    $('.search .clear').classList.toggle('hidden', !q.value);
    refreshList();
  });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); });
  requestAnimationFrame(() => window.scrollTo(0, S.scroll));
}

function cardHtml(m) {
  const meta = [m.year || 'Year —', fmtRuntime(m.runtime) || 'Runtime —', m.language].filter(Boolean).join(' · ');
  return `<div class="card" data-open="${esc(m.id)}">
    ${posterHtml(m.poster, 'poster', true)}
    <div class="body"><div class="t">${esc(m.title)}</div><div class="meta">${esc(meta)}</div>
      ${ratingPills(m, false)}
      <div class="genres">${esc((m.genres || []).join(' · '))}</div>
      <div class="flags"><span class="wife ${esc(m.wife)}">With wife: ${esc(m.wife)}</span>${dlFlag(m)}</div></div>
    <button class="icon-btn check ${m.watched ? 'on' : ''}" data-watch="${esc(m.id)}" aria-label="${m.watched ? 'Mark unwatched' : 'Mark watched'}">${m.watched ? I.check : I.circle}</button>
  </div>`;
}

function viewDetail(id) {
  const m = byId(id);
  if (!m) { app.innerHTML = topBar('Movie') + `<div class="empty">${S.loaded ? 'Movie not found.' : '<div class="spinner"></div>'}</div>`; return; }
  const line = (k, v) => `<div class="line"><span class="k">${k}</span><span class="v">${esc(v || '—')}</span></div>`;
  app.innerHTML = topBar('', `<button class="icon-btn" data-act="edit" data-id="${esc(m.id)}" aria-label="Edit">${I.edit}</button>`) + `
  <div class="detail">
    <div class="hero">${posterHtml(m.poster)}
      <div class="info"><h2>${esc(m.title)}</h2><div class="small">${esc(m.year || 'Year —')}${m.watched ? ' · ✓ Watched' : ''}</div>
      ${ratingPills(m, true)}</div></div>
    ${line('Runtime', fmtRuntime(m.runtime))}${line('Language', m.language)}${line('Watch with Wife', m.wife)}${m.wife === 'Yes' ? '' : `<div class="line"><span class="k">Why ${esc(m.wife)}</span><span class="v" id="wifeReason" data-id="${esc(m.id)}">${esc(wifeReason(m) || 'Checking…')}</span></div>`}${line('Genre', (m.genres || []).join(', '))}
    ${dlSection(m)}
    <div class="section"><h3>Storyline</h3><p>${esc(m.storyline || 'No storyline added.')}</p></div>
    <div class="actions">
      ${m.trailer ? `<a class="btn primary wide" href="${esc(m.trailer)}" target="_blank" rel="noopener">${I.play}Trailer</a>` : ''}
      <button class="btn" data-watch="${esc(m.id)}">${m.watched ? 'Mark Unwatched' : 'Mark Watched'}</button>
      <button class="btn" data-act="edit" data-id="${esc(m.id)}">${I.edit}Edit</button>
      <button class="btn danger wide" data-act="delete" data-id="${esc(m.id)}">Remove</button>
    </div></div>`;
  if (m.wife !== 'Yes' && !m.wifeReason) loadWifeReason(m);
}

function topBar(title, right = '') {
  return `<div class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${I.back}</button>
    <div class="title">${esc(title)}</div>${right}</div>`;
}

/* ----- Watch with Wife suggestion (your rules) ----- */
const WIFE_RULES = {
  // heavy nudity / sex / bloody gore -> No
  content: /\b(nudity|nude|sex scene|explicit sex|softcore|erotic|erotica|orgy|gore|gory|splatter|body horror|dismember\w*|cannibal\w*|torture|graphic violence|extreme violence|gruesome|bloodbath|decapitation)\b/,
  // plain "sex" and "blood" -> No, once harmless phrases such as "same-sex" or "blood brothers" are taken out
  sexBlood: /\b(sex|blood|bloody|bloodshed)\b/,
  harmless: /\b(same|opposite)[- ]sex\b|\bsex[- ]education\b|\bbad blood\b|\bblood[- ](brother|sister|relative|relation|tie|type|test|donation|donor)s?\b/g,
  // slow pace -> No (what is in the film decides, never its genre)
  slow: /\b(slow burn|slow-burn|slow cinema|slow paced|slow-paced|meditative|contemplative|minimalis\w*|art ?house|experimental film)\b/,
};
function suggestWife(d) {
  const meta = d.meta || {};
  const kw = (meta.keywords || []).concat(d.storyline && !meta.keywords ? d.storyline : []).join(' | ').toLowerCase().replace(WIFE_RULES.harmless, '');
  const hit = re => { const m = kw.match(re); return m && m[0]; };
  let w;
  if (meta.certification === 'NC-17') return { wife: 'No', why: 'Rated NC-17' };
  if ((w = hit(WIFE_RULES.content))) return { wife: 'No', why: `Content: ${w}` };
  if ((w = hit(WIFE_RULES.sexBlood))) return { wife: 'No', why: `Content: ${w}` };
  if ((w = hit(WIFE_RULES.slow))) return { wife: 'No', why: `Slow pace: ${w}` };
  // nothing bad is tagged: a mild age rating is a Yes, a strong or missing one is not sure. Genre is never used.
  const cert = String(meta.certification || '').toUpperCase();
  if (['G', 'PG', 'PG-13'].includes(cert)) return { wife: 'Yes', why: `Rated ${cert}, no bad scenes listed` };
  if (cert === 'R') return { wife: 'Maybe', why: 'Rated R, but the scenes are not listed' };
  return { wife: 'Maybe', why: meta.keywords ? 'Not sure: no details about the scenes' : 'Pick manually' };
}
// Why a saved movie is No or Maybe. The reason is in the Sheet; if it is empty, the rules are run again on the
// movie's TMDb details, which are remembered on this device for 30 days.
const wifeInfo = LS.get('rv_wifeinfo', {});
const wifeLoading = {};
const wifeInfoFresh = i => i && Date.now() - i.at < 30 * 864e5;
function wifeReason(m) {
  if (m.wifeReason) return m.wifeReason; // written in the Sheet
  const info = m.tmdbId ? wifeInfo[m.tmdbId] : { storyline: m.storyline };
  if (!info) return '';
  const sug = suggestWife(info);
  if (sug.wife === m.wife) return sug.why;
  return `Not from the app's rules. They suggest ${sug.wife}${sug.wife === 'Maybe' ? '' : ` (${sug.why})`}.`;
}
async function loadWifeReason(m) {
  const id = m.tmdbId;
  if (!id || wifeInfoFresh(wifeInfo[id]) || wifeLoading[id]) return;
  wifeLoading[id] = true;
  let failed = '';
  try {
    const d = (await api('lookup', { tmdbId: id })).draft;
    const { keywords, certification, budget, revenue, voteCount } = d.meta || {};
    wifeInfo[id] = { at: Date.now(), storyline: keywords ? '' : d.storyline,
      meta: { keywords, certification, budget, revenue, voteCount } };
    LS.set('rv_wifeinfo', wifeInfo);
  } catch (e) { failed = navigator.onLine ? 'Could not load the reason' : 'Go online to see the reason'; }
  delete wifeLoading[id];
  const el = $('#wifeReason'), now = byId(m.id);
  if (el && now && el.dataset.id === String(m.id)) el.textContent = wifeReason(now) || failed;
}
// movies typed in by hand: suggest from the storyline as it is filled in, until a choice is tapped
function suggestFromForm() {
  if (!S.draft || !S.draft._autoWife) return;
  const sug = suggestWife({ storyline: $('#f_storyline').value });
  S.draft.wife = sug.wife;
  document.querySelectorAll('#wifeSeg button').forEach(b => b.classList.toggle('on', b.dataset.setwife === sug.wife));
  $('#wifeWhy').textContent = sug.wife === 'Maybe' ? '' : `Suggested: ${sug.why}`;
}

/* ----- editor (add / review / edit) ----- */
function blankDraft() {
  return { id: '', tmdbId: null, imdbId: '', title: '', year: null, imdbRating: null, imdbUrl: '', popcornmeter: null,
    rtUrl: '', runtime: null, language: '', wife: 'Maybe', genres: [], storyline: '', poster: '', trailer: '', watched: false };
}
function viewEditor(mode) {
  const d = S.draft;
  if (!d) { app.innerHTML = topBar('') + '<div class="spinner"></div>'; return; }
  const titles = { new: 'Add Movie Manually', review: 'Review Movie', edit: 'Edit Movie' };
  const btn = { new: 'Add to Library', review: 'Add to Library', edit: 'Save Changes' };
  const f = (key, label, type = 'text', ph = '') => `<div class="field"><label for="f_${key}">${label}</label>
    <input id="f_${key}" data-k="${key}" type="${type === 'num' ? 'text' : type}" ${type === 'num' ? 'inputmode="decimal"' : ''} value="${esc(val(d[key]))}" placeholder="${esc(ph)}" autocomplete="off"></div>`;
  const existing = mode !== 'edit' && d.tmdbId ? S.movies.find(m => m.tmdbId === d.tmdbId) : null;
  app.innerHTML = topBar(titles[mode]) + `<div class="form" id="editor">
    ${existing ? `<div class="notice">This movie is already in your library.<button class="btn" data-open="${esc(existing.id)}">Open Existing Movie</button></div>` : ''}
    <div id="err"></div>
    <div style="display:flex;justify-content:center">${posterHtml(d.poster, 'preview')}</div>
    ${f('title', 'Title')}
    <div class="row2">${f('year', 'Year', 'num')}${f('runtime', 'Runtime (min)', 'num')}</div>
    <div class="row2">${f('imdbRating', 'IMDb', 'num')}${f('popcornmeter', 'Popcornmeter', 'num')}</div>
    ${f('language', 'Language')}
    <div class="field"><label>Watch with Wife</label><div class="seg" id="wifeSeg">
      ${['Yes', 'Maybe', 'No'].map(v => `<button type="button" class="${d.wife === v ? 'on' : ''}" data-setwife="${v}">${v}</button>`).join('')}</div>
      <div class="small" id="wifeWhy" style="margin:6px 4px 0">${d._wifeWhy ? `Suggested: ${esc(d._wifeWhy)}` : ''}</div></div>
    ${f('genres', 'Genres', 'text', 'Drama, Thriller')}
    <div class="field"><label for="f_storyline">Brief Storyline</label><textarea id="f_storyline" data-k="storyline">${esc(d.storyline)}</textarea></div>
    ${f('imdbUrl', 'IMDb URL', 'url')}${f('rtUrl', 'Rotten Tomatoes URL', 'url')}
    ${f('poster', 'Poster URL', 'url')}${f('trailer', 'Trailer URL', 'url')}
    <label class="checkline"><input type="checkbox" id="f_watched" ${d.watched ? 'checked' : ''}>Mark this title as already watched</label>
    <button class="btn primary" id="saveBtn" data-act="saveDraft" data-mode="${mode}">${btn[mode]}</button>
  </div>`;
  if (d._autoWife) $('#f_storyline').addEventListener('input', suggestFromForm);
}
function val(v) { return Array.isArray(v) ? v.join(', ') : (v === null || v === undefined ? '' : v); }
function readEditor() {
  const d = Object.assign({}, S.draft);
  document.querySelectorAll('#editor [data-k]').forEach(el => { d[el.dataset.k] = el.value.trim(); });
  d.watched = $('#f_watched').checked;
  d.genres = d.genres ? d.genres.split(/[,;/|]/).map(s => s.trim()).filter(Boolean) : [];
  const errs = [];
  const num = (k, label, int, min, max) => {
    if (d[k] === '' || d[k] === null) { d[k] = null; return; }
    const n = Number(String(d[k]).replace('%', '').replace(',', '.'));
    if (!isFinite(n) || n < min || n > max) { errs.push(`${label} looks wrong`); return; }
    d[k] = int ? Math.round(n) : Math.round(n * 10) / 10;
  };
  num('year', 'Year', true, 1870, 2100); num('runtime', 'Runtime', true, 1, 1000);
  num('imdbRating', 'IMDb', false, 0, 10); num('popcornmeter', 'Popcornmeter', true, 0, 100);
  if (!d.title) errs.push('Title is required');
  return { d, errs };
}

function viewAdd() {
  const r = S.addResults;
  app.innerHTML = topBar('Add Movie') + `
  <div class="search" style="margin-top:4px"><span class="lead">${I.search}</span>
    <input id="aq" type="search" placeholder="Movie title" value="${esc(S.addQuery)}" enterkeyhint="search" autocomplete="off">
    <button class="icon-btn clear ${S.addQuery ? '' : 'hidden'}" data-act="clearaq" aria-label="Clear search">${I.close}</button></div>
  <div style="display:flex;gap:10px;padding:0 16px 12px"><button class="btn primary" style="flex:1" data-act="doSearch">Search</button>
    <button class="btn" style="flex:1" data-act="manual">Add Movie Manually</button></div>
  <div class="results" id="results">${r === 'loading' ? '<div class="spinner"></div>' : !r ? '' : !r.length ? '<div class="empty">No matching movies found.</div>' :
    r.map(x => { const have = S.movies.find(m => m.tmdbId === x.tmdbId); return `<div class="result" data-review="${x.tmdbId}">
      ${posterHtml(x.poster)}<div style="min-width:0"><div class="t" style="font-weight:600">${esc(x.title)}</div>
      <div class="small">${esc(x.year || 'Release year unavailable')}${have ? ' · ✓ In your library' : ''}</div><div class="ov">${esc(x.overview)}</div></div></div>`; }).join('')}</div>`;
  const q = $('#aq');
  if (!r) q.focus();
  q.addEventListener('input', () => { S.addQuery = q.value; $('#app .clear').classList.toggle('hidden', !q.value); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { q.blur(); doSearch(); } });
}
async function doSearch() {
  const q = S.addQuery.trim(); if (!q) return;
  S.addResults = 'loading'; viewAdd();
  try { S.addResults = (await api('search', { query: q })).results; }
  catch (e) { S.addResults = null; toast('Movie search failed: ' + e.message); }
  if (route().name === 'add') viewAdd();
}

function viewSettings() {
  app.innerHTML = topBar('Settings') + `<div class="cards">
    <div class="scard"><h3>Data</h3>
      <div class="status"><span>Library</span><span>${S.movies.length} titles · Google Sheets</span></div>
      <button class="btn" data-act="pickCsv">Import CSV</button>
      <button class="btn" data-act="export">Export CSV</button>
      <input type="file" id="csvFile" accept=".csv,text/csv,text/plain" class="hidden"></div>
    <div class="scard"><h3>Connection</h3>
      <div class="status"><span>Status</span><span>${cfg.url ? 'Connected' : 'Not connected'}</span></div>
      <button class="btn" data-act="connect">${cfg.url ? 'Change connection' : 'Connect'}</button></div>
    <div class="small">This product uses the TMDB API but is not endorsed or certified by TMDB.</div>
  </div>`;
  $('#csvFile').onchange = onCsvPicked;
}

function viewImport() {
  const p = S.importPreview;
  if (!p) { go('#/settings'); return; }
  app.innerHTML = topBar('Import CSV') + `<div class="cards"><div class="scard">
    <div class="status"><span>Detected columns</span><span>${p.headers.length}</span></div>
    <div class="small">${esc(p.headers.join(', '))}</div>
    <div class="status"><span>Movies to import</span><span>${p.movies.length}</span></div>
    <div class="status"><span>Possible duplicates</span><span>${p.duplicates}</span></div>
    <div class="status"><span>Validation remarks</span><span>${p.issues.length}</span></div>
    ${p.issues.length ? `<div class="issues">${p.issues.map(i => `<div>Row ${i.row}: ${esc(i.msg)}</div>`).join('')}</div>` : ''}
    <div class="small">Movies already in your library are skipped.</div>
    <button class="btn primary" data-act="doImport" ${p.movies.length - p.duplicates > 0 ? '' : 'disabled'}>Import Reviewed Rows</button>
    <button class="btn" data-act="back">Cancel</button></div></div>`;
}

/* ---------- CSV ---------- */
function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = ''; if (row.some(x => x.trim())) rows.push(row); row = [];
    } else cell += c;
  }
  row.push(cell); if (row.some(x => x.trim())) rows.push(row);
  return rows;
}
const ALIASES = {
  title: ['title', 'movie', 'movie title', 'name'], tmdbId: ['tmdb id', 'tmdbid', 'tmdb'], imdbId: ['imdb id', 'imdbid'],
  year: ['year', 'release year', 'release'], imdbRating: ['imdb', 'imdb rating', 'imdb score'], imdbUrl: ['imdb url', 'imdb link'],
  popcornmeter: ['popcornmeter', 'popcorn meter', 'rt', 'rotten tomatoes', 'popcornmeter score'],
  rtUrl: ['popcornmeter url', 'rotten tomatoes url', 'rotten tomatoes link', 'rt url'],
  runtime: ['runtime', 'runtime minutes', 'duration'], language: ['language', 'original language'],
  wife: ['watch with wife', 'watch withwife', 'wife', 'watch with wife?'], genres: ['genre', 'genres'],
  storyline: ['brief storyline', 'storyline', 'overview', 'plot', 'brief story'],
  trailer: ['trailer', 'trailer url', 'youtube', 'youtube url'], poster: ['poster', 'poster url'],
  watched: ['watched', 'watched status', 'status'],
};
function buildImportPreview(text) {
  const rows = parseCsv(text);
  if (!rows.length) return { movies: [], issues: [{ row: 0, msg: 'The file is empty' }], duplicates: 0, headers: [] };
  const norm = h => h.trim().toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ');
  const headers = rows[0].map(h => h.trim());
  const idx = {};
  headers.forEach((h, i) => { const n = norm(h); for (const k in ALIASES) if (ALIASES[k].includes(n) && !(k in idx)) idx[k] = i; });
  const issues = [], movies = [], seen = new Map();
  let duplicates = 0;
  rows.slice(1).forEach((r, n) => {
    const rowNo = n + 2, g = k => (k in idx ? (r[idx[k]] || '').trim() : '');
    const title = g('title');
    if (!title) { issues.push({ row: rowNo, msg: 'Missing title' }); return; }
    const toNum = (k, label, int) => {
      const v = g(k).replace('%', ''); if (!v) return null;
      const x = Number(v); if (!isFinite(x)) { issues.push({ row: rowNo, msg: `Invalid ${label}: ${v}` }); return null; }
      return int ? Math.round(x) : x;
    };
    const wifeRaw = g('wife').toLowerCase();
    const m = {
      title, tmdbId: toNum('tmdbId', 'TMDb ID', true), imdbId: g('imdbId'), year: toNum('year', 'year', true),
      imdbRating: toNum('imdbRating', 'IMDb rating', false), imdbUrl: g('imdbUrl'), popcornmeter: toNum('popcornmeter', 'Popcornmeter', true),
      rtUrl: g('rtUrl'), runtime: toNum('runtime', 'runtime', true), language: g('language'),
      wife: wifeRaw === 'yes' ? 'Yes' : wifeRaw === 'no' ? 'No' : 'Maybe',
      genres: g('genres').split(/[,;/|]/).map(s => s.trim()).filter(Boolean), storyline: g('storyline'),
      poster: g('poster'), trailer: g('trailer'), watched: ['yes', 'true', '1', 'watched', 'y'].includes(g('watched').toLowerCase()),
    };
    const k = keyOf(title) + '|' + (m.year || '');
    if (seen.has(k)) { issues.push({ row: rowNo, msg: `Duplicate in file: ${title} (${m.year || 'year unknown'}). The later row will be used for import.` }); movies[seen.get(k)] = m; return; }
    const inLib = S.movies.some(x => (m.tmdbId && x.tmdbId === m.tmdbId) || (m.imdbId && x.imdbId === m.imdbId) ||
      (keyOf(x.title) === keyOf(title) && (!m.year || !x.year || m.year === x.year)));
    if (inLib) { duplicates++; issues.push({ row: rowNo, msg: `Already in library: ${title} (${m.year || 'year unknown'})` }); m._dup = true; }
    seen.set(k, movies.length); movies.push(m);
  });
  return { movies, issues, duplicates, headers };
}
const CSV_HEADERS = ['Title', 'Year', 'IMDb', 'IMDb URL', 'Popcornmeter', 'Rotten Tomatoes URL', 'Runtime', 'Language',
  'Watch with Wife', 'Genre', 'Brief Storyline', 'Poster URL', 'Trailer URL', 'Watched', 'TMDb ID', 'IMDb ID'];
function exportCsv() {
  const cell = v => '"' + String(v === null || v === undefined ? '' : v).replace(/"/g, '""') + '"';
  const lines = [CSV_HEADERS.map(cell).join(',')];
  sortMovies(S.movies).forEach(m => lines.push([m.title, m.year, m.imdbRating, m.imdbUrl, m.popcornmeter, m.rtUrl, m.runtime,
    m.language, m.wife, (m.genres || []).join('; '), m.storyline, m.poster, m.trailer, m.watched ? 'Yes' : 'No', m.tmdbId, m.imdbId].map(cell).join(',')));
  const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'movie-library.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(`Exported ${S.movies.length} titles`);
}

/* ---------- menus & dialogs ---------- */
function sheetMenu(title, items, current, onPick) {
  const el = document.createElement('div'); el.className = 'scrim';
  el.innerHTML = `<div class="sheet"><h4>${esc(title)}</h4>${items.map(([k, label]) => `<button data-k="${k}" class="${k === current ? 'on' : ''}">${esc(label)}${k === current ? '<span>✓</span>' : ''}</button>`).join('')}</div>`;
  el.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); el.remove(); if (b) onPick(b.dataset.k); });
  document.body.appendChild(el);
}
function confirmDialog(title, msg, okLabel) {
  return new Promise(res => {
    const el = document.createElement('div'); el.className = 'scrim';
    el.innerHTML = `<div class="dialog"><h3>${esc(title)}</h3><div class="small">${esc(msg)}</div>
      <div class="btns"><button class="btn" data-r="0">Cancel</button><button class="btn danger" data-r="1">${esc(okLabel)}</button></div></div>`;
    el.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b || e.target === el) { el.remove(); res(!!(b && b.dataset.r === '1')); } });
    document.body.appendChild(el);
  });
}
function connectDialog() {
  const el = document.createElement('div'); el.className = 'scrim';
  el.innerHTML = `<div class="dialog"><h3>Connect to your Sheet</h3>
    <div class="field" style="margin-top:10px"><label>Web app URL</label><input id="c_url" value="${esc(cfg.url)}" placeholder="https://script.google.com/macros/s/…/exec"></div>
    <div class="field" style="margin-top:10px"><label>Access token</label><input id="c_tok" value="${esc(cfg.token)}"></div>
    <div class="btns"><button class="btn" data-r="0">Cancel</button><button class="btn primary" data-r="1">Save</button></div></div>`;
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    if (b.dataset.r === '1') { setConnection($('#c_url').value.trim(), $('#c_tok').value.trim()); }
    el.remove();
  });
  document.body.appendChild(el);
}
function setConnection(url, token) {
  cfg.url = url; cfg.token = token; LS.set('rv_api', url); LS.set('rv_token', token);
  toast('Connected – loading your library'); sync();
}

/* ---------- actions ---------- */
async function toggleWatched(id) {
  const m = byId(id); if (!m) return;
  const prev = m.watched; m.watched = !prev; save(); render();
  toast(m.watched ? `Marked “${m.title}” as watched` : `Marked “${m.title}” as unwatched`);
  try { const j = await api('setWatched', { id, watched: m.watched }); Object.assign(m, j.movie); save(); }
  catch (e) { m.watched = prev; save(); render(); toast('Could not save: ' + e.message); }
}
async function saveDraft(mode) {
  const { d, errs } = readEditor();
  const errBox = $('#err');
  if (errs.length) { errBox.innerHTML = `<div class="notice err">${errs.map(esc).join('<br>')}</div>`; window.scrollTo(0, 0); return; }
  const btn = $('#saveBtn'); btn.disabled = true; btn.textContent = 'Saving…';
  try {
    const movie = Object.assign({}, d); delete movie.meta; delete movie._wifeWhy; delete movie._mode; delete movie._autoWife;
    // keep the reason with the pick, so the movie page can show it later
    if (mode === 'edit') { const old = byId(d.id); if (old && old.wife !== movie.wife) movie.wifeReason = 'You picked this'; }
    else if (mode === 'review' && !d._autoWife) { const sug = suggestWife(d); movie.wifeReason = sug.wife === movie.wife ? sug.why : 'You picked this'; }
    else { const sug = suggestWife({ storyline: movie.storyline }); movie.wifeReason = d._autoWife && sug.wife === movie.wife ? sug.why : 'You picked this'; }
    const j = await api('save', { movie });
    const i = S.movies.findIndex(m => m.id === j.movie.id);
    if (i >= 0) S.movies[i] = j.movie; else S.movies.push(j.movie);
    save(); S.draft = null; toast(mode === 'edit' ? 'Changes saved' : `Added “${j.movie.title}”`);
    if (mode === 'edit') back('#/movie/' + j.movie.id); else resetTo('#/movie/' + j.movie.id);
  } catch (e) {
    btn.disabled = false; btn.textContent = mode === 'edit' ? 'Save Changes' : 'Add to Library';
    const dup = /^DUPLICATE:(.+)$/.exec(e.message);
    errBox.innerHTML = dup ? `<div class="notice">This movie is already in your library.<button class="btn" data-open="${esc(dup[1])}">Open Existing Movie</button></div>`
      : `<div class="notice err">Unable to save movie: ${esc(e.message)}</div>`;
    window.scrollTo(0, 0);
  }
}
async function deleteMovie(id) {
  const m = byId(id); if (!m) return;
  if (!(await confirmDialog(`Remove ${m.title}?`, 'This permanently removes the movie from your library.', 'Delete'))) return;
  try { await api('delete', { id }); S.movies = S.movies.filter(x => x.id !== id); save(); toast('Removed'); resetTo('#/'); }
  catch (e) { toast('Could not remove: ' + e.message); }
}

/* ---------- routing ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [name, arg] = h.split('/');
  return { name: name || 'library', arg: arg ? decodeURIComponent(arg) : '' };
}
async function render() {
  const r = route();
  if (r.name !== 'library') document.title = 'Reel Vault';
  switch (r.name) {
    case 'library': return viewLibrary();
    case 'movie': return viewDetail(r.arg);
    case 'add': return viewAdd();
    case 'new': if (!S.draft || S.draft._mode !== 'new') S.draft = Object.assign(blankDraft(), { _mode: 'new', _autoWife: true }); return viewEditor('new');
    case 'review':
      if (!S.draft || S.draft._mode !== 'review' || String(S.draft.tmdbId) !== r.arg) {
        S.draft = null; viewEditor('review');
        try {
          const dr = (await api('lookup', { tmdbId: r.arg })).draft;
          const sug = suggestWife(dr);
          S.draft = Object.assign(dr, { wife: sug.wife, _wifeWhy: sug.why, _mode: 'review' });
        }
        catch (e) { toast('Lookup failed: ' + e.message); S.draft = Object.assign(blankDraft(), { tmdbId: Number(r.arg), _mode: 'review', _autoWife: true }); }
        if (route().name !== 'review') return;
      }
      return viewEditor('review');
    case 'edit': {
      const m = byId(r.arg);
      if (!S.draft || S.draft.id !== r.arg) S.draft = m ? Object.assign({}, m, { _mode: 'edit' }) : null;
      return viewEditor('edit');
    }
    case 'settings': return viewSettings();
    case 'import': return viewImport();
    default: go('#/');
  }
}
S.navDepth = 0;
window.addEventListener('hashchange', () => {
  if (pendingHash) {
    const h = pendingHash; pendingHash = null;
    if (route().name !== 'library') { pendingHash = h; location.replace('#/'); return; }
    if (h !== '#/') { S.navDepth = 1; go(h); return; }
  }
  const r = route();
  if (!['new', 'review', 'edit'].includes(r.name)) S.draft = null;
  window.scrollTo(0, 0);
  render();
});

/* ---------- event delegation ---------- */
app.addEventListener('click', async e => {
  const t = e.target.closest('[data-act],[data-open],[data-watch],[data-tab],[data-wife],[data-review],[data-setwife]');
  if (!t) return;
  if (t.dataset.watch) { e.stopPropagation(); return toggleWatched(t.dataset.watch); }
  if (t.dataset.open) { if (route().name === 'library') S.scroll = window.scrollY; S.navDepth++; return go('#/movie/' + encodeURIComponent(t.dataset.open)); }
  if (t.dataset.tab) { S.tab = t.dataset.tab; LS.set('rv_tab', S.tab); S.scroll = 0; return render(); }
  if (t.dataset.wife) {
    const v = t.dataset.wife;
    if (v === 'ALL') S.wife = [];
    else S.wife = S.wife.includes(v) ? S.wife.filter(x => x !== v) : S.wife.concat(v);
    if (S.wife.length === 3) S.wife = []; // all three = Any
    LS.set('rv_wife', S.wife); S.scroll = 0; return render();
  }
  if (t.dataset.review) { S.navDepth++; return go('#/review/' + t.dataset.review); }
  if (t.dataset.setwife) {
    S.draft.wife = t.dataset.setwife; S.draft._autoWife = false;
    document.querySelectorAll('#wifeSeg button').forEach(b => b.classList.toggle('on', b.dataset.setwife === S.draft.wife));
    return;
  }
  switch (t.dataset.act) {
    case 'back': return back();
    case 'settings': S.scroll = window.scrollY; S.navDepth++; return go('#/settings');
    case 'add': S.scroll = window.scrollY; S.addResults = null; S.addQuery = ''; S.navDepth++; return go('#/add');
    case 'clearq': S.query = ''; S.scroll = 0; render(); return $('#q').focus();
    case 'clearaq': S.addQuery = ''; S.addResults = null; return viewAdd();
    case 'sort': return sheetMenu('Sort', Object.entries(SORTS), S.sort, k => { S.sort = k; LS.set('rv_sort', k); S.scroll = 0; render(); });
    case 'random': {
      const pool = S.movies.filter(m => !m.watched);
      if (!pool.length) return toast('No unseen movies left');
      S.scroll = window.scrollY; S.navDepth++;
      return go('#/movie/' + encodeURIComponent(pool[Math.floor(Math.random() * pool.length)].id));
    }
    case 'edit': S.navDepth++; return go('#/edit/' + encodeURIComponent(t.dataset.id));
    case 'delete': return deleteMovie(t.dataset.id);
    case 'findMovie': return findMovie(t.dataset.id, t);
    case 'doSearch': return doSearch();
    case 'manual': S.draft = null; S.navDepth++; return go('#/new');
    case 'saveDraft': return saveDraft(t.dataset.mode);
    case 'pickCsv': return $('#csvFile').click();
    case 'export': return exportCsv();
    case 'connect': return connectDialog();
    case 'doImport': {
      const p = S.importPreview; t.disabled = true; t.textContent = 'Importing…';
      try {
        const j = await api('importRows', { movies: p.movies.filter(m => !m._dup) });
        toast(`Imported ${j.imported}${j.skipped ? `, skipped ${j.skipped}` : ''}`);
        S.importPreview = null; await sync(true); resetTo('#/');
      } catch (err) { toast('Import failed: ' + err.message); t.disabled = false; t.textContent = 'Import Reviewed Rows'; }
      return;
    }
  }
});
async function onCsvPicked(e) {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  try { S.importPreview = buildImportPreview(await file.text()); S.navDepth++; go('#/import'); }
  catch (err) { toast('Unable to read CSV'); }
}

/* ---------- boot ---------- */
(function boot() {
  // one-tap setup link: #setup=<base64 JSON {u,t}>
  const m = /setup=([^&]+)/.exec(location.hash);
  if (m) {
    try {
      const o = JSON.parse(atob(decodeURIComponent(m[1]).replace(/-/g, '+').replace(/_/g, '/')));
      cfg.url = o.u; cfg.token = o.t; LS.set('rv_api', o.u); LS.set('rv_token', o.t);
    } catch (e) { /* bad link */ }
    history.replaceState(null, '', location.pathname + '#/');
  }
  if (S.movies.length) S.loaded = true;
  render();
  sync(true);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && cfg.url) sync(true); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
