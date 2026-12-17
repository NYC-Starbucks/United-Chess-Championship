import {
  Fixture,
  Player,
  PlayerRankingRow,
  ShieldGroup,
  Team,
  TeamStandingRow,
} from './types';

export const K_FACTOR = 20;

export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

export function computeEloDelta(ratingA: number, ratingB: number, scoreA: number, k = K_FACTOR): number {
  const exp = expectedScore(ratingA, ratingB);
  return Math.round(k * (scoreA - exp));
}

/**
 * FIDE-style Tournament Performance Rating (TPR):
 * Rc + dp(p), where p = score / games, dp(1.0) = +800, dp(0.0) = -800,
 * otherwise dp(p) = -400 * log10(1/p - 1).
 */
export function computeTpr(opponentRatings: number[], totalScore: number): number | null {
  const games = opponentRatings.length;
  if (games === 0) return null;
  const avgOpp = opponentRatings.reduce((sum, r) => sum + r, 0) / games;
  const pct = totalScore / games;
  if (pct >= 1) return Math.round(avgOpp + 800);
  if (pct <= 0) return Math.round(avgOpp - 800);
  const dp = -400 * Math.log10(1 / pct - 1);
  return Math.round(avgOpp + dp);
}

function roundHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

export function resolveFixtureBoardIds(
  fixture: Fixture,
  playersByTeam: Map<string, Player[]>
): {
  homeIds: [string | undefined, string | undefined, string | undefined];
  awayIds: [string | undefined, string | undefined, string | undefined];
} {
  const homeRoster = playersByTeam.get(fixture.homeTeamId) ?? [];
  const awayRoster = playersByTeam.get(fixture.awayTeamId) ?? [];
  const pickBoard = (roster: Player[], board: 1 | 2 | 3) =>
    roster.find((p) => p.board === board)?.id ?? roster[board - 1]?.id;

  return {
    homeIds: [
      fixture.homeBoard1Id || pickBoard(homeRoster, 1),
      fixture.homeBoard2Id || pickBoard(homeRoster, 2),
      fixture.homeBoard3Id || pickBoard(homeRoster, 3),
    ],
    awayIds: [
      fixture.awayBoard1Id || pickBoard(awayRoster, 1),
      fixture.awayBoard2Id || pickBoard(awayRoster, 2),
      fixture.awayBoard3Id || pickBoard(awayRoster, 3),
    ],
  };
}

export interface SeasonComputationResult {
  computedPlayerRatings: Map<string, number>;
  teamWeeklyRatings: Map<string, number>;
  overallStandings: TeamStandingRow[];
  christchurchStandings: TeamStandingRow[];
  malvernStandings: TeamStandingRow[];
  playerRankings: PlayerRankingRow[];
}

export interface PlayerGameEntry {
  fixtureId: string;
  week: number;
  stage: Fixture['stage'];
  status: Fixture['status'];
  deadlineText: string;
  board: 1 | 2 | 3;
  color: 'White' | 'Black';
  myTeam: Team | undefined;
  opponentTeam: Team | undefined;
  opponentPlayer: Player | undefined;
  myRatingBefore: number;
  opponentRatingBefore: number;
  ratingDelta: number | null;
  ratingAfter: number | null;
  score: number | null;
  opponentScore: number | null;
  resultLabel: 'W' | 'D' | 'L' | 'Upcoming';
  gameUrl?: string;
}

export interface ScopedTeamProfile {
  team: Team;
  scope: 'overall' | 'shield';
  rank: number;
  standing: TeamStandingRow;
  squadRows: PlayerRankingRow[];
  teamFixtures: Fixture[];
}

