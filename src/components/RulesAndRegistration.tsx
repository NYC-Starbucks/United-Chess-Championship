import React, { useState } from 'react';

type RuleTab =
  | 'format'
  | 'scoring'
  | 'knockouts'
  | 'honours'
  | 'regulations'
  | 'ratings';

const RULE_TABS: Array<{ id: RuleTab; label: string }> = [
  { id: 'format', label: 'Overview & Match Format' },
  { id: 'scoring', label: 'Scoring, Rankings & Tiebreaks' },
  { id: 'knockouts', label: 'Knockout Stage' },
  { id: 'honours', label: 'Weekly Awards' },
  { id: 'regulations', label: 'Rules & Regulations' },
  { id: 'ratings', label: 'Ratings & TPR' },
];

export const RulesAndRegistration: React.FC = () => {
  const [ruleTab, setRuleTab] = useState<RuleTab>('format');

  return (
    <section id="rules" className="pb-14 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
        <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
          Official Rulebook
        </p>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1320]">
          Championship Regulations &amp; Format
        </h2>

        <div className="mt-5 flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
          {RULE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setRuleTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                ruleTab === t.id
                  ? 'bg-white text-[#0B1320] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1320]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-6 text-sm text-slate-700 leading-relaxed space-y-5 max-w-4xl">
          {ruleTab === 'format' && (
            <>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0B1320]">Overview</h3>
                <p>
                  The <strong>United Chess Championship 2027</strong> is an exhilarating 14-week
                  league featuring <strong>8 teams</strong>, each composed of{' '}
                  <strong>3 players and 1 optional reserve</strong>.
                </p>
                <p>
                  Over the course of the tournament, teams compete in a{' '}
                  <strong>double round-robin format</strong>, where each team plays every other
                  team twice (14 rounds in total). Following the league stage, the competition
                  proceeds to a <strong>2-week knockout phase</strong>.
                </p>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-[#0B1320]">Match Format</h3>
                <p>
                  <strong className="text-[#0B1320]">Match Rounds:</strong> On each matchday,
                  players from opposing teams compete against their corresponding board opponents
                  (Board 1 vs Board 1, Board 2 vs Board 2, Board 3 vs Board 3). Each player plays{' '}
                  <strong>one rapid game with a 10-minute time control (no increment)</strong> per
                  round on Chess.com or Lichess.
                </p>
                <div>
                  <p className="font-semibold text-[#0B1320]">Colours:</p>
                  <ul className="mt-1 list-disc pl-5 space-y-1">
                    <li>
                      The team listed on the{' '}
                      <strong>left side of the fixture table (home team)</strong> plays{' '}
                      <strong>White on all boards</strong>.
                    </li>
                    <li>
                      The team listed on the{' '}
                      <strong>right side of the fixture table (away team)</strong> plays{' '}
                      <strong>Black on all boards</strong>.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-[#0B1320]">Matchdays</h3>
                <p>Each matchday runs across the full week:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Start:</strong> Monday
                  </li>
                  <li>
                    <strong>Deadline:</strong> Sunday at 7:00 PM CAT
                  </li>
                </ul>
                <p className="text-slate-600">
                  All games must be completed before the deadline unless otherwise approved.
                </p>
              </div>
            </>
          )}

          {ruleTab === 'scoring' && (
            <>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0B1320]">
                  Scoring System
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4">
                    <p className="font-semibold text-[#0B1320]">Individual Points</p>
                    <ul className="mt-1.5 list-disc pl-5 space-y-1">
                      <li>Win = 1 point</li>
                      <li>Draw = ½ point</li>
                      <li>Loss = 0 points</li>
                    </ul>
                  </div>
                  <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4">
                    <p className="font-semibold text-[#0B1320]">Team Points</p>
                    <ul className="mt-1.5 list-disc pl-5 space-y-1">
                      <li>Match Win = 2 points</li>
                      <li>Match Draw = 1 point</li>
                      <li>Match Loss = 0 points</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-[#0B1320]">Rankings</h3>
                <p>
                  <strong className="text-[#0B1320]">1. Team Rankings:</strong> Teams are ranked
                  according to the total number of <strong>team points</strong> accumulated across
                  all rounds.
                </p>
                <p>
                  <strong className="text-[#0B1320]">2. Board Rankings:</strong> Players are ranked
                  within their respective boards based on the total number of{' '}
                  <strong>individual points</strong> they have earned.
                </p>
                <div>
                  <p>
                    <strong className="text-[#0B1320]">3. Shield Rankings:</strong> Teams are
                    assigned to one of two <strong>shield groups</strong> at the start of the
                    season, with each group consisting of four teams:{' '}
                    <strong>Christchurch Shield Group</strong> and{' '}
                    <strong>Malvern Shield Group</strong>.
                  </p>
                  <p className="mt-1">
                    Every team competes for their respective group&rsquo;s shield. While all matches
                    contribute to the overall tournament table, <strong>shield standings</strong> are
                    determined exclusively by matches played against the three other teams within the
                    same shield group.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-[#0B1320]">
                  Tiebreak Criteria
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="font-semibold text-[#0B1320]">
                      Team &amp; Shield Rankings (in order)
                    </p>
                    <p className="text-xs text-slate-500 mb-1">
                      If two or more teams are tied on match points:
                    </p>
                    <ol className="list-decimal pl-5 space-y-1">
                      <li>Number of Wins</li>
                      <li>Point Difference (Total Points Scored &minus; Total Points Conceded)</li>
                      <li>Total Points Scored (Points For)</li>
                      <li>Head-to-Head Result</li>
                    </ol>
                  </div>
                  <div>
                    <p className="font-semibold text-[#0B1320]">Board Rankings (in order)</p>
                    <p className="text-xs text-slate-500 mb-1">
                      If two or more players are tied on points:
                    </p>
                    <ol className="list-decimal pl-5 space-y-1">
                      <li>Number of Wins</li>
                      <li>Point Difference (Wins &minus; Losses)</li>
                      <li>Head-to-Head Result</li>
                    </ol>
                  </div>
                </div>
              </div>
            </>
          )}

          {ruleTab === 'knockouts' && (
            <>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0B1320]">
                  Knockout Stage
                </h3>
                <p>
                  At the conclusion of the league stage (after 14 rounds), the{' '}
                  <strong>top 4 teams</strong> advance to the knockout stages.
                </p>
                <p>
                  <strong className="text-[#0B1320]">1. Semi-Finals:</strong> 1st place vs 4th
                  place · 2nd place vs 3rd place.
                </p>
                <p>
                  <strong className="text-[#0B1320]">2. Final and Bronze Final:</strong> Winners of
                  the semi-finals compete in the <strong>Final</strong> (to determine the champion).
                  Losing semi-finalists compete in the <strong>Bronze Final</strong> (to determine
                  3rd place).
                </p>
                <p>
                  <strong className="text-[#0B1320]">Home Advantage:</strong> The higher-seeded
                  team (based on league standings) has <strong>home advantage</strong>, meaning all
                  three players play <strong>White</strong>.
                </p>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-[#0B1320]">
                  Knockout Match Format &amp; Tiebreak Procedure
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    Each match consists of <strong>two games per board</strong>.
                  </li>
                  <li>
                    Players <strong>alternate colours</strong> between games.
                  </li>
                  <li>
                    Time control: <strong>10 minutes per game (no increment)</strong>.
                  </li>
                </ul>
                <div className="pt-2">
                  <p className="font-semibold text-[#0B1320]">If a match is tied:</p>
                  <ol className="mt-1 list-decimal pl-5 space-y-1">
                    <li>
                      A <strong>single replay match</strong> between the two teams (10-minute games)
                      is played, with the <strong>higher-seeded team playing at Home / White</strong>{' '}
                      on all three boards.
                    </li>
                    <li>
                      If still tied, a <strong>final tiebreak</strong> is played using a{' '}
                      <strong>3|2 time control</strong> (3 minutes + 2-second increment).
                    </li>
                  </ol>
                </div>
              </div>
            </>
          )}

          {ruleTab === 'honours' && (
            <>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0B1320]">
                  Team of the Week
                </h3>
                <p>
                  The Team of the Week recognizes the strongest individual{' '}
                  <strong>Board 1</strong>, <strong>Board 2</strong>, and <strong>Board 3</strong>{' '}
                  performances <strong>for that week</strong>. Each board is judged{' '}
                  <strong>independently</strong>, meaning the selected players do not need to come
                  from the same team.
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Results:</strong> Players with the best results on their respective
                    boards for that week.
                  </li>
                  <li>
                    <strong>Opponent Strength:</strong> Winning against stronger opponents increases
                    selection chances.
                  </li>
                  <li>
                    <strong>Game Quality:</strong> Tactical brilliance, dominant play, or an
                    impressive endgame performance.
                  </li>
                </ul>
                <p className="text-slate-600">
                  <strong>Side Note:</strong> In exceptional circumstances, if a team achieves a
                  particularly significant result that week (for example, an underdog team defeating
                  a clear favourite 3&ndash;0), the <strong>entire team</strong> may be recognised as
                  the <em>Team of the Week</em>.
                </p>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-[#0B1320]">
                  Player of the Week
                </h3>
                <p>
                  Awarded to the <strong>best overall individual performance for that week</strong>{' '}
                  across all boards. A player does <strong>not</strong> need to be part of the Team
                  of the Week to be selected.
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Impact:</strong> A player who delivers a crucial or match-deciding win
                    for their team.
                  </li>
                  <li>
                    <strong>Upset Factor:</strong> A lower-rated player defeating a significantly
                    stronger opponent.
                  </li>
                </ul>
                <p className="text-slate-600">
                  The general selection factors used for Team of the Week (results, opponent
                  strength, and game quality) may also be considered.
                </p>
              </div>
            </>
          )}

          {ruleTab === 'regulations' && (
            <>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0B1320]">
                  Forfeit Win and No-Shows
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    A player must attempt to contact their opponent{' '}
                    <strong>at least three times</strong> during the match week (via tag or direct
                    message).
                  </li>
                  <li>
                    If the opponent fails to respond, the player is awarded a{' '}
                    <strong>forfeit win</strong>.
                  </li>
                  <li>
                    If both players fail to initiate contact, the match will{' '}
                    <strong>not be counted</strong> unless both agree to a draw.
                  </li>
                </ul>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-[#0B1320]">
                  Timeouts and Network Issues
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    If a player runs out of time or disconnects in a position where the opponent has{' '}
                    <strong>no possible legal checkmate</strong>, the game is declared a{' '}
                    <strong>draw</strong>.
                  </li>
                  <li>
                    If the opponent has <strong>any possible legal checkmate sequence</strong>, the
                    disconnected player <strong>loses</strong>.
                  </li>
                </ul>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-[#0B1320]">Transfers</h3>
                <p>Transfers are only permitted if:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Both teams agree, and</li>
                  <li>The tournament manager is informed in advance.</li>
                </ul>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-[#0B1320]">
                  Substitutions, Fairness Clause &amp; Emergency Substitutions
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    Each team consists of <strong>three main players and one optional reserve</strong>.
                  </li>
                  <li>
                    When a substitution is made: players below the substituted board{' '}
                    <strong>move up one position</strong>, and the reserve player is placed on{' '}
                    <strong>Board 3</strong>.
                  </li>
                  <li>
                    The tournament manager must be informed of any substitution should a team desire
                    to make one <strong>before the end of the week (i.e. deadline of matches)</strong>{' '}
                    for the substitution to take effect the following week.
                  </li>
                </ul>
                <p>
                  <strong className="text-[#0B1320]">Fairness Clause:</strong> If the reserve
                  player is significantly stronger than a typical Board 3 player, adjustments may be
                  made at the discretion of the tournament manager to maintain competitive balance.
                </p>
                <p>
                  <strong className="text-[#0B1320]">Emergency Substitutions:</strong> If a team
                  requires a substitute but does not have a reserve, the tournament manager will
                  assign a player from the <strong>reserve pool</strong>.
                </p>
              </div>
            </>
          )}

          {ruleTab === 'ratings' && (
            <>
              <p>
                <strong className="text-[#0B1320]">UCC Rapid Elo (K = 20):</strong>{' '}
                Every player starts at 1500. After each completed round, ratings update using the
                FIDE/CHESSA Elo formula:{' '}
                <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                  ΔR = 20 × (Score − 1 / (1 + 10^((R_opp − R) / 400)))
                </span>.
              </p>
              <p>
                <strong className="text-[#0B1320]">Tournament Performance Rating (TPR):</strong>{' '}
                Measures tournament form exclusively (<em>Rc + dp</em>) against average opponent
                strength without altering your permanent rating. Computed for both players and teams
                across completed rounds.
              </p>
              <p>
                <strong className="text-[#0B1320]">Weekly Team Rating (Rtg):</strong>{' '}
                A team&rsquo;s weekly Rtg equals strictly the average current rating of the{' '}
                <strong>3 active players</strong> fielded on Boards 1&ndash;3 that matchweek.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
