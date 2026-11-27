import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, type Variants } from 'framer-motion';
import { flushSync } from 'react-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createAccount, type User } from './account';
import { demoCatalog, tmdbCatalog, openCatalog, DISCOVER_IDS, type Detail } from './catalog';
import { useStored, useLang } from './common';
import { Poster } from './Poster';
import { Icon } from './icons';
import { films as demoFilms, genreLabels, kindLabels, langLabels, countryLabels, dict, type OLang, type OCountry, type Film, type Genre } from './data';
import { applyFilter, toggleId, similar, duration, type Sort } from './logic';

const PROXY = (import.meta.env.VITE_CATALOG_URL as string | undefined) || '';
const account = createAccount();
const catalog = PROXY ? tmdbCatalog(PROXY) : import.meta.env.VITE_DEMO ? demoCatalog : openCatalog();

export default function App() {
  const [lang, setLang] = useLang('kadr');
  const t = dict[lang];
  const [saved, setSaved, ok] = useStored<string[]>('kadr:list', catalog.source === 'demo' ? ['5', '1'] : []);
  const [seen, setSeen] = useStored<string[]>('kadr:seen', []);
  const [ratings, setRatings] = useStored<Record<string, number>>('kadr:ratings', {})
  const [known, setKnown] = useStored<Record<string, Film>>('kadr:known', {});
  const [films, setFilms] = useState<Film[]>(catalog.source === 'demo' ? demoFilms : []);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(catalog.source === 'demo' ? 'ready' : 'loading');
  const [found, setFound] = useState<Film[] | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [trailerOn, setTrailerOn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [sync, setSync] = useState<'off' | 'ok' | 'error'>('off');
  const [authErr, setAuthErr] = useState(false);
  const live = catalog.source === 'live' && status !== 'failed';;
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState<Genre | 'all'>('all');
  const [sort, setSort] = useState<Sort>('rating');
  const [onlyList, setOnlyList] = useState(false);
  const [kind, setKind] = useState<'all' | 'film' | 'series'>('all');
  const [ol, setOl] = useState<OLang | ''>('');
  const [oc, setOc] = useState<OCountry | ''>('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [hero, setHero] = useState(0);
  const [curtain, setCurtain] = useState(true);
  const [from, setFrom] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => { const id = setTimeout(() => setCurtain(false), 2300); return () => clearTimeout(id); }, []);
  const spot = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); e.currentTarget.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); };
  const vt = (fn: () => void) => { const d = document as Document & { startViewTransition?: (cb: () => void) => unknown }; if (d.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) d.startViewTransition(() => { flushSync(fn); }); else fn(); };
  const srcEl = (id: string) => Array.from(document.querySelectorAll<HTMLElement>('[data-fid]')).filter(e => e.dataset.fid === id && e.getBoundingClientRect().height > 0).sort((a, b) => (b.classList.contains('on') ? 1 : 0) - (a.classList.contains('on') ? 1 : 0))[0];
  const openFrom = (id: string, el?: HTMLElement) => { const e = el?.closest<HTMLElement>('[data-fid]') ?? srcEl(id); if (e) e.style.viewTransitionName = 'film'; vt(() => { if (e) e.style.viewTransitionName = ''; setFrom(null); setOpenId(id); }); };
  const mx = useSpring(useMotionValue(0), { stiffness: 90, damping: 16 }); const my = useSpring(useMotionValue(0), { stiffness: 90, damping: 16 });
  const tiltY = useTransform(mx, [-1, 1], [-9, 9]); const tiltX = useTransform(my, [-1, 1], [5, -5]); const bgX = useTransform(mx, [-1, 1], [30, -30]); const bgY = useTransform(my, [-1, 1], [18, -18]);
  const stag: Variants = { hide: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.28 } } };
  const item: Variants = { hide: { opacity: 0, y: 26, filter: 'blur(8px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 220, damping: 22 } } };
  const closeFilm = () => { const id = openId; vt(() => { setOpenId(null); if (id) { const e = srcEl(id); if (e) { e.style.viewTransitionName = 'film'; setTimeout(() => { e.style.viewTransitionName = ''; }, 700); } } }); };

  useEffect(() => {
    let off = false;
    if (catalog.source === 'demo') return;
    setStatus('loading');
    catalog.trending(lang).then(r => { if (!off) { setFilms(r); setStatus('ready'); } }).catch(() => { if (!off) { setFilms(demoFilms); setStatus('failed'); } });
    return () => { off = true; };
  }, [lang]);
  useEffect(() => { if (catalog.origin === 'tmdb' && genre !== 'all' && genre !== 'other' && kind !== 'all' && !DISCOVER_IDS[kind === 'film' ? 'movie' : 'tv'][genre]) setGenre('all'); }, [kind, genre]);
  const [browsed, setBrowsed] = useState<Film[] | null>(null);
  useEffect(() => {
    if (!live || !catalog.discover || (genre === 'all' && kind === 'all' && !ol && !oc)) { setBrowsed(null); return; }
    let off = false;
    catalog.discover(kind, genre, lang, 1, { ol, oc }).then(r => { if (!off) setBrowsed(r); }).catch(() => { if (!off) setBrowsed(null); });
    return () => { off = true; };
  }, [genre, kind, lang, live, ol, oc]);
  useEffect(() => {
    if (!live || q.trim().length < 2) { setFound(null); return; }
    let off = false;
    const id = setTimeout(() => catalog.search(q.trim(), lang).then(r => { if (!off) setFound(r); }).catch(() => { if (!off) setFound([]); }), 350);
    return () => { off = true; clearTimeout(id); };
  }, [q, lang, live]);

  const featured = useMemo(() => { const byRating = [...films].sort((x, y) => y.rating - x.rating); const withArt = byRating.filter(x => x.img || x.backdrop); const pool = withArt.length >= 4 || catalog.source === 'live' && withArt.length ? withArt : byRating; const mix = [...pool.filter(x => x.kind === 'film').slice(0, 2), ...pool.filter(x => x.kind === 'series').slice(0, 2)]; return (mix.length >= 3 ? mix : pool).slice(0, 4); }, [films]);
  

  const savedFilms = saved.map(id => known[id] ?? demoFilms.find(x => x.id === id)).filter((x): x is Film => !!x);
  const pool = onlyList ? savedFilms : found ?? browsed ?? films;
  const list = applyFilter(pool, { q: live && !onlyList ? '' : q, kind, genre, sort, onlyList: false, lang }, saved);
  const f = featured[hero % Math.max(featured.length, 1)];
  const reel = useMemo(() => (onlyList ? [] : list.filter(x => x.img || x.backdrop).slice(0, 14)), [list, onlyList]);
  const [cf, setCf] = useState(0);
  const drag = useRef<number | null>(null);
  const go = (n: number) => setCf(c => Math.max(0, Math.min(reel.length - 1, c + n)));
  useEffect(() => { if (cf >= reel.length) setCf(0); }, [reel.length]);
  const cur = reel[Math.min(cf, Math.max(reel.length - 1, 0))];
  const open = [...pool, ...films, ...savedFilms].find(x => x.id === openId) || null;
  const toggleSaved = (x: Film) => {
    const had = saved.includes(x.id);
    setKnown(k => ({ ...k, [x.id]: x })); setSaved(toggleId(saved, x.id));
    if (account && user) (had ? account.remove(user.uid, x.id) : account.put(user.uid, x)).catch(() => setSync('error'));
  };
  useEffect(() => {
    if (!account) return;
    if (account.testSignIn) (window as unknown as Record<string, unknown>).__kadrTestSignIn = account.testSignIn;
    return account.onUser(u => { setUser(u); if (!u) setSync('off'); });
  }, []);
  useEffect(() => {
    if (!account || !user) return;
    let off: (() => void) | undefined; let gone = false;
    // Keep what was saved on this device before signing in, then follow the cloud list.
    Promise.all(saved.map(id => known[id] ?? demoFilms.find(x => x.id === id)).filter((x): x is Film => !!x).map(x => account.put(user.uid, x)))
      .catch(() => setSync('error'))
      .then(() => { if (gone) return; off = account.watchlist(user.uid, cloud => { setKnown(k => ({ ...Object.fromEntries(cloud.map(f => [f.id, f])), ...k })); setSaved(cloud.map(f => f.id)); setSync('ok'); }, () => setSync('error')); });
    return () => { gone = true; off?.(); };
  }, [user?.uid]);
  useEffect(() => {
    setDetail(null); setTrailerOn(false);
    if (!open || catalog.source === 'demo') return;
    let off = false;
    catalog.detail(open, lang).then(d => { if (!off) setDetail(d); }).catch(() => {});
    return () => { off = true; };
  }, [openId, lang]);
  const heroPick = (x: Film) => saved.includes(x.id);

  if (!f) return <div className="app">{curtain && <div className="curtain" aria-hidden="true"><i /><i /><b>{t.brand}</b></div>}<p className="note" role="status">{status === 'loading' ? t.loading : t.empty}</p></div>;
  const sim = open ? similar(open, 4, pool.length > 4 ? pool : films) : [];
  return (
    <div className="app">
      {curtain && <div className="curtain" aria-hidden="true"><i /><i /><b>{t.brand}</b></div>}
      <header className="nav">
        <b className="logo">{t.brand}<i>●</i></b>
        <div className="navr">
          <button className={!onlyList ? 'tab on' : 'tab'} onClick={() => { setOnlyList(false); setQ(''); }}>{t.home}</button>
          <button className={onlyList ? 'tab on' : 'tab'} onClick={() => { setOnlyList(true); setQ(''); }}>{t.myList} <span className="count">{saved.length}</span></button>
          {account && (user
            ? <button className="tab" onClick={() => account.signOut()} title={user.name}>{user.name.split(' ')[0]} · {t.signOut}</button>
            : <button className="tab" onClick={() => { setAuthErr(false); account.signIn().catch(() => setAuthErr(true)); }}>{t.signIn}</button>)}
          <button className="tab" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'EN' : 'ع'}</button>
        </div>
      </header>

      {!onlyList && reel.length > 0 && cur && (
        <section className="deck" style={{ ['--glow' as string]: cur.accent }}>
          <AnimatePresence mode="popLayout"><motion.div className="deckbg" key={cur.id} initial={{ opacity: 0, scale: 1.4 }} animate={{ opacity: 1, scale: 1.15 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} style={{ x: bgX, y: bgY }}><Poster film={cur} lang={lang} wide /></motion.div></AnimatePresence>
          <div className="stage" dir="ltr" tabIndex={0} aria-label={t.featured}
            onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'Enter') openFrom(cur.id); }}
            onPointerDown={e => { drag.current = e.clientX; }}
            onPointerUp={e => { if (drag.current !== null) { const dx = e.clientX - drag.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); drag.current = null; } }}
            onWheel={e => { if (Math.abs(e.deltaX) > 30) go(e.deltaX > 0 ? 1 : -1); }}
            onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); mx.set(((e.clientX - r.left) / r.width - .5) * 2); my.set(((e.clientY - r.top) / r.height - .5) * 2); }}
            onPointerLeave={() => { mx.set(0); my.set(0); }}>
            <motion.div className="tilt" style={{ rotateY: tiltY, rotateX: tiltX }}>{reel.map((x, i) => { const d = i - cf; if (Math.abs(d) > 4) return null; return (
              <button key={x.id} data-fid={x.id} className={d === 0 ? 'card on' : 'card'} aria-label={x.title[lang]} style={{ ['--d' as string]: d, ['--abs' as string]: Math.abs(d) }}
                onClick={e => (d === 0 ? openFrom(x.id, e.currentTarget) : setCf(i))}><Poster film={x} lang={lang} /><span className="floor" /></button>); })}</motion.div>
          </div>
          <motion.div className="info" key={'i' + cur.id} variants={stag} initial="hide" animate="show">
            <motion.small variants={item}>{String(cf + 1).padStart(2, '0')} / {String(reel.length).padStart(2, '0')} · {cur.kind === 'series' ? t.series : t.film}{cur.year ? ` · ${cur.year}` : ''}</motion.small>
            <h1>{cur.title[lang].split(" ").map((w, k) => <motion.span key={k} style={{ display: "inline-block", marginInlineEnd: ".28em" }} initial={{ opacity: 0, y: 40, rotateX: -80, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }} transition={{ delay: 0.15 + k * 0.08, type: "spring", stiffness: 180, damping: 18 }}>{w}</motion.span>)}</h1>
            <motion.p variants={item}>{cur.logline[lang]}</motion.p>
            <motion.div className="meta" variants={item}><span><Icon name="star" size={13} fill /> {cur.score?.text ?? cur.rating}</span>{duration(cur, lang) && <span>{duration(cur, lang)}</span>}{cur.genres.slice(0, 3).map(g => <span key={g}>{genreLabels[g][lang]}</span>)}</motion.div>
            <motion.div className="row" variants={item}>
              <button className="cta" onClick={e => openFrom(cur.id, e.currentTarget)}>{t.details}</button>
              <button onClick={() => toggleSaved(cur)}>{heroPick(cur) ? t.inList : <><Icon name="plus" /> {t.addList}</>}</button>
            </motion.div>
            <div className="pager"><button aria-label="prev" onClick={() => go(-1)}>‹</button><i><b style={{ width: ((cf + 1) / reel.length * 100) + '%' }} /></i><button aria-label="next" onClick={() => go(1)}>›</button></div>
          </motion.div>
        </section>
      )}

      {!ok && <div className="warn">{t.storage}</div>}
      {authErr && <div className="warn" role="alert">{t.authFailed}</div>}
      {sync === 'error' && <div className="warn" role="alert">{t.syncError}</div>}
      {sync === 'ok' && <div className="src live" role="status">{t.synced}</div>}
      <div className={live ? 'src live' : 'src'} role="status">{catalog.origin === 'open' ? t.openBadge : live ? t.liveBadge : t.demoBadge}{status === 'failed' && <> · {t.loadFailed}</>}{status === 'loading' && <> · {t.loading}</>}</div>

      <h2 className="now"><span className="hudn">{String(list.length).padStart(3, '0')}</span>{t.nowShowing}</h2>
      <div className="bar">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t.search} aria-label={t.search} />
        <select value={sort} onChange={e => setSort(e.target.value as Sort)} aria-label={t.sort}>
          <option value="rating">{t.byRating}</option><option value="year">{t.byYear}</option><option value="title">{t.byTitle}</option>
        </select>
      </div>
      {catalog.origin === 'tmdb' && <div className="origin" role="group" aria-label={lang === 'ar' ? 'اللغة والبلد' : 'Language and country'}>
        <label><span>{lang === 'ar' ? 'اللغة الأصلية' : 'Original language'}</span>
          <select value={ol} onChange={e => setOl(e.target.value as OLang | '')}><option value="">{lang === 'ar' ? 'الكل' : 'Any'}</option>{(Object.keys(langLabels) as OLang[]).map(k => <option key={k} value={k}>{langLabels[k][lang]}</option>)}</select></label>
        <label><span>{lang === 'ar' ? 'بلد الإنتاج' : 'Production country'}</span>
          <select value={oc} onChange={e => setOc(e.target.value as OCountry | '')}><option value="">{lang === 'ar' ? 'الكل' : 'Any'}</option>{(Object.keys(countryLabels) as OCountry[]).map(k => <option key={k} value={k}>{countryLabels[k][lang]}</option>)}</select></label>
        <button type="button" className={ol === 'ja' && genre === 'animation' ? 'on' : ''} title={lang === 'ar' ? 'اختصار تقريبي: أصل ياباني + رسوم متحركة' : 'Heuristic shortcut: Japanese original language + animation'} onClick={() => { setOl('ja'); setGenre('animation'); setKind('all'); }}>{lang === 'ar' ? 'أنمي (تقريبي)' : 'Anime (approx.)'}</button>
        {(ol || oc) && <button type="button" onClick={() => { setOl(''); setOc(''); }}>{lang === 'ar' ? 'مسح' : 'Clear'}</button>}
      </div>}
      <div className="chips kinds">{(Object.keys(kindLabels) as ('all' | 'film' | 'series')[]).map(k => <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{kindLabels[k][lang]}</button>)}</div>
      <div className="chips">{(Object.keys(genreLabels) as (Genre | 'all')[]).filter(g => !(catalog.origin === 'tmdb' && g === 'other') && !(catalog.origin !== 'tmdb' && (g === 'kids' || g === 'news')) && !(catalog.origin === 'tmdb' && g !== 'all' && kind !== 'all' && !DISCOVER_IDS[kind === 'film' ? 'movie' : 'tv'][g])).map(g => (
        <button key={g} className={genre === g ? 'on' : ''} onClick={() => setGenre(g)}>{genreLabels[g][lang]}</button>))}</div>

      {list.length === 0 ? (
        <div className="empty"><h3>{onlyList && !q && genre === 'all' ? t.emptyList : t.empty}</h3>
          <button onClick={() => { setQ(''); setGenre('all'); }}>{t.reset}</button></div>
      ) : (
        <div className="posters">{list.map((x, i) => (
          <button key={x.id} data-fid={x.id} className="poster" style={{ animationDelay: i * 40 + 'ms', ['--c' as string]: x.accent }} onClick={e => openFrom(x.id, e.currentTarget)}>
            <Poster film={x} lang={lang} />
            <em className="idx">{String(i + 1).padStart(2, '0')}</em>
            <i className="ring" style={{ ['--p' as string]: Math.min(100, x.rating * 10) }}><b>{x.rating ? x.rating.toFixed(1) : '–'}</b></i>
            <span className="badge">{saved.includes(x.id) && <Icon name="check" size={14} />}{seen.includes(x.id) && <Icon name="eye" size={14} />}</span>
            <div className="cap"><b>{x.title[lang]}</b><small>{x.year} · <Icon name="star" size={12} fill /> {x.score?.text ?? x.rating}</small></div>
          </button>))}</div>
      )}
      <p className="note">{catalog.origin === 'tmdb' ? 'This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.' : catalog.origin === 'open' ? t.openNote : t.note}</p>

      {open && (
        <motion.div className="overlay" onClick={closeFilm} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={open.title[lang]} onClick={e => e.stopPropagation()} style={{ ['--c' as string]: open.accent, ['--dx' as string]: (from?.x ?? 0) + 'px', ['--dy' as string]: (from?.y ?? 40) + 'px' }}>
            <button className="x" onClick={closeFilm} aria-label={t.close}>✕</button>
            <div className="cover" style={{ viewTransitionName: 'film' }}><Poster film={open} lang={lang} wide /></div>
            <motion.div className="inner" variants={stag} initial="hide" animate="show">
              <motion.h2 variants={item}>{open.title[lang]}</motion.h2>
              <motion.div className="meta" variants={item}><span><Icon name="star" size={13} fill /> {open.score?.text ?? open.rating}{open.score && <small className="srcname"> · {open.score.src}</small>}</span><span>{open.year}</span><span>{open.kind === 'series' ? t.series : t.film}</span>{duration(open, lang) && <span>{duration(open, lang)}</span>}</motion.div>
              <motion.p variants={item}>{open.logline[lang]}</motion.p>
              {(detail?.cast ?? open.cast).length > 0 && <motion.p className="cast" variants={item}><b>{t.cast}:</b> {(detail?.cast ?? open.cast).join(' · ')}</motion.p>}
              {detail?.trailerKey && (trailerOn
                ? <div className="trailer"><iframe title={t.trailer} src={`https://www.youtube-nocookie.com/embed/${detail.trailerKey}?autoplay=1`} allow="autoplay; encrypted-media; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
                : <div className="row"><button onClick={() => setTrailerOn(true)}>▶ {t.trailer}</button></div>)}
              {catalog.origin === 'tmdb' && detail && (
                <div className="prov"><motion.h4 variants={item}>{t.whereToWatch}</motion.h4>
                  {detail.providers.length ? <p>{detail.providers.map(p => p.name).join(' · ')}{detail.providerLink && <> · <a href={detail.providerLink} target="_blank" rel="noopener noreferrer">JustWatch</a></>}</p> : <p>{t.noProviders}</p>}
                  <small>{t.justwatch}</small></div>)}
              <div className="row">
                <button className="cta" onClick={() => toggleSaved(open)}>{saved.includes(open.id) ? t.inList : <><Icon name="plus" /> {t.addList}</>}</button>
                <button onClick={() => setSeen(toggleId(seen, open.id))}>{seen.includes(open.id) ? <><Icon name="check" /> {t.watched}</> : t.unwatched}</button>
              </div>
              <motion.div className="stars" variants={item} aria-label={t.myRating}>{[1, 2, 3, 4, 5].map(n => (
                <button key={n} className={(ratings[open.id] || 0) >= n ? 'on' : ''} aria-label={`${n}`} onClick={() => setRatings({ ...ratings, [open.id]: ratings[open.id] === n ? 0 : n })}><Icon name="star" size={24} fill={(ratings[open.id] || 0) >= n} /></button>))}</motion.div>
              {sim.length > 0 && <><motion.h4 variants={item}>{t.similar}</motion.h4>
              <motion.div className="mini" variants={item}>{sim.map(s => <button key={s.id} onClick={() => setOpenId(s.id)}><div className="minip"><Poster film={s} lang={lang} wide /></div><span>{s.title[lang]}</span></button>)}</motion.div></>}
            </motion.div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