export function computeSeasonMetrics(
  teams: Team[],
  players: Player[],
  fixtures: Fixture[],
  currentWeek: number
): SeasonComputationResult {
  const teamMap = new Map<string, Team>(teams.map((t) => [t.id, t]));
  const playersByTeam = new Map<string, Player[]>();
  for (const p of players) {
    const arr = playersByTeam.get(p.teamId) ?? [];
    arr.push(p);
    playersByTeam.set(p.teamId, arr);
  }
  for (const [tid, list] of playersByTeam.entries()) {
    list.sort((a, b) => a.board - b.board || a.name.localeCompare(b.name, undefined, { numeric: true }));
    playersByTeam.set(tid, list);
  }

  // Chronological Elo & stats accumulator
  const liveRating = new Map<string, number>(players.map((p) => [p.id, p.initialRating]));
  const playerStats = new Map<
    string,
    {
      played: number;
      won: number;
      drawn: number;
      lost: number;
      points: number;
      oppRatings: number[];
      form: ('W' | 'D' | 'L')[];
    }
  >();
  for (const p of players) {
    playerStats.set(p.id, {
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      points: 0,
      oppRatings: [],
      form: [],
    });
  }

  const completedFixtures = fixtures
    .filter((f) => f.status === 'completed')
    .sort((a, b) => a.week - b.week || a.id.localeCompare(b.id));

  for (const fx of completedFixtures) {
    const { homeIds, awayIds } = resolveFixtureBoardIds(fx, playersByTeam);
    const boardPairs = [
      { hId: homeIds[0], aId: awayIds[0], hScore: fx.homeBoard1Score, aScore: fx.awayBoard1Score },
      { hId: homeIds[1], aId: awayIds[1], hScore: fx.homeBoard2Score, aScore: fx.awayBoard2Score },
      { hId: homeIds[2], aId: awayIds[2], hScore: fx.homeBoard3Score, aScore: fx.awayBoard3Score },
    ];

    for (const bp of boardPairs) {
      if (
        !bp.hId ||
        !bp.aId ||
        typeof bp.hScore !== 'number' ||
        typeof bp.aScore !== 'number'
      ) {
        continue;
      }
      const rH = liveRating.get(bp.hId) ?? 1500;
      const rA = liveRating.get(bp.aId) ?? 1500;

      const totalGamePoints = bp.hScore + bp.aScore;
      const gameCount = totalGamePoints > 1.01 ? Math.round(totalGamePoints) : 1;
      const normalizedH = gameCount > 1 ? bp.hScore / gameCount : bp.hScore;

      const deltaH = computeEloDelta(rH, rA, normalizedH, K_FACTOR * gameCount);
      liveRating.set(bp.hId, Math.max(400, rH + deltaH));
      liveRating.set(bp.aId, Math.max(400, rA - deltaH));

      const sH = playerStats.get(bp.hId);
      const sA = playerStats.get(bp.aId);
      if (sH) {
        sH.played += 1;
        sH.points = roundHalf(sH.points + bp.hScore);
        sH.oppRatings.push(rA);
        if (bp.hScore > bp.aScore) {
          sH.won += 1;
          sH.form.push('W');
        } else if (bp.hScore === bp.aScore) {
          sH.drawn += 1;
          sH.form.push('D');
        } else {
          sH.lost += 1;
          sH.form.push('L');
        }
      }
      if (sA) {
        sA.played += 1;
        sA.points = roundHalf(sA.points + bp.aScore);
        sA.oppRatings.push(rH);
        if (bp.aScore > bp.hScore) {
          sA.won += 1;
          sA.form.push('W');
        } else if (bp.aScore === bp.hScore) {
          sA.drawn += 1;
          sA.form.push('D');
        } else {
          sA.lost += 1;
          sA.form.push('L');
        }
      }
    }
  }

  // Weekly Team Rating (average of active 3 boards in currentWeek)
  const teamWeeklyRatings = new Map<string, number>();
  for (const team of teams) {
    const activeWeekFx = fixtures.find(
      (f) => f.week === currentWeek && (f.homeTeamId === team.id || f.awayTeamId === team.id)
    );
    let boardIds: (string | undefined)[] = [];
    if (activeWeekFx) {
      const resolved = resolveFixtureBoardIds(activeWeekFx, playersByTeam);
      boardIds = activeWeekFx.homeTeamId === team.id ? resolved.homeIds : resolved.awayIds;
    } else {
      const roster = playersByTeam.get(team.id) ?? [];
      boardIds = [
        roster.find((p) => p.board === 1)?.id,
        roster.find((p) => p.board === 2)?.id,
        roster.find((p) => p.board === 3)?.id,
      ];
    }
    const ratings = boardIds
      .filter((id): id is string => Boolean(id))
      .map((id) => liveRating.get(id) ?? 1500);
    const avg =
      ratings.length > 0
        ? Math.round(ratings.reduce((sum, r) => sum + r, 0) / ratings.length)
        : 1500;
    teamWeeklyRatings.set(team.id, avg);
  }

  const buildTeamStandings = (shieldFilter?: ShieldGroup): TeamStandingRow[] => {
    const candidateTeams = shieldFilter
      ? teams.filter((t) => t.shield === shieldFilter)
      : teams;

    const leagueFixtures = completedFixtures.filter((f) => {
      if (f.stage !== 'league') return false;
      if (!shieldFilter) return true;
      const home = teamMap.get(f.homeTeamId);
      const away = teamMap.get(f.awayTeamId);
      return home?.shield === shieldFilter && away?.shield === shieldFilter;
    });

    const table = new Map<
      string,
      {
        played: number;
        won: number;
        drawn: number;
        lost: number;
        pointsFor: number;
        pointsAgainst: number;
        matchPoints: number;
        oppTeamRatings: number[];
        teamMatchScores: number[];
        form: ('W' | 'D' | 'L')[];
      }
    >();

    for (const t of candidateTeams) {
      table.set(t.id, {
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        matchPoints: 0,
        oppTeamRatings: [],
        teamMatchScores: [],
        form: [],
      });
    }

    for (const fx of leagueFixtures) {
      const hRow = table.get(fx.homeTeamId);
      const aRow = table.get(fx.awayTeamId);
      if (!hRow || !aRow) continue;

      const hPts =
        (fx.homeBoard1Score ?? 0) + (fx.homeBoard2Score ?? 0) + (fx.homeBoard3Score ?? 0);
      const aPts =
        (fx.awayBoard1Score ?? 0) + (fx.awayBoard2Score ?? 0) + (fx.awayBoard3Score ?? 0);

      hRow.played += 1;
      aRow.played += 1;
      hRow.pointsFor = roundHalf(hRow.pointsFor + hPts);
      hRow.pointsAgainst = roundHalf(hRow.pointsAgainst + aPts);
      aRow.pointsFor = roundHalf(aRow.pointsFor + aPts);
      aRow.pointsAgainst = roundHalf(aRow.pointsAgainst + hPts);

      const hWeekly = teamWeeklyRatings.get(fx.homeTeamId) ?? 1500;
      const aWeekly = teamWeeklyRatings.get(fx.awayTeamId) ?? 1500;
      hRow.oppTeamRatings.push(aWeekly);
      aRow.oppTeamRatings.push(hWeekly);

      if (hPts > aPts) {
        hRow.won += 1;
        hRow.matchPoints += 2;
        hRow.teamMatchScores.push(1);
        hRow.form.push('W');
        aRow.lost += 1;
        aRow.teamMatchScores.push(0);
        aRow.form.push('L');
      } else if (aPts > hPts) {
        aRow.won += 1;
        aRow.matchPoints += 2;
        aRow.teamMatchScores.push(1);
        aRow.form.push('W');
        hRow.lost += 1;
        hRow.teamMatchScores.push(0);
        hRow.form.push('L');
      } else {
        hRow.drawn += 1;
        hRow.matchPoints += 1;
        hRow.teamMatchScores.push(0.5);
        hRow.form.push('D');
        aRow.drawn += 1;
        aRow.matchPoints += 1;
        aRow.teamMatchScores.push(0.5);
        aRow.form.push('D');
      }
    }

    const rows: TeamStandingRow[] = candidateTeams.map((team) => {
      const s = table.get(team.id)!;
      const matchScoreTotal = s.teamMatchScores.reduce((acc, v) => acc + v, 0);
      return {
        team,
        played: s.played,
        won: s.won,
        drawn: s.drawn,
        lost: s.lost,
        pointsFor: s.pointsFor,
        pointsAgainst: s.pointsAgainst,
        pointDiff: roundHalf(s.pointsFor - s.pointsAgainst),
        matchPoints: s.matchPoints,
        weeklyRating: teamWeeklyRatings.get(team.id) ?? 1500,
        teamTpr: computeTpr(s.oppTeamRatings, matchScoreTotal),
        form: s.form.slice(-5),
      };
    });

    rows.sort((a, b) => {
      if (b.matchPoints !== a.matchPoints) return b.matchPoints - a.matchPoints;
      if (b.won !== a.won) return b.won - a.won;
      if (b.pointDiff !== a.pointDiff) return b.pointDiff - a.pointDiff;
      if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
      let h2hA = 0;
      let h2hB = 0;
      for (const fx of leagueFixtures) {
        if (fx.homeTeamId === a.team.id && fx.awayTeamId === b.team.id) {
          const hs = (fx.homeBoard1Score ?? 0) + (fx.homeBoard2Score ?? 0) + (fx.homeBoard3Score ?? 0);
          const as = (fx.awayBoard1Score ?? 0) + (fx.awayBoard2Score ?? 0) + (fx.awayBoard3Score ?? 0);
          if (hs > as) h2hA += 2;
          else if (as > hs) h2hB += 2;
          else {
            h2hA += 1;
            h2hB += 1;
          }
        } else if (fx.homeTeamId === b.team.id && fx.awayTeamId === a.team.id) {
          const hs = (fx.homeBoard1Score ?? 0) + (fx.homeBoard2Score ?? 0) + (fx.homeBoard3Score ?? 0);
          const as = (fx.awayBoard1Score ?? 0) + (fx.awayBoard2Score ?? 0) + (fx.awayBoard3Score ?? 0);
          if (hs > as) h2hB += 2;
          else if (as > hs) h2hA += 2;
          else {
            h2hA += 1;
            h2hB += 1;
          }
        }
      }
      if (h2hB !== h2hA) return h2hB - h2hA;
      return a.team.name.localeCompare(b.team.name);
    });

    return rows;
  };

  const playerRankings: PlayerRankingRow[] = players.map((player) => {
    const stats = playerStats.get(player.id)!;
    const currentRating = liveRating.get(player.id) ?? player.rating;
    return {
      player,
      team: teamMap.get(player.teamId),
      played: stats.played,
      won: stats.won,
      drawn: stats.drawn,
      lost: stats.lost,
      points: stats.points,
      pointDiff: stats.won - stats.lost,
      rating: currentRating,
      ratingDelta: currentRating - player.initialRating,
      tpr: computeTpr(stats.oppRatings, stats.points),
      form: stats.form.slice(-5),
    };
  });

  playerRankings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.won !== a.won) return b.won - a.won;
    if (b.pointDiff !== a.pointDiff) return b.pointDiff - a.pointDiff;
    if (a.played !== b.played) return b.played - a.played;
    return a.player.name.localeCompare(b.player.name, undefined, { numeric: true });
  });

  return {
    computedPlayerRatings: liveRating,
    teamWeeklyRatings,
    overallStandings: buildTeamStandings(),
    christchurchStandings: buildTeamStandings('Christchurch'),
    malvernStandings: buildTeamStandings('Malvern'),
    playerRankings,
  };
}

