/** The Map table: the main game screen. The map fills the window; bars and the sidebar sit over it. */
import { useEffect, useState } from 'react';
import { economyView, MEN_PER_DIVISION } from '../../sim/economy';
import { governmentOf } from '../../sim/diplomacy';
import { enemiesOf } from '../../sim/war';
import { dateLabel } from '../../sim/world';
import { MapView } from '../map/MapView';
import { TERRAIN_COLOUR } from '../map/colours';
import { SPEED_MS, useGame, type MapMode, type Selection } from '../store';
import { money } from './EconomyPanels';
import { Sidebar } from './Sidebar';
import { Coach } from './Coach';
import { useUpdates } from '../updates';
import './maptable.css';
import { seat } from '../seat';

const GOVERNMENT = { democracy: 'Democracy', authoritarian: 'Authoritarian government', fascist: 'Fascist dictatorship', communist: 'Communist dictatorship' };
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** The panels on the rail. */
const RAIL: { label: string; d: string; open: Selection; key: string }[] = [
  { label: 'Production', d: 'M3 21V10l6 4v-4l6 4V4h6v17z', open: { kind: 'production' }, key: 'P' },
  { label: 'Research', d: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', open: { kind: 'research' }, key: 'T' },
  { label: 'Economy', d: 'M2 20h20M5 20V11M10 20V5M15 20v-7M20 20V8', open: { kind: 'economy' }, key: 'E' },
  { label: 'Forces', d: 'M3 15h18l-3 5H6zM7 15V9h5v6M12 11h5v4M9 9V5', open: { kind: 'forces' }, key: 'F' },
  { label: 'Diplomacy', d: 'M3 12h18M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18', open: { kind: 'diplomacy' }, key: 'D' },
  { label: 'Plan', d: 'M5 21V4h12l-3 4 3 4H5', open: { kind: 'plans' }, key: 'N' },
  { label: 'Home', d: 'M4 20v-7a8 8 0 0 1 16 0v7M4 20h16M9 20v-5h6v5M12 5V3', open: { kind: 'politics' }, key: 'W' },
];
const GEAR = 'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6M10.3 3h3.4l.5 2.4 1.7.9 2.3-.9 1.7 2.9-1.8 1.6v2.2l1.8 1.6-1.7 2.9-2.3-.9-1.7.9-.5 2.4h-3.4l-.5-2.4-1.7-.9-2.3.9-1.7-2.9 1.8-1.6v-2.2L4.1 8.3l1.7-2.9 2.3.9 1.7-.9z';
const RAIL_TITLE: Record<string, string> = { Forces: 'Navy and air force', Plan: 'National plan', Home: 'Home front: stability and war support', Diplomacy: 'Diplomacy: allies, promises, war and peace' };
const CODEX = 'M5 4h14v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12';
const Icon = ({ d }: { d: string }) => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
    <path d={d} />
  </svg>
);

