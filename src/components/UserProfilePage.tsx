import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  LogIn,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import {
  computePlayerProfile,
  formatPoints,
  formatSigned,
  SeasonComputationResult,
} from '../lib/ratings';
import { Fixture, Player, Registration, Team } from '../lib/types';
import {
  getPreferredDisplayName,
  isNotApplicableHandle,
  isValidChessGameUrl,
} from '../lib/validation';
import { TeamCrest } from './TeamCrest';

interface UserProfilePageProps {
  user: User | null;
  registrations: Registration[];
  teams: Team[];
  players: Player[];
  fixtures: Fixture[];
  metrics: SeasonComputationResult;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onBack: () => void;
  onOpenRegister: () => void;
  onSelectTeam: (team: Team, scope: 'overall' | 'shield') => void;
  onSelectPlayer: (player: Player) => void;
  onSelectFixture: (fixture: Fixture) => void;
}

const BOARD_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Board 1',
  2: 'Board 2',
  3: 'Board 3',
  4: 'Reserve',
};

export const UserProfilePage: React.FC<UserProfilePageProps> = ({
  user,
  registrations,
  teams,
  players,
  fixtures,
  metrics,
  onSignIn,
  onSignOut,
  onBack,
  onOpenRegister,
  onSelectTeam,
  onSelectPlayer,
  onSelectFixture,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Latest registration owned by this user
  const myRegs = user
    ? registrations.filter((r) => r.ownerUid === user.uid)
    : [];
  const latestReg = myRegs.length > 0 ? myRegs[myRegs.length - 1] : null;

  // Match signed-in player against active 2027 roster by handle or name
  const matchedPlayer = (() => {
    if (!user) return undefined;
    const candidates = new Set(
      [
        !isNotApplicableHandle(latestReg?.chessComUsername)
          ? latestReg?.chessComUsername
          : undefined,
        !isNotApplicableHandle(latestReg?.lichessUsername)
          ? latestReg?.lichessUsername
          : undefined,
        latestReg?.applicantName,
        user.displayName,
      ]
        .filter((v): v is string => Boolean(v && v.trim()))
        .map((v) => v.trim().toLowerCase())
    );
    if (candidates.size === 0) return undefined;
    return players.find((p) => {
      const nameLow = p.name.trim().toLowerCase();
      const handleLow = (p.handle || '').trim().toLowerCase();
      return candidates.has(nameLow) || (handleLow && candidates.has(handleLow));
    });
  })();

  const playerProfile = matchedPlayer
    ? computePlayerProfile(matchedPlayer.id, teams, players, fixtures, metrics)
    : null;

  const fixtureMap = new Map(fixtures.map((f) => [f.id, f]));

  const displayName = getPreferredDisplayName(
    latestReg,
    user?.displayName,
    user?.email
  );
  const formFullName =
    [latestReg?.firstName, latestReg?.surname].filter(Boolean).join(' ').trim() ||
    latestReg?.applicantName?.trim() ||
    '';
  const assignedTeam =
    playerProfile?.rankingRow.team ||
    (latestReg?.teamName
      ? teams.find(
          (t) => t.name.toLowerCase() === latestReg.teamName!.trim().toLowerCase()
        )
      : undefined);
  const resolvedTeamLabel =
    playerProfile?.rankingRow.team?.name ||
    (latestReg?.teamName && latestReg.teamName !== 'Any'
      ? latestReg.teamName
      : 'Pending Assignment');

  return (
    <div className="pb-16">
      {/* Dark Profile Banner */}
      <section className="bg-[#060B14] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Championship</span>
            </button>

            {user && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0B1320] border border-slate-700 text-slate-200 hover:border-rose-400 hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>

          {!user ? (
            <div className="mt-8 text-center py-6 space-y-4">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Player Profile
              </h1>
              <p className="text-sm text-slate-300 max-w-md mx-auto">
                Sign in with your Google account to view your 2027 registration, team assignment, Elo rating, TPR, and game log.
              </p>
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign in with Google</span>
              </button>
            </div>
          ) : (
            <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4 sm:gap-5">
                {user.photoURL && !avatarFailed ? (
                  <img
                    src={user.photoURL}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[#38BDF8] bg-[#0B1320] shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#0B1320] border-2 border-[#38BDF8] flex items-center justify-center text-[#38BDF8] shrink-0">
                    <UserIcon className="w-8 h-8" />
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#38BDF8]">
                    <span>2027 Championship Profile</span>
                    {latestReg && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">Entry: {latestReg.status}</span>
                      </>
                    )}
                  </div>
                  <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                    {displayName}
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-slate-300">
                    {formFullName ? `${formFullName} · ${user.email}` : user.email}
                  </p>
                  {latestReg && (
                    <p className="mt-0.5 text-xs text-slate-400">
                      {latestReg.mainPlatform ? `Main: ${latestReg.mainPlatform}` : ''}
                      {latestReg.chessComUsername &&
                        `${latestReg.mainPlatform ? ' · ' : ''}Chess.com: ${latestReg.chessComUsername}`}
                      {latestReg.lichessUsername &&
                        ` · Lichess: ${latestReg.lichessUsername}`}
                    </p>
                  )}
                </div>
              </div>

              {!latestReg ? (
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-[#00B4D8] text-[#060B14] hover:bg-[#38BDF8] transition-colors self-start lg:self-auto cursor-pointer"
                >
                  <span>Complete 2027 Registration</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : assignedTeam ? (
                <button
                  type="button"
                  onClick={() => onSelectTeam(assignedTeam, 'overall')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#0B1320] border border-slate-700 text-white hover:border-[#38BDF8] transition-colors self-start lg:self-auto cursor-pointer"
                >
                  <TeamCrest team={assignedTeam} size="xs" />
                  <span>Team: {assignedTeam.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8]" />
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#0B1320] border border-slate-700 text-white self-start lg:self-auto">
                  <span>Team: {resolvedTeamLabel}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {user && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 space-y-8">
          {/* Registration Summary Card */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                {latestReg ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                )}
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1320]">
                    2027 Entry &amp; Platform Details
                  </h2>
                  <p className="text-xs text-slate-500">
                    {latestReg
                      ? `Registration status: ${latestReg.status.toUpperCase()}`
                      : 'You have not submitted a 2027 registration entry yet.'}
                  </p>
                </div>
              </div>

              {!latestReg && (
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] transition-colors cursor-pointer"
                >
                  Register for 2027
                </button>
              )}
            </div>

            {latestReg && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5">
                  <p className="text-slate-500">Name &amp; Surname</p>
                  <p className="mt-1 font-semibold text-sm text-[#0B1320]">
                    {latestReg.applicantName}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5">
                  <p className="text-slate-500">
                    {latestReg.mainPlatform ? `Main Account (${latestReg.mainPlatform})` : 'Chess.com / Lichess'}
                  </p>
                  <p className="mt-1 font-semibold text-sm text-[#0B1320] break-words">
                    {latestReg.platformHandle}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5">
                  <p className="text-slate-500">WhatsApp &amp; 2026 Season</p>
                  <p className="mt-1 font-semibold text-sm text-[#0B1320]">
                    {latestReg.contactPhone || '—'}
                    {latestReg.playedIn2026
                      ? ` · 2026: ${latestReg.playedIn2026}${
                          latestReg.teamPreference2026
                            ? ` (${latestReg.teamPreference2026})`
                            : ''
                        }`
                      : ''}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5">
                  <p className="text-slate-500">Team</p>
                  <p className="mt-1 font-semibold text-sm text-[#0B1320]">
                    {playerProfile?.rankingRow.team
                      ? `${playerProfile.rankingRow.team.name} (${BOARD_LABELS[playerProfile.rankingRow.player.board]})`
                      : resolvedTeamLabel}
                  </p>
                </div>
                {latestReg.suggestions && (
                  <div className="sm:col-span-2 lg:col-span-4 rounded-lg bg-slate-50 border border-slate-200/80 p-3.5">
                    <p className="text-slate-500">Your Tournament Suggestion</p>
                    <p className="mt-1 text-slate-700">{latestReg.suggestions}</p>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Competitive Metrics & Game Log (when matched to an active 2027 squad slot) */}
          {playerProfile ? (
            <>
              <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {[
                  {
                    label: 'Overall Rank',
                    value: `#${playerProfile.rankIndex + 1}`,
                    accent: false,
                  },
                  {
                    label: 'UCC Rapid Rtg',
                    value: `${playerProfile.rankingRow.rating}${
                      playerProfile.rankingRow.ratingDelta !== 0
                        ? ` (${formatSigned(playerProfile.rankingRow.ratingDelta)})`
                        : ''
                    }`,
                    accent: true,
                  },
                  {
                    label: 'TPR',
                    value:
                      playerProfile.rankingRow.tpr !== null
                        ? String(playerProfile.rankingRow.tpr)
                        : '—',
                    accent: false,
                  },
                  {
                    label: 'Total Points',
                    value: formatPoints(playerProfile.rankingRow.points),
                    accent: false,
                  },
                  {
                    label: 'Record (W-D-L)',
                    value: `${playerProfile.rankingRow.won}-${playerProfile.rankingRow.drawn}-${playerProfile.rankingRow.lost}`,
                    accent: false,
                  },
                  {
                    label: 'Games Played',
                    value: String(playerProfile.rankingRow.played),
                    accent: false,
                  },
                  {
                    label: 'PD (W − L)',
                    value: formatSigned(playerProfile.rankingRow.pointDiff),
                    accent: false,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl bg-white border border-slate-200 px-3.5 py-3 shadow-xs"
                  >
                    <p className="text-[11px] text-slate-500">{kpi.label}</p>
                    <p
                      className={`mt-1 font-mono tabular-nums text-base sm:text-lg font-bold ${
                        kpi.accent ? 'text-[#0077B6]' : 'text-[#0B1320]'
                      }`}
                    >
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </section>

              <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-[#0077B6]" />
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#0B1320]">
                        2027 Game Log &amp; Elo Progression (K = 20)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Starting rating {playerProfile.rankingRow.player.initialRating} ·{' '}
                        {playerProfile.rankingRow.team?.name} ·{' '}
                        {BOARD_LABELS[playerProfile.rankingRow.player.board]}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#0B1320] text-slate-200 text-xs font-semibold">
                        <th className="py-3 px-4">Week</th>
                        <th className="py-3 px-3">Board</th>
                        <th className="py-3 px-3">Colour</th>
                        <th className="py-3 px-4">Opponent</th>
                        <th className="py-3 px-3 text-right">Opp Rtg</th>
                        <th className="py-3 px-3 text-center">Score</th>
                        <th className="py-3 px-3 text-right">ΔR</th>
                        <th className="py-3 px-4 text-right text-white font-bold">Post Rtg</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {playerProfile.games.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-sm text-slate-500">
                            No scheduled pairings assigned yet.
                          </td>
                        </tr>
                      ) : (
                        playerProfile.games.map((g) => {
                          const fx = fixtureMap.get(g.fixtureId);
                          return (
                            <tr
                              key={`${g.fixtureId}-b${g.board}`}
                              onClick={() => fx && onSelectFixture(fx)}
                              className="hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                              <td className="py-3 px-4 font-mono tabular-nums text-xs font-semibold text-slate-600">
                                Week {g.week}
                              </td>
                              <td className="py-3 px-3 text-xs text-slate-600">
                                Board {g.board}
                              </td>
                              <td className="py-3 px-3 text-xs font-medium text-slate-700">
                                {g.color}
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center justify-between gap-2.5 min-w-[180px]">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      if (g.opponentPlayer) {
                                        e.stopPropagation();
                                        onSelectPlayer(g.opponentPlayer);
                                      }
                                    }}
                                    className="font-semibold text-[#0B1320] hover:text-[#0077B6] cursor-pointer text-left truncate"
                                  >
                                    {g.opponentPlayer?.name || 'TBA'}
                                  </button>

                                  {isValidChessGameUrl(g.gameUrl) && (
                                    <a
                                      href={g.gameUrl.trim()}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 text-[11px] font-semibold text-[#0077B6] hover:border-[#0096C7] hover:bg-sky-50/60 transition-colors shrink-0"
                                      title={`Open Board ${g.board} game vs ${g.opponentPlayer?.name || 'opponent'}`}
                                    >
                                      <span>
                                        {g.gameUrl.toLowerCase().includes('lichess.org')
                                          ? 'Lichess'
                                          : 'Chess.com'}
                                      </span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-600">
                                {g.opponentRatingBefore}
                              </td>
                              <td className="py-3 px-3 text-center font-mono tabular-nums text-xs font-semibold">
                                {g.score !== null && g.opponentScore !== null
                                  ? `${formatPoints(g.score)} – ${formatPoints(g.opponentScore)} (${g.resultLabel})`
                                  : g.deadlineText}
                              </td>
                              <td className="py-3 px-3 text-right font-mono tabular-nums text-xs font-semibold">
                                {g.ratingDelta !== null ? formatSigned(g.ratingDelta) : '—'}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#0B1320]">
                                {g.ratingAfter !== null ? g.ratingAfter : '—'}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-[#0B1320]">
                2027 Performance &amp; Match Metrics
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {latestReg
                  ? 'Once Tournament Management slots your verified Chess.com/Lichess handle onto an official 2027 club roster, your live UCC Rapid Elo (K = 20), TPR, board record, and match-by-match results will appear here automatically.'
                  : 'Register for the 2027 season so Tournament Management can allocate you to a squad and track your live Elo rating, TPR, and game log.'}
              </p>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