/**
 * Computes full team page profile either for the Overall tournament or strictly
 * for intra-Shield fixtures (shield-specific TPR, squad results, and match list).
 */
export function computeScopedTeamProfile(
  teamId: string,
  scope: 'overall' | 'shield',
  teams: Team[],
  players: Player[],
  fixtures: Fixture[],
  metrics: SeasonComputationResult
): ScopedTeamProfile | null {
  const team = teams.find((t) => t.id === teamId);
  if (!team) return null;

  const teamMap = new Map<string, Team>(teams.map((t) => [t.id, t]));
  const standingsList =
    scope === 'shield'
      ? team.shield === 'Christchurch'
        ? metrics.christchurchStandings
        : metrics.malvernStandings
      : metrics.overallStandings;

  const rankIndex = standingsList.findIndex((r) => r.team.id === team.id);
  const standing =
    standingsList[rankIndex] ?? {
      team,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      pointDiff: 0,
      matchPoints: 0,
      weeklyRating: metrics.teamWeeklyRatings.get(team.id) ?? 1500,
      teamTpr: null,
      form: [],
    };

  const teamFixtures = fixtures
    .filter((f) => {
      const involvesTeam = f.homeTeamId === team.id || f.awayTeamId === team.id;
      if (!involvesTeam) return false;
      if (scope === 'overall') return true;
      if (f.stage !== 'league') return false;
      const otherId = f.homeTeamId === team.id ? f.awayTeamId : f.homeTeamId;
      return teamMap.get(otherId)?.shield === team.shield;
    })
    .sort((a, b) => a.week - b.week || a.id.localeCompare(b.id));

  // Build scope-specific squad stats
  const playersByTeam = new Map<string, Player[]>();
  for (const p of players) {
    const arr = playersByTeam.get(p.teamId) ?? [];
    arr.push(p);
    playersByTeam.set(p.teamId, arr);
  }
  const squad = (playersByTeam.get(team.id) ?? []).sort((a, b) => a.board - b.board);

  // Use chronological ratings before each game in scope to compute exact scoped TPR
  const preGameRatings = new Map<string, number>(players.map((p) => [p.id, p.initialRating]));
  const scopedStats = new Map<
    string,
    { played: number; won: number; drawn: number; lost: number; points: number; oppRatings: number[]; form: ('W' | 'D' | 'L')[] }
  >();
  for (const p of squad) {
    scopedStats.set(p.id, { played: 0, won: 0, drawn: 0, lost: 0, points: 0, oppRatings: [], form: [] });
  }

  const allCompleted = fixtures
    .filter((f) => f.status === 'completed')
    .sort((a, b) => a.week - b.week || a.id.localeCompare(b.id));
  const scopedIds = new Set(teamFixtures.map((f) => f.id));

  for (const fx of allCompleted) {
    const { homeIds, awayIds } = resolveFixtureBoardIds(fx, playersByTeam);
    const boardPairs = [
      { hId: homeIds[0], aId: awayIds[0], hScore: fx.homeBoard1Score, aScore: fx.awayBoard1Score },
      { hId: homeIds[1], aId: awayIds[1], hScore: fx.homeBoard2Score, aScore: fx.awayBoard2Score },
      { hId: homeIds[2], aId: awayIds[2], hScore: fx.homeBoard3Score, aScore: fx.awayBoard3Score },
    ];

    for (const bp of boardPairs) {
      if (!bp.hId || !bp.aId || typeof bp.hScore !== 'number' || typeof bp.aScore !== 'number') continue;
      const rH = preGameRatings.get(bp.hId) ?? 1500;
      const rA = preGameRatings.get(bp.aId) ?? 1500;

      if (scopedIds.has(fx.id)) {
        const myStat = scopedStats.get(bp.hId) ?? scopedStats.get(bp.aId);
        const isHome = scopedStats.has(bp.hId);
        if (myStat) {
          const myScore = isHome ? bp.hScore : bp.aScore;
          const oppScore = isHome ? bp.aScore : bp.hScore;
          const oppRating = isHome ? rA : rH;
          myStat.played += 1;
          myStat.points = roundHalf(myStat.points + myScore);
          myStat.oppRatings.push(oppRating);
          if (myScore > oppScore) {
            myStat.won += 1;
            myStat.form.push('W');
          } else if (myScore === oppScore) {
            myStat.drawn += 1;
            myStat.form.push('D');
          } else {
            myStat.lost += 1;
            myStat.form.push('L');
          }
        }
      }

      const totalGamePoints = bp.hScore + bp.aScore;
      const gameCount = totalGamePoints > 1.01 ? Math.round(totalGamePoints) : 1;
      const normalizedH = gameCount > 1 ? bp.hScore / gameCount : bp.hScore;
      const deltaH = computeEloDelta(rH, rA, normalizedH, K_FACTOR * gameCount);
      preGameRatings.set(bp.hId, Math.max(400, rH + deltaH));
      preGameRatings.set(bp.aId, Math.max(400, rA - deltaH));
    }
  }

  const squadRows: PlayerRankingRow[] = squad.map((player) => {
    const s = scopedStats.get(player.id)!;
    const currentRating = metrics.computedPlayerRatings.get(player.id) ?? player.rating;
    return {
      player,
      team,
      played: s.played,
      won: s.won,
      drawn: s.drawn,
      lost: s.lost,
      points: s.points,
      pointDiff: s.won - s.lost,
      rating: currentRating,
      ratingDelta: currentRating - player.initialRating,
      tpr: computeTpr(s.oppRatings, s.points),
      form: s.form.slice(-5),
    };
  });

  return {
    team,
    scope,
    rank: rankIndex >= 0 ? rankIndex + 1 : 0,
    standing,
    squadRows,
    teamFixtures,
  };
}