function TopBar() {
  const w = useGame((s) => s.world)!;
  const running = useGame((s) => s.running);
  const speed = useGame((s) => s.speed);
  const { setRunning, setSpeed, select, tick } = useGame.getState();
  const me = seat(w);
  const mine = w.units.filter((u) => u.owner === me);
  const enemies = me ? enemiesOf(w, me) : [];
  const myBattles = w.battles.filter((b) => me && (b.attackers.includes(me) || b.defenders.includes(me))).length;
  const supply = avg(mine.map((u) => u.supply)) * 100;
  const e = me ? w.economies[me] : undefined;
  const v = me && e ? economyView(w, me) : undefined;
  const stats: { label: string; value: string; warn?: boolean; why?: string; open?: Selection }[] = [
    { label: 'Divisions', value: String(mine.length), why: `Average strength ${Math.round(avg(mine.map((u) => u.strength)))}%, organisation ${Math.round(avg(mine.map((u) => u.organisation)))}%` },
    { label: 'Supply', value: `${Math.round(supply)}%`, warn: supply < 80, why: 'Average supply reaching your divisions' },
    { label: 'Battles', value: String(myBattles), warn: myBattles > 0, open: { kind: 'reports' }, why: 'Battles your divisions are fighting now' },
  ];
  if (e && v) {
    const b = v.budget.balance;
    stats.push(
      { label: 'Treasury', value: money(e.treasury), warn: e.treasury <= 0 && b < 0, open: { kind: 'economy' }, why: `${b >= 0 ? 'Surplus' : 'Shortfall'} of ${money(Math.abs(b))} a month. Debt is ${Math.round(v.debtRatio * 100)}% of a year's output.` },
      { label: 'Balance', value: `${b >= 0 ? '+' : ''}${money(b)}`, warn: b < 0, open: { kind: 'economy' }, why: `Income ${money(v.budget.revenue)} a month, spending ${money(v.budget.spending)}` },
      { label: 'Inflation', value: `${e.inflation.toFixed(1)}%`, warn: e.inflation > 10, open: { kind: 'economy' }, why: `Prices are ${Math.round(e.priceLevel - 100)}% above January 1936. People expect ${e.expected.toFixed(1)}% a year.` },
      { label: 'Stability', value: String(Math.round(e.stability)), warn: e.stability < 50, open: { kind: 'politics' }, why: `Heading for ${Math.round(v.stabilityTarget)}. Below 50, strikes slow the factories.` },
      { label: 'War support', value: String(Math.round(e.warSupport)), warn: v.atWar && e.warSupport < 40, open: { kind: 'politics' }, why: `Heading for ${Math.round(v.warSupportTarget)}. It decides how far conscription and wartime taxes can go.` },
      { label: 'Factories', value: `${Math.floor(v.civ + 1e-9)} + ${Math.floor(v.mil + 1e-9)}`, warn: v.shortage > 0 || v.milFree > 0, open: { kind: 'production' }, why: `Civilian + military.${v.milFree ? ` ${v.milFree} military idle.` : ''}${v.shortage > 0 ? ` Shortage of consumer goods: ${Math.round(v.shortage * 100)}%.` : ''}` },
      { label: 'Tension', value: String(Math.round(w.diplomacy.tension)), warn: w.diplomacy.decisions.some((d) => d.country === me), open: { kind: 'diplomacy' }, why: `World tension, 0 to 100: how close Europe feels to a general war.${w.diplomacy.decisions.some((d) => d.country === me) ? ' A decision is waiting for you.' : ''}` },
      { label: 'Manpower', value: `${Math.round(e.manpower)}k`, warn: e.manpower < MEN_PER_DIVISION, open: { kind: 'production' }, why: `Thousands of men available: enough for ${Math.floor(e.manpower / MEN_PER_DIVISION)} new divisions` },
    );
  }
  return (
    <header className="mt-top">
      <button className="mt-country-btn" onClick={() => me && select({ kind: 'country', name: me })}>
        <span>{(me ?? 'Observer').toUpperCase()}</span>
        <small>
          {me ? GOVERNMENT[governmentOf(w, me)] : 'Watching'} · {enemies.length ? `at war with ${enemies.join(', ')}` : 'at peace'}
        </small>
      </button>
      <ul className="mt-stats">
        {stats.map((s) => (
          <li key={s.label}>
            <button onClick={() => s.open && select(s.open)} disabled={!s.open} title={s.why} aria-label={`${s.label}: ${s.value}${s.warn ? ' (needs attention)' : ''}. ${s.why ?? ''}`}>
              <span>{s.label}</span>
              <b className={s.warn ? 'warn' : ''}>
                {s.warn ? '! ' : ''}
                {s.value}
              </b>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-clock">
        <div className="mt-date" role="status" aria-live="off">
          <span>{dateLabel(w)}</span>
          <small className={running ? 'run' : ''}>{running ? 'RUNNING' : 'PAUSED'}</small>
        </div>
        <button className="mt-play" onClick={() => setRunning(!running)} aria-label={running ? 'Pause (Space)' : 'Resume (Space)'} title="Space">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            {running ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" /> : <path d="M8 5l11 7l-11 7z" />}
          </svg>
        </button>
        <button className="mt-play" onClick={tick} disabled={running} aria-label="Advance one day (full stop key)" title="One day ( . )">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 5l9 7l-9 7zM16 5h3v14h-3z" />
          </svg>
        </button>
        <div className="mt-speed" role="group" aria-label={`Speed ${speed} of 5`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setSpeed(n)} aria-label={`Speed ${n}`} aria-pressed={speed === n} className={n <= speed ? 'on' : ''} title={`Speed ${n} (Shift+${n})`}>
              <i style={{ height: 5 + n * 3 }} />
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

function Rail() {
  const { setOverlay, go, toggleMute, select } = useGame.getState();
  const muted = useGame((s) => s.muted);
  const update = useUpdates((s) => (s.status.kind === 'available' ? s.status.version : ''));
  const story = useGame((s) => s.world?.mode === 'story');
  const inLesson = useGame((s) => !!s.lesson);
  // A gold dot on a panel that is waiting for a decision: an idle research team, or no plan under way.
  const e = useGame((s) => {
    const me = seat(s.world);
    return me && s.world && !s.world.capitulated.includes(me) ? s.world.economies[me] : undefined;
  });
  const alerts: Record<string, string> = {};
  if (e) {
    const idle = e.research.slots.filter((x) => !x).length;
    if (idle) alerts.Research = idle === 1 ? 'a research team is idle' : `${idle} research teams are idle`;
    if (!e.plan.active) alerts.Plan = 'no plan is under way';
  }
  const waiting = useGame((s) => {
    const me = seat(s.world);
    return me && s.world ? s.world.diplomacy.decisions.filter((d) => d.country === me).length : 0;
  });
  if (waiting) alerts.Diplomacy = waiting === 1 ? 'a decision is waiting for you' : `${waiting} decisions are waiting for you`;
  return (
    <nav className="mt-rail" aria-label="Panels">
      {RAIL.map((r) => (
        <button key={r.label} data-tut={`rail-${r.label.toLowerCase()}`} onClick={() => select(r.open)} title={`${RAIL_TITLE[r.label] ?? r.label} (${r.key})`} className={alerts[r.label] ? 'alert' : ''} aria-label={`${RAIL_TITLE[r.label] ?? r.label}${alerts[r.label] ? `: ${alerts[r.label]}` : ''}`}>
          <Icon d={r.d} />
          <span>{r.label}</span>
        </button>
      ))}
      <button onClick={() => select({ kind: 'chronicle' })} title={story ? 'Chronicle: chapters and history cards (C)' : 'Standings (C)'}>
        <Icon d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7M9 8h3" />
        <span>{story ? 'Chronicle' : 'Standings'}</span>
      </button>
      <button onClick={() => select({ kind: 'reports' })} title="Battle reports (R)">
        <Icon d="M5 5l14 14M19 5L5 19M4 8l4-4M20 8l-4-4" />
        <span>Battles</span>
      </button>
      <button data-tut="rail-codex" onClick={() => setOverlay('codex')} title="Codex (X)">
        <Icon d={CODEX} />
        <span>Codex</span>
      </button>
      <div className="mt-rail-gap" />
      <button onClick={() => setOverlay('saves')} title="Save and load (S)">
        <Icon d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6" />
        <span>Save</span>
      </button>
      <button onClick={toggleMute} aria-pressed={!muted} title="Sound (M)">
        <Icon d={muted ? 'M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6' : 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11'} />
        <span>{muted ? 'Sound off' : 'Sound on'}</span>
      </button>
      <button onClick={() => setOverlay('settings')} title={update ? `Settings: version ${update} is ready to install` : 'Settings (⌘ ,)'} className={update ? 'alert' : ''} aria-label={update ? `Settings: version ${update} is ready to install` : 'Settings'}>
        <Icon d={GEAR} />
        <span>Settings</span>
      </button>
      <button onClick={() => go(inLesson ? 'lessons' : 'title')} title={inLesson ? 'Back to the lessons' : 'Main menu'}>
        <Icon d="M4 12l8-8l8 8M6 10v10h12V10" />
        <span>{inLesson ? 'Lessons' : 'Menu'}</span>
      </button>
    </nav>
  );
}

const MODES: { id: MapMode; label: string }[] = [
  { id: 'political', label: 'Political' },
  { id: 'terrain', label: 'Terrain' },
  { id: 'supply', label: 'Supply' },
  { id: 'diplomacy', label: 'Diplomacy' },
  { id: 'airsea', label: 'Air and sea' },
];

function Legend({ mode }: { mode: MapMode }) {
  const key = (colour: string, text: string, cls = '') => (
    <li key={text}>
      <i style={{ background: colour }} className={cls} />
      {text}
    </li>
  );
  if (mode === 'political') return null;
  return (
    <ul className="mt-legend" aria-label="Map key">
      {mode === 'terrain' && (Object.keys(TERRAIN_COLOUR) as (keyof typeof TERRAIN_COLOUR)[]).map((t) => key(TERRAIN_COLOUR[t], t))}
      {mode === 'supply' && [key('rgb(40,58,88)', 'feeds few divisions'), key('rgb(98,128,162)', 'feeds many'), key('rgb(158,126,74)', 'overcrowded'), key('', 'cut off from your depots', 'hatch-cut')]}
      {mode === 'airsea' && [key('', 'sea or sky you control', 'sea-own'), key('', 'contested', 'sea-contested'), key('', 'enemy sea', 'sea-enemy'), key('', 'enemy sky', 'hatch-war'), key('rgb(39,45,60)', 'nobody')]}
      {mode === 'diplomacy' && [key('rgb(60,94,156)', 'you'), key('rgb(58,128,104)', 'your allies'), key('rgb(96,104,66)', 'you guarantee it'), key('', 'at war with you', 'hatch-war'), key('rgb(104,62,84)', 'hostile (relations under -25)'), key('rgb(39,45,60)', 'others')]}
    </ul>
  );
}

function ModeBar() {
  const mode = useGame((s) => s.mapMode);
  const setMapMode = useGame((s) => s.setMapMode);
  return (
    <div className="mt-modes">
      <div role="group" aria-label="Map mode">
        {MODES.map((m) => (
          <button key={m.id} aria-pressed={mode === m.id} onClick={() => setMapMode(m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      <Legend mode={mode} />
    </div>
  );
}

function Ticker() {
  const news = useGame((s) => s.news);
  const w = useGame((s) => s.world)!;
  const { select, focusOn } = useGame.getState();
  const latest = [...news].reverse().slice(0, 6);
  const pauseOnAttack = useGame((s) => s.pauseOnAttack);
  return (
    <footer className="mt-ticker">
      <span className="mt-ticker-h">News</span>
      <div role="log" aria-live="polite" aria-label="News">
        {latest.length ? (
          latest.map((n) => (
            <button
              key={n.id}
              className={n.tone}
              onClick={() => {
                if (n.open) select(n.open);
                if (n.province !== undefined) focusOn(n.province);
              }}
            >
              <small>{dateLabel({ startDate: w.startDate, day: n.day }).replace(/ \d{4}$/, '')}</small> {n.tone === 'good' ? '▲ ' : n.tone === 'bad' ? '▼ ' : ''}
              {n.text}
            </button>
          ))
        ) : (
          <span className="mt-quiet">
            {w.wars.length ? 'No news since you opened this game. ' : 'Europe is at peace. '}Press D for Diplomacy, or click a country's name to see how it regards you and what you can do about it.
          </span>
        )}
      </div>
      <button className="mt-toggle" aria-pressed={pauseOnAttack} onClick={() => useGame.getState().togglePauseOnAttack()} title="Stop the clock when an enemy attacks one of your provinces">
        Pause when attacked: {pauseOnAttack ? 'on' : 'off'}
      </button>
    </footer>
  );
}

function Defeat() {
  const w = useGame((s) => s.world)!;
  const { go } = useGame.getState();
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="mt-defeat" role="alertdialog" aria-label="Your country has surrendered">
      <h2>{seat(w)} has surrendered</h2>
      <p>{w.diplomacy.conquered[seat(w) ?? ''] ? `Your country is now in the hands of ${w.diplomacy.conquered[seat(w) ?? '']}.` : 'Your enemies hold your country.'} Read the battle reports and the diplomatic news to see where it went wrong, then try again.</p>
      <div className="sb-actions">
        <button className="btn primary" onClick={() => go('title')} autoFocus>
          Main menu
        </button>
        <button className="btn" onClick={() => useGame.getState().select({ kind: 'reports' })}>
          Battle reports
        </button>
        <button className="btn" onClick={() => useGame.getState().setOverlay('report')}>
          End report
        </button>
        <button className="btn" onClick={() => useGame.getState().setOverlay('replay')}>
          War replay
        </button>
        <button className="btn" onClick={() => setOpen(false)}>
          Look at the map
        </button>
      </div>
    </div>
  );
}

export function MapTable() {
  const running = useGame((s) => s.running);
  const speed = useGame((s) => s.speed);
  const overlay = useGame((s) => s.overlay);
  const defeated = useGame((s) => s.defeated);
  const hasSelection = useGame((s) => !!s.selection);
  const inLesson = useGame((s) => !!s.lesson);

  // The clock: one day per tick. It stops while a panel such as the codex is open.
  useEffect(() => {
    if (!running || overlay) return;
    const timer = setInterval(() => useGame.getState().tick(), SPEED_MS[speed - 1]);
    return () => clearInterval(timer);
  }, [running, speed, overlay]);

  useEffect(() => {
    (document.querySelector('.mt-map') as HTMLElement | null)?.focus();
  }, []);

  return (
    <div className={`mt${hasSelection ? ' has-sidebar' : ''}`}>
      <MapView />
      <div className="mt-vignette" aria-hidden="true" />
      <TopBar />
      <Rail />
      <ModeBar />
      <Sidebar />
      <Ticker />
      {defeated && <Defeat />}
      {inLesson && <Coach />}
    </div>
  );
}
