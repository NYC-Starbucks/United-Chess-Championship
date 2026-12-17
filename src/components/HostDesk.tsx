import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { LogIn, LogOut, RefreshCw, Save, Trash2, X } from 'lucide-react';
import {
  deleteNewsArticle,
  deleteVideoUpdate,
  saveFixture,
  saveLeagueConfig,
  saveNewsArticle,
  savePlayer,
  saveTeam,
  saveVideoUpdate,
  syncOfficial2027Season,
  updateRegistrationStatus,
} from '../lib/leagueService';
import { resolveFixtureBoardIds } from '../lib/ratings';
import { GoogleSheetsSyncPanel } from './GoogleSheetsSyncPanel';
import {
  Fixture,
  LeagueConfig,
  NewsArticle,
  NewsCategory,
  Player,
  Registration,
  Team,
  VideoCategory,
  VideoUpdate,
} from '../lib/types';

interface HostDeskProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  league: LeagueConfig;
  teams: Team[];
  players: Player[];
  fixtures: Fixture[];
  news: NewsArticle[];
  videos: VideoUpdate[];
  registrations: Registration[];
  computedRatings: Map<string, number>;
}

type DeskTab = 'fixtures' | 'honours' | 'squads' | 'media' | 'registrations';

export const HostDesk: React.FC<HostDeskProps> = ({
  open,
  onClose,
  user,
  isAdmin,
  onSignIn,
  onSignOut,
  league,
  teams,
  players,
  fixtures,
  news,
  videos,
  registrations,
  computedRatings,
}) => {
  const [tab, setTab] = useState<DeskTab>('fixtures');
  const [busyMsg, setBusyMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  // Fixtures editor state
  const [filterWeek, setFilterWeek] = useState<number>(league.currentWeek);
  const [editingFixtureId, setEditingFixtureId] = useState<string>('');
  const [draftFx, setDraftFx] = useState<Fixture | null>(null);

  // League settings draft
  const [draftLeague, setDraftLeague] = useState<LeagueConfig>(league);

  // News form
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsCategory>('Matchweek Review');
  const [newsWeek, setNewsWeek] = useState(league.currentWeek);
  const [newsSummary, setNewsSummary] = useState('');
  const [newsBody, setNewsBody] = useState('');
  const [newsAuthor, setNewsAuthor] = useState('Tournament Desk');

  // Video form
  const [vidTitle, setVidTitle] = useState('');
  const [vidCategory, setVidCategory] = useState<VideoCategory>('Weekly Review');
  const [vidWeek, setVidWeek] = useState(league.currentWeek);
  const [vidUrl, setVidUrl] = useState('');
  const [vidDuration, setVidDuration] = useState('');
  const [vidSummary, setVidSummary] = useState('');

  // Squads editor
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id ?? '');

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);
  const playersByTeam = useMemo(() => {
    const m = new Map<string, Player[]>();
    for (const p of players) {
      const list = m.get(p.teamId) ?? [];
      list.push(p);
      m.set(p.teamId, list);
    }
    for (const [tid, list] of m.entries()) {
      list.sort((a, b) => a.board - b.board || a.name.localeCompare(b.name, undefined, { numeric: true }));
      m.set(tid, list);
    }
    return m;
  }, [players]);

  if (!open) return null;

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setErrMsg('');
    setBusyMsg(label);
    try {
      await fn();
      setBusyMsg('');
    } catch (err) {
      setBusyMsg('');
      setErrMsg(err instanceof Error ? err.message : 'Operation failed.');
    }
  };

  const openFixtureEditor = (fx: Fixture) => {
    const resolved = resolveFixtureBoardIds(fx, playersByTeam);
    setEditingFixtureId(fx.id);
    setDraftFx({
      ...fx,
      homeBoard1Id: fx.homeBoard1Id || resolved.homeIds[0],
      homeBoard2Id: fx.homeBoard2Id || resolved.homeIds[1],
      homeBoard3Id: fx.homeBoard3Id || resolved.homeIds[2],
      awayBoard1Id: fx.awayBoard1Id || resolved.awayIds[0],
      awayBoard2Id: fx.awayBoard2Id || resolved.awayIds[1],
      awayBoard3Id: fx.awayBoard3Id || resolved.awayIds[2],
      homeBoard1Score: fx.homeBoard1Score ?? 0,
      homeBoard2Score: fx.homeBoard2Score ?? 0,
      homeBoard3Score: fx.homeBoard3Score ?? 0,
      awayBoard1Score: fx.awayBoard1Score ?? 0,
      awayBoard2Score: fx.awayBoard2Score ?? 0,
      awayBoard3Score: fx.awayBoard3Score ?? 0,
      board1GameUrl: fx.board1GameUrl ?? '',
      board2GameUrl: fx.board2GameUrl ?? '',
      board3GameUrl: fx.board3GameUrl ?? '',
    });
  };

  const applyShiftReserve = (side: 'home' | 'away', outBoard: 1 | 2 | 3) => {
    if (!draftFx) return;
    const tid = side === 'home' ? draftFx.homeTeamId : draftFx.awayTeamId;
    const roster = playersByTeam.get(tid) ?? [];
    const reserve = roster.find((p) => p.board === 4) ?? roster[3];
    const b2 = roster.find((p) => p.board === 2)?.id;
    const b3 = roster.find((p) => p.board === 3)?.id;
    if (!reserve) return;

    if (side === 'home') {
      if (outBoard === 1) {
        setDraftFx({
          ...draftFx,
          homeBoard1Id: b2 ?? draftFx.homeBoard2Id,
          homeBoard2Id: b3 ?? draftFx.homeBoard3Id,
          homeBoard3Id: reserve.id,
        });
      } else if (outBoard === 2) {
        setDraftFx({
          ...draftFx,
          homeBoard2Id: b3 ?? draftFx.homeBoard3Id,
          homeBoard3Id: reserve.id,
        });
      } else {
        setDraftFx({ ...draftFx, homeBoard3Id: reserve.id });
      }
    } else {
      if (outBoard === 1) {
        setDraftFx({
          ...draftFx,
          awayBoard1Id: b2 ?? draftFx.awayBoard2Id,
          awayBoard2Id: b3 ?? draftFx.awayBoard3Id,
          awayBoard3Id: reserve.id,
        });
      } else if (outBoard === 2) {
        setDraftFx({
          ...draftFx,
          awayBoard2Id: b3 ?? draftFx.awayBoard3Id,
          awayBoard3Id: reserve.id,
        });
      } else {
        setDraftFx({ ...draftFx, awayBoard3Id: reserve.id });
      }
    }
  };

  const calcDraftAvgRtg = (ids: Array<string | undefined>) => {
    const vals = ids
      .filter((id): id is string => Boolean(id))
      .map((id) => computedRatings.get(id) ?? 1500);
    return vals.length ? Math.round(vals.reduce((s, v) => s + v, 0) / vals.length) : 1500;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Desk Bar */}
        <div className="bg-[#060B14] text-white px-5 py-4 flex items-center justify-between gap-4 border-b border-slate-800">
          <div>
            <p className="text-xs font-semibold text-[#38BDF8]">Tournament Management</p>
            <h2 className="font-display text-lg font-bold">UCC 2027 Host Desk</h2>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300">
                <span>{user.email}</span>
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Host Desk"
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth / Admin Gate */}
        {!user || !isAdmin ? (
          <div className="p-10 text-center space-y-4">
            <h3 className="font-display text-xl font-bold text-[#0B1320]">
              Authorized Tournament Administrators Only
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Sign in with an authorized Tournament Management Google account to record 3-board match scores, rolling reserve substitutions, weekly honours, and YouTube reviews.
            </p>
            {!user ? (
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign in with Google</span>
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-mono text-rose-600">
                  Signed in as {user.email} — this account does not hold Host Desk permissions.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Switch Google Account
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Desk Navigation Tabs + Sync Button */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'fixtures', label: 'Fixtures & 3-Board Results' },
                    { id: 'honours', label: 'Weekly Honours & Settings' },
                    { id: 'squads', label: 'Teams & Squads' },
                    { id: 'media', label: 'News & YouTube' },
                    { id: 'registrations', label: `Registrations (${registrations.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      tab === t.id
                        ? 'bg-[#0B1320] text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0096C7]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  void runAction('Syncing 2027 Season to Firestore...', syncOfficial2027Season)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Publish / Reset 2027 Season</span>
              </button>
            </div>

            {(busyMsg || errMsg) && (
              <div
                className={`px-5 py-2 text-xs font-medium ${
                  errMsg ? 'bg-rose-50 text-rose-700' : 'bg-sky-50 text-[#0077B6]'
                }`}
              >
                {errMsg || busyMsg}
              </div>
            )}

            {/* Desk Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* TAB 1: FIXTURES & RESULTS */}
              {tab === 'fixtures' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-slate-600">Matchweek:</label>
                      <select
                        value={filterWeek}
                        onChange={(e) => setFilterWeek(Number(e.target.value))}
                        className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white"
                      >
                        {Array.from({ length: 14 }, (_, i) => i + 1).map((w) => (
                          <option key={w} value={w}>
                            Week {w}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {fixtures
                      .filter((f) => f.week === filterWeek)
                      .map((fx) => {
                        const h = teamMap.get(fx.homeTeamId);
                        const a = teamMap.get(fx.awayTeamId);
                        return (
                          <div
                            key={fx.id}
                            className="border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3"
                          >
                            <div>
                              <p className="text-xs font-semibold text-[#0077B6]">
                                {fx.status.toUpperCase()} · Week {fx.week}
                              </p>
                              <p className="font-display font-bold text-sm text-[#0B1320]">
                                {h?.name} vs {a?.name}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => openFixtureEditor(fx)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-[#0096C7] hover:text-white transition-colors cursor-pointer"
                            >
                              Edit Match
                            </button>
                          </div>
                        );
                      })}
                  </div>

                  {draftFx && editingFixtureId && (
                    <div className="border border-slate-300 rounded-xl p-5 bg-slate-50 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-display text-base font-bold text-[#0B1320]">
                          Editing {teamMap.get(draftFx.homeTeamId)?.name} vs{' '}
                          {teamMap.get(draftFx.awayTeamId)?.name}
                        </h3>
                        <div className="flex items-center gap-2 text-xs font-mono">
                          <span>
                            Home Rtg:{' '}
                            {calcDraftAvgRtg([
                              draftFx.homeBoard1Id,
                              draftFx.homeBoard2Id,
                              draftFx.homeBoard3Id,
                            ])}
                          </span>
                          <span>·</span>
                          <span>
                            Away Rtg:{' '}
                            {calcDraftAvgRtg([
                              draftFx.awayBoard1Id,
                              draftFx.awayBoard2Id,
                              draftFx.awayBoard3Id,
                            ])}
                          </span>
                        </div>
                      </div>

                      {/* Quick Reserve Shift-Up Controls */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-slate-600 mr-1">
                            Home Reserve Sub:
                          </span>
                          {([1, 2, 3] as const).map((b) => (
                            <button
                              key={b}
                              type="button"
                              onClick={() => applyShiftReserve('home', b)}
                              className="px-2 py-1 rounded bg-slate-100 hover:bg-[#0096C7] hover:text-white font-semibold cursor-pointer"
                            >
                              Sub B{b}
                            </button>
                          ))}
                        </div>
                        <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-slate-600 mr-1">
                            Away Reserve Sub:
                          </span>
                          {([1, 2, 3] as const).map((b) => (
                            <button
                              key={b}
                              type="button"
                              onClick={() => applyShiftReserve('away', b)}
                              className="px-2 py-1 rounded bg-slate-100 hover:bg-[#0096C7] hover:text-white font-semibold cursor-pointer"
                            >
                              Sub B{b}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 3 Boards Lineups & Scores */}
                      {[1, 2, 3].map((b) => {
                        const hRoster = playersByTeam.get(draftFx.homeTeamId) ?? [];
                        const aRoster = playersByTeam.get(draftFx.awayTeamId) ?? [];
                        const hIdKey = `homeBoard${b}Id` as keyof Fixture;
                        const aIdKey = `awayBoard${b}Id` as keyof Fixture;
                        const hScoreKey = `homeBoard${b}Score` as keyof Fixture;
                        const aScoreKey = `awayBoard${b}Score` as keyof Fixture;
                        const urlKey = `board${b}GameUrl` as keyof Fixture;

                        return (
                          <div
                            key={b}
                            className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white border border-slate-200 rounded-lg p-3 text-xs"
                          >
                            <span className="sm:col-span-1 font-bold text-[#0077B6]">B{b}</span>
                            <select
                              value={String(draftFx[hIdKey] ?? '')}
                              onChange={(e) =>
                                setDraftFx({ ...draftFx, [hIdKey]: e.target.value })
                              }
                              className="sm:col-span-3 px-2 py-1.5 border border-slate-200 rounded"
                            >
                              {hRoster.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} (Rtg {computedRatings.get(p.id) ?? p.rating})
                                </option>
                              ))}
                            </select>

                            <select
                              value={String(draftFx[hScoreKey] ?? 0)}
                              onChange={(e) => {
                                const hVal = Number(e.target.value);
                                setDraftFx({
                                  ...draftFx,
                                  [hScoreKey]: hVal,
                                  [aScoreKey]: Math.max(0, 1 - hVal),
                                });
                              }}
                              className="sm:col-span-2 px-2 py-1.5 border border-slate-200 rounded font-mono font-semibold"
                            >
                              <option value="1">1 – 0</option>
                              <option value="0.5">½ – ½</option>
                              <option value="0">0 – 1</option>
                            </select>

                            <select
                              value={String(draftFx[aIdKey] ?? '')}
                              onChange={(e) =>
                                setDraftFx({ ...draftFx, [aIdKey]: e.target.value })
                              }
                              className="sm:col-span-3 px-2 py-1.5 border border-slate-200 rounded"
                            >
                              {aRoster.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} (Rtg {computedRatings.get(p.id) ?? p.rating})
                                </option>
                              ))}
                            </select>

                            <span className="sm:col-span-3 text-right font-mono text-slate-500">
                              {Number(draftFx[hScoreKey] ?? 0)} : {Number(draftFx[aScoreKey] ?? 0)}
                            </span>

                            <div className="sm:col-span-12 flex items-center gap-2 pt-2 border-t border-slate-100">
                              <label className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                                B{b} Game Link:
                              </label>
                              <input
                                type="url"
                                value={String(draftFx[urlKey] ?? '')}
                                onChange={(e) =>
                                  setDraftFx({ ...draftFx, [urlKey]: e.target.value })
                                }
                                placeholder="https://www.chess.com/game/live/... or https://lichess.org/..."
                                className="flex-1 px-2.5 py-1 text-xs border border-slate-200 rounded bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0096C7]"
                              />
                            </div>
                          </div>
                        );
                      })}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-semibold text-slate-600">Status:</label>
                          <select
                            value={draftFx.status}
                            onChange={(e) =>
                              setDraftFx({
                                ...draftFx,
                                status: e.target.value as Fixture['status'],
                              })
                            }
                            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                          >
                            <option value="upcoming">Upcoming</option>
                            <option value="completed">Completed</option>
                            <option value="postponed">Postponed</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDraftFx(null)}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction('Saving fixture...', async () => {
                                await saveFixture(draftFx);
                                setDraftFx(null);
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] cursor-pointer"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Save Match Result</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: WEEKLY HONOURS & SETTINGS */}
              {tab === 'honours' && (
                <div className="space-y-4 max-w-2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Current Week
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={draftLeague.currentWeek}
                        onChange={(e) =>
                          setDraftLeague({
                            ...draftLeague,
                            currentWeek: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-end pb-2">
                      <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0B1320] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draftLeague.seasonStarted}
                          onChange={(e) =>
                            setDraftLeague({
                              ...draftLeague,
                              seasonStarted: e.target.checked,
                            })
                          }
                        />
                        <span>Season Underway (replaces Pre-Season Preparations eyebrow)</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Official YouTube Channel URL
                    </label>
                    <input
                      type="url"
                      value={draftLeague.youtubeChannelUrl ?? ''}
                      onChange={(e) =>
                        setDraftLeague({ ...draftLeague, youtubeChannelUrl: e.target.value })
                      }
                      placeholder="https://www.youtube.com/@..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        TOTW Board 1
                      </label>
                      <select
                        value={draftLeague.teamOfWeekBoard1Id ?? ''}
                        onChange={(e) =>
                          setDraftLeague({ ...draftLeague, teamOfWeekBoard1Id: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="">Pending</option>
                        {players.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        TOTW Board 2
                      </label>
                      <select
                        value={draftLeague.teamOfWeekBoard2Id ?? ''}
                        onChange={(e) =>
                          setDraftLeague({ ...draftLeague, teamOfWeekBoard2Id: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="">Pending</option>
                        {players.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        TOTW Board 3
                      </label>
                      <select
                        value={draftLeague.teamOfWeekBoard3Id ?? ''}
                        onChange={(e) =>
                          setDraftLeague({ ...draftLeague, teamOfWeekBoard3Id: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="">Pending</option>
                        {players.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Player of the Week
                    </label>
                    <select
                      value={draftLeague.playerOfWeekId ?? ''}
                      onChange={(e) =>
                        setDraftLeague({ ...draftLeague, playerOfWeekId: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="">Pending</option>
                      {players.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({teamMap.get(p.teamId)?.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Player of the Week Note
                    </label>
                    <input
                      type="text"
                      value={draftLeague.playerOfWeekNote ?? ''}
                      onChange={(e) =>
                        setDraftLeague({ ...draftLeague, playerOfWeekNote: e.target.value })
                      }
                      placeholder="Highlights or upset citation..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void runAction('Saving season settings...', () =>
                        saveLeagueConfig(draftLeague)
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Season Settings</span>
                  </button>
                </div>
              )}

              {/* TAB 3: TEAMS & SQUADS */}
              {tab === 'squads' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold text-slate-600">Select Club:</label>
                    <select
                      value={selectedTeamId}
                      onChange={(e) => setSelectedTeamId(e.target.value)}
                      className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-lg bg-white"
                    >
                      {teams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.shield} Shield)
                        </option>
                      ))}
                    </select>
                  </div>

                  {(() => {
                    const activeTeam = teamMap.get(selectedTeamId);
                    const roster = playersByTeam.get(selectedTeamId) ?? [];
                    if (!activeTeam) return null;

                    return (
                      <div className="space-y-3">
                        <div className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-display font-bold text-[#0B1320]">
                              {activeTeam.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {activeTeam.shield} Shield · {activeTeam.shortCode}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction('Saving team...', () => saveTeam(activeTeam))
                            }
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-[#0096C7] hover:text-white cursor-pointer"
                          >
                            Verify Team Sync
                          </button>
                        </div>

                        {roster.map((p) => (
                          <SquadPlayerRow
                            key={p.id}
                            player={p}
                            onSave={(updated) =>
                              void runAction(`Saving ${updated.name}...`, () =>
                                savePlayer(updated)
                              )
                            }
                          />
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* TAB 4: NEWS & YOUTUBE */}
              {tab === 'media' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Publish News */}
                  <div className="space-y-3 border border-slate-200 rounded-xl p-4">
                    <h3 className="font-display text-base font-bold text-[#0B1320]">
                      Publish News Dispatch
                    </h3>
                    <input
                      type="text"
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder="Headline"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={newsCategory}
                        onChange={(e) => setNewsCategory(e.target.value as NewsCategory)}
                        className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="Matchweek Review">Matchweek Review</option>
                        <option value="Official Notice">Official Notice</option>
                        <option value="Player Spotlight">Player Spotlight</option>
                        <option value="Knockout Watch">Knockout Watch</option>
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={newsWeek}
                        onChange={(e) => setNewsWeek(Number(e.target.value))}
                        placeholder="Week"
                        className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                      />
                    </div>
                    <input
                      type="text"
                      value={newsAuthor}
                      onChange={(e) => setNewsAuthor(e.target.value)}
                      placeholder="Author"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newsSummary}
                      onChange={(e) => setNewsSummary(e.target.value)}
                      placeholder="Short summary"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={3}
                      value={newsBody}
                      onChange={(e) => setNewsBody(e.target.value)}
                      placeholder="Full article text..."
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void runAction('Publishing article...', async () => {
                          await saveNewsArticle({
                            id: `news-${Date.now()}`,
                            title: newsTitle,
                            category: newsCategory,
                            week: newsWeek,
                            summary: newsSummary,
                            body: newsBody,
                            authorName: newsAuthor,
                            publishedDate: new Date().toISOString().slice(0, 10),
                            featured: false,
                          });
                          setNewsTitle('');
                          setNewsSummary('');
                          setNewsBody('');
                        })
                      }
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0096C7] text-white cursor-pointer"
                    >
                      Publish Dispatch
                    </button>

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      {news.map((n) => (
                        <div key={n.id} className="flex items-center justify-between text-xs">
                          <span className="truncate font-medium text-slate-700">{n.title}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction('Deleting article...', () => deleteNewsArticle(n.id))
                            }
                            className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Publish YouTube Video */}
                  <div className="space-y-3 border border-slate-200 rounded-xl p-4">
                    <h3 className="font-display text-base font-bold text-[#0B1320]">
                      Add Weekly YouTube Video
                    </h3>
                    <input
                      type="text"
                      value={vidTitle}
                      onChange={(e) => setVidTitle(e.target.value)}
                      placeholder="Video title"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={vidCategory}
                        onChange={(e) => setVidCategory(e.target.value as VideoCategory)}
                        className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="Weekly Review">Weekly Review</option>
                        <option value="Match Highlights">Match Highlights</option>
                        <option value="Rating & TPR Breakdown">Rating &amp; TPR Breakdown</option>
                        <option value="Tournament Preview">Tournament Preview</option>
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={vidWeek}
                        onChange={(e) => setVidWeek(Number(e.target.value))}
                        placeholder="Week"
                        className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                      />
                    </div>
                    <input
                      type="url"
                      value={vidUrl}
                      onChange={(e) => setVidUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={vidDuration}
                      onChange={(e) => setVidDuration(e.target.value)}
                      placeholder="Duration (e.g., 14:20)"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={vidSummary}
                      onChange={(e) => setVidSummary(e.target.value)}
                      placeholder="Episode summary"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void runAction('Adding YouTube video...', async () => {
                          await saveVideoUpdate({
                            id: `vid-${Date.now()}`,
                            title: vidTitle,
                            week: vidWeek,
                            category: vidCategory,
                            youtubeUrl: vidUrl,
                            duration: vidDuration,
                            summary: vidSummary,
                            publishedDate: new Date().toISOString().slice(0, 10),
                          });
                          setVidTitle('');
                          setVidUrl('');
                          setVidDuration('');
                          setVidSummary('');
                        })
                      }
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0096C7] text-white cursor-pointer"
                    >
                      Add Video Link
                    </button>

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      {videos.map((v) => (
                        <div key={v.id} className="flex items-center justify-between text-xs">
                          <span className="truncate font-medium text-slate-700">{v.title}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction('Deleting video...', () => deleteVideoUpdate(v.id))
                            }
                            className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: REGISTRATIONS */}
              {tab === 'registrations' && (
                <div className="space-y-4">
                  <GoogleSheetsSyncPanel registrations={registrations} />
                  {registrations.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-8">
                      No pending or reviewed registrations yet.
                    </p>
                  ) : (
                    registrations.map((reg) => (
                      <div
                        key={reg.id}
                        className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 text-xs">
                          <p className="font-display text-sm font-bold text-[#0B1320]">
                            {reg.applicantName}{' '}
                            {reg.teamName ? `· Team: ${reg.teamName}` : ''}
                          </p>
                          <p className="text-slate-600">
                            {reg.mainPlatform ? `Main: ${reg.mainPlatform} · ` : ''}
                            {reg.platformHandle}
                          </p>
                          {reg.playedIn2026 && (
                            <p className="text-slate-600">
                              Played 2026: {reg.playedIn2026}
                              {reg.teamPreference2026 ? ` · ${reg.teamPreference2026}` : ''}
                            </p>
                          )}
                          <p className="text-slate-500">
                            {reg.contactPhone ? `WhatsApp: ${reg.contactPhone} · ` : ''}{reg.contactEmail}
                          </p>
                          {reg.suggestions && (
                            <p className="text-slate-500 italic">
                              Suggestion: {reg.suggestions}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {(['pending', 'reviewed', 'approved'] as const).map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() =>
                                void runAction('Updating registration...', () =>
                                  updateRegistrationStatus(reg.id, status)
                                )
                              }
                              className={`px-2.5 py-1 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                                reg.status === status
                                  ? 'bg-[#0096C7] text-white'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const SquadPlayerRow: React.FC<{
  player: Player;
  onSave: (player: Player) => void;
}> = ({ player, onSave }) => {
  const [name, setName] = useState(player.name);
  const [board, setBoard] = useState<Player['board']>(player.board);
  const [rating, setRating] = useState(player.initialRating);

  return (
    <div className="border border-slate-200 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="sm:col-span-5 px-2.5 py-1.5 border border-slate-200 rounded-lg font-semibold"
      />
      <select
        value={board}
        onChange={(e) => setBoard(Number(e.target.value) as Player['board'])}
        className="sm:col-span-3 px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
      >
        <option value={1}>Board 1</option>
        <option value={2}>Board 2</option>
        <option value={3}>Board 3</option>
        <option value={4}>Reserve</option>
      </select>
      <input
        type="number"
        min={400}
        max={3500}
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
        className="sm:col-span-2 px-2.5 py-1.5 border border-slate-200 rounded-lg font-mono"
      />
      <button
        type="button"
        onClick={() =>
          onSave({
            ...player,
            name,
            board,
            initialRating: rating,
            rating,
          })
        }
        className="sm:col-span-2 px-3 py-1.5 font-semibold rounded-lg bg-[#0B1320] text-white hover:bg-[#0096C7] cursor-pointer"
      >
        Save
      </button>
    </div>
  );
};