/**
 * Computes full player page profile with chronological Elo progression and game log.
 */
export function computePlayerProfile(
  playerId: string,
  teams: Team[],
  players: Player[],
  fixtures: Fixture[],
  metrics: SeasonComputationResult
): {
  rankingRow: PlayerRankingRow;
  rankIndex: number;
  games: PlayerGameEntry[];
} | null {
  const rankIndex = metrics.playerRankings.findIndex((r) => r.player.id === playerId);
  if (rankIndex === -1) return null;
  const rankingRow = metrics.playerRankings[rankIndex];

  const teamMap = new Map<string, Team>(teams.map((t) => [t.id, t]));
  const playerMap = new Map<string, Player>(players.map((p) => [p.id, p]));
  const playersByTeam = new Map<string, Player[]>();
  for (const p of players) {
    const arr = playersByTeam.get(p.teamId) ?? [];
    arr.push(p);
    playersByTeam.set(p.teamId, arr);
  }

  const liveRating = new Map<string, number>(players.map((p) => [p.id, p.initialRating]));
  const sortedFixtures = [...fixtures].sort((a, b) => a.week - b.week || a.id.localeCompare(b.id));
  const games: PlayerGameEntry[] = [];

  for (const fx of sortedFixtures) {
    const { homeIds, awayIds } = resolveFixtureBoardIds(fx, playersByTeam);
    const boardPairs: Array<{
      board: 1 | 2 | 3;
      hId?: string;
      aId?: string;
      hScore?: number;
      aScore?: number;
      gameUrl?: string;
    }> = [
      {
        board: 1,
        hId: homeIds[0],
        aId: awayIds[0],
        hScore: fx.homeBoard1Score,
        aScore: fx.awayBoard1Score,
        gameUrl: fx.board1GameUrl,
      },
      {
        board: 2,
        hId: homeIds[1],
        aId: awayIds[1],
        hScore: fx.homeBoard2Score,
        aScore: fx.awayBoard2Score,
        gameUrl: fx.board2GameUrl,
      },
      {
        board: 3,
        hId: homeIds[2],
        aId: awayIds[2],
        hScore: fx.homeBoard3Score,
        aScore: fx.awayBoard3Score,
        gameUrl: fx.board3GameUrl,
      },
    ];

    for (const bp of boardPairs) {
      if (!bp.hId || !bp.aId) continue;
      const rH = liveRating.get(bp.hId) ?? 1500;
      const rA = liveRating.get(bp.aId) ?? 1500;

      let deltaH: number | null = null;
      if (fx.status === 'completed' && typeof bp.hScore === 'number' && typeof bp.aScore === 'number') {
        const totalGamePoints = bp.hScore + bp.aScore;
        const gameCount = totalGamePoints > 1.01 ? Math.round(totalGamePoints) : 1;
        const normalizedH = gameCount > 1 ? bp.hScore / gameCount : bp.hScore;
        deltaH = computeEloDelta(rH, rA, normalizedH, K_FACTOR * gameCount);
        liveRating.set(bp.hId, Math.max(400, rH + deltaH));
        liveRating.set(bp.aId, Math.max(400, rA - deltaH));
      }

      if (bp.hId === playerId || bp.aId === playerId) {
        const isHome = bp.hId === playerId;
        const myTeam = teamMap.get(isHome ? fx.homeTeamId : fx.awayTeamId);
        const opponentTeam = teamMap.get(isHome ? fx.awayTeamId : fx.homeTeamId);
        const opponentPlayer = playerMap.get(isHome ? bp.aId : bp.hId);
        const myRatingBefore = isHome ? rH : rA;
        const opponentRatingBefore = isHome ? rA : rH;
        const myScore = fx.status === 'completed' ? (isHome ? bp.hScore ?? null : bp.aScore ?? null) : null;
        const oppScore = fx.status === 'completed' ? (isHome ? bp.aScore ?? null : bp.hScore ?? null) : null;
        const myDelta = deltaH !== null ? (isHome ? deltaH : -deltaH) : null;

        let resultLabel: PlayerGameEntry['resultLabel'] = 'Upcoming';
        if (myScore !== null && oppScore !== null) {
          resultLabel = myScore > oppScore ? 'W' : myScore === oppScore ? 'D' : 'L';
        }

        games.push({
          fixtureId: fx.id,
          week: fx.week,
          stage: fx.stage,
          status: fx.status,
          deadlineText: fx.deadlineText,
          board: bp.board,
          color: isHome ? 'White' : 'Black',
          myTeam,
          opponentTeam,
          opponentPlayer,
          myRatingBefore,
          opponentRatingBefore,
          ratingDelta: myDelta,
          ratingAfter: myDelta !== null ? Math.max(400, myRatingBefore + myDelta) : null,
          score: myScore,
          opponentScore: oppScore,
          resultLabel,
          gameUrl: bp.gameUrl,
        });
      }
    }
  }

  return { rankingRow, rankIndex, games };
}

export function formatSigned(n: number): string {
  if (n > 0) return `+${Number.isInteger(n) ? n : n.toFixed(1).replace(/\.0$/, '')}`;
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '');
}

export function formatPoints(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1).replace(/\.5$/, '½');
}
