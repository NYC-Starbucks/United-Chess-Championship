import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, PRIMARY_LEAGUE_ID } from './firebase';
import {
  DEFAULT_FIXTURES,
  DEFAULT_LEAGUE_CONFIG,
  DEFAULT_NEWS,
  DEFAULT_PAST_SEASONS,
  DEFAULT_PLAYERS,
  DEFAULT_TEAMS,
} from './seedData';
import {
  Fixture,
  LeagueConfig,
  NewsArticle,
  PastSeason,
  Player,
  Registration,
  RegistrationStatus,
  Team,
  VideoUpdate,
} from './types';
import {
  sanitizeGameUrl,
  sanitizeRegistrationInput,
  sanitizeText,
  sanitizeYouTubeUrl,
} from './validation';

// ============================================================================
// Public Live Subscriptions (Bounded with limit())
// ============================================================================
export function subscribeLeagueConfig(
  onData: (config: LeagueConfig | null) => void,
  onError?: (err: unknown) => void
) {
  const path = `leagues/${PRIMARY_LEAGUE_ID}`;
  return onSnapshot(
    doc(db, 'leagues', PRIMARY_LEAGUE_ID),
    (snap) => {
      onData(snap.exists() ? (snap.data() as LeagueConfig) : null);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.GET, path);
    }
  );
}

export function subscribeTeams(onData: (teams: Team[]) => void) {
  const path = 'teams';
  const q = query(collection(db, path), orderBy('seedOrder', 'asc'), limit(16));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as Team)),
    (err) => handleFirestoreError(err, OperationType.LIST, path)
  );
}

export function subscribePlayers(onData: (players: Player[]) => void) {
  const path = 'players';
  const q = query(collection(db, path), limit(80));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as Player)),
    (err) => handleFirestoreError(err, OperationType.LIST, path)
  );
}

export function subscribeFixtures(onData: (fixtures: Fixture[]) => void) {
  const path = 'fixtures';
  const q = query(collection(db, path), orderBy('week', 'asc'), limit(80));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as Fixture)),
    (err) => handleFirestoreError(err, OperationType.LIST, path)
  );
}

export function subscribePastSeasons(onData: (seasons: PastSeason[]) => void) {
  const path = 'pastSeasons';
  const q = query(collection(db, path), limit(12));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as PastSeason)),
    (err) => handleFirestoreError(err, OperationType.LIST, path)
  );
}

export function subscribeNews(onData: (articles: NewsArticle[]) => void) {
  const path = 'news';
  const q = query(collection(db, path), orderBy('week', 'desc'), limit(30));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as NewsArticle)),
    (err) => handleFirestoreError(err, OperationType.LIST, path)
  );
}

export function subscribeVideos(onData: (videos: VideoUpdate[]) => void) {
  const path = 'videos';
  const q = query(collection(db, path), orderBy('week', 'desc'), limit(30));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as VideoUpdate)),
    (err) => handleFirestoreError(err, OperationType.LIST, path)
  );
}

// ============================================================================
// Scoped PII Registrations (Applicant Owner or Admin Only)
// ============================================================================
export function subscribeRegistrations(
  isAdmin: boolean,
  uid: string | undefined,
  onData: (rows: Registration[]) => void
) {
  if (!uid) {
    onData([]);
    return () => {};
  }
  const path = 'registrations';
  const q = isAdmin
    ? query(collection(db, path), limit(50))
    : query(collection(db, path), where('ownerUid', '==', uid), limit(25));

  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => d.data() as Registration)),
    (err) => handleFirestoreError(err, OperationType.LIST, path)
  );
}

export async function submitRegistration(
  uid: string,
  ownerEmail: string,
  payload: {
    type: Registration['type'];
    applicantName: string;
    firstName?: string;
    surname?: string;
    chessComUsername?: string;
    lichessUsername?: string;
    mainPlatform?: Registration['mainPlatform'];
    playedIn2026?: 'Yes' | 'No';
    teamPreference2026?: string;
    suggestions?: string;
    teamName?: string;
    preferredShield: Registration['preferredShield'];
    preferredBoard: Registration['preferredBoard'];
    platformHandle: string;
    estimatedRating?: number;
    contactPhone?: string;
    contactEmail: string;
    notes?: string;
  }
): Promise<string> {
  const clean = sanitizeRegistrationInput(payload);
  const id = `reg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const docPath = `registrations/${id}`;

  const docData: Record<string, unknown> = {
    id,
    type: payload.type,
    applicantName: clean.applicantName,
    preferredShield: payload.preferredShield,
    preferredBoard: payload.preferredBoard,
    platformHandle: clean.platformHandle,
    contactEmail: clean.contactEmail,
    ownerUid: uid,
    ownerEmail: sanitizeText(ownerEmail, 120),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (clean.firstName) docData.firstName = clean.firstName;
  if (clean.surname) docData.surname = clean.surname;
  if (clean.chessComUsername) docData.chessComUsername = clean.chessComUsername;
  if (clean.lichessUsername) docData.lichessUsername = clean.lichessUsername;
  if (clean.mainPlatform) docData.mainPlatform = clean.mainPlatform;
  if (clean.playedIn2026) docData.playedIn2026 = clean.playedIn2026;
  if (clean.teamPreference2026) docData.teamPreference2026 = clean.teamPreference2026;
  if (clean.suggestions) docData.suggestions = clean.suggestions;
  if (clean.teamName) docData.teamName = clean.teamName;
  if (clean.estimatedRating !== undefined) docData.estimatedRating = clean.estimatedRating;
  if (clean.contactPhone) docData.contactPhone = clean.contactPhone;
  if (clean.notes) docData.notes = clean.notes;

  try {
    await setDoc(doc(db, 'registrations', id), docData);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

export async function updateRegistrationStatus(
  id: string,
  status: RegistrationStatus,
  notes?: string
): Promise<void> {
  const docPath = `registrations/${id}`;
  try {
    const patch: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (notes !== undefined) {
      patch.notes = sanitizeText(notes, 600);
    }
    await updateDoc(doc(db, 'registrations', id), patch);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, docPath);
  }
}

// ============================================================================
// Admin Tournament Management Writes
// ============================================================================
export async function saveLeagueConfig(config: LeagueConfig): Promise<void> {
  const path = `leagues/${config.id}`;
  try {
    await setDoc(doc(db, 'leagues', config.id), {
      ...config,
      youtubeChannelUrl: config.youtubeChannelUrl ? sanitizeYouTubeUrl(config.youtubeChannelUrl) : '',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveFixture(fixture: Fixture): Promise<void> {
  const path = `fixtures/${fixture.id}`;
  const clean: Record<string, unknown> = {
    id: fixture.id,
    week: fixture.week,
    stage: fixture.stage,
    homeTeamId: fixture.homeTeamId,
    awayTeamId: fixture.awayTeamId,
    status: fixture.status,
    deadlineText: sanitizeText(fixture.deadlineText, 80),
    platform: sanitizeText(fixture.platform, 80),
    updatedAt: serverTimestamp(),
  };

  if (fixture.homeBoard1Id) clean.homeBoard1Id = fixture.homeBoard1Id;
  if (fixture.homeBoard2Id) clean.homeBoard2Id = fixture.homeBoard2Id;
  if (fixture.homeBoard3Id) clean.homeBoard3Id = fixture.homeBoard3Id;
  if (fixture.awayBoard1Id) clean.awayBoard1Id = fixture.awayBoard1Id;
  if (fixture.awayBoard2Id) clean.awayBoard2Id = fixture.awayBoard2Id;
  if (fixture.awayBoard3Id) clean.awayBoard3Id = fixture.awayBoard3Id;

  if (typeof fixture.homeBoard1Score === 'number') clean.homeBoard1Score = fixture.homeBoard1Score;
  if (typeof fixture.homeBoard2Score === 'number') clean.homeBoard2Score = fixture.homeBoard2Score;
  if (typeof fixture.homeBoard3Score === 'number') clean.homeBoard3Score = fixture.homeBoard3Score;
  if (typeof fixture.awayBoard1Score === 'number') clean.awayBoard1Score = fixture.awayBoard1Score;
  if (typeof fixture.awayBoard2Score === 'number') clean.awayBoard2Score = fixture.awayBoard2Score;
  if (typeof fixture.awayBoard3Score === 'number') clean.awayBoard3Score = fixture.awayBoard3Score;
  const b1Url = fixture.board1GameUrl ? sanitizeGameUrl(fixture.board1GameUrl) : '';
  const b2Url = fixture.board2GameUrl ? sanitizeGameUrl(fixture.board2GameUrl) : '';
  const b3Url = fixture.board3GameUrl ? sanitizeGameUrl(fixture.board3GameUrl) : '';
  if (b1Url) clean.board1GameUrl = b1Url;
  if (b2Url) clean.board2GameUrl = b2Url;
  if (b3Url) clean.board3GameUrl = b3Url;
  if (fixture.replayWinnerTeamId) clean.replayWinnerTeamId = fixture.replayWinnerTeamId;
  if (fixture.tiebreakFormat) clean.tiebreakFormat = sanitizeText(fixture.tiebreakFormat, 80);
  if (fixture.notes) clean.notes = sanitizeText(fixture.notes, 400);

  try {
    await setDoc(doc(db, 'fixtures', fixture.id), clean);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveTeam(team: Team): Promise<void> {
  const path = `teams/${team.id}`;
  try {
    await setDoc(doc(db, 'teams', team.id), team);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function savePlayer(player: Player): Promise<void> {
  const path = `players/${player.id}`;
  try {
    await setDoc(doc(db, 'players', player.id), {
      ...player,
      name: sanitizeText(player.name, 80),
      handle: player.handle ? sanitizeText(player.handle, 60) : '',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveNewsArticle(article: NewsArticle): Promise<void> {
  const path = `news/${article.id}`;
  try {
    await setDoc(doc(db, 'news', article.id), {
      ...article,
      title: sanitizeText(article.title, 140),
      summary: sanitizeText(article.summary, 320),
      body: sanitizeText(article.body, 4000),
      authorName: sanitizeText(article.authorName, 80),
      publishedDate: sanitizeText(article.publishedDate, 32),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteNewsArticle(id: string): Promise<void> {
  const path = `news/${id}`;
  try {
    await deleteDoc(doc(db, 'news', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveVideoUpdate(video: VideoUpdate): Promise<void> {
  const path = `videos/${video.id}`;
  const validUrl = sanitizeYouTubeUrl(video.youtubeUrl);
  try {
    await setDoc(doc(db, 'videos', video.id), {
      ...video,
      title: sanitizeText(video.title, 140),
      youtubeUrl: validUrl,
      duration: video.duration ? sanitizeText(video.duration, 16) : '',
      summary: video.summary ? sanitizeText(video.summary, 320) : '',
      publishedDate: sanitizeText(video.publishedDate, 32),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteVideoUpdate(id: string): Promise<void> {
  const path = `videos/${id}`;
  try {
    await deleteDoc(doc(db, 'videos', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function savePastSeason(season: PastSeason): Promise<void> {
  const path = `pastSeasons/${season.id}`;
  try {
    await setDoc(doc(db, 'pastSeasons', season.id), season);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Explicit Host Desk action: publishes / resets the full 2027 8-team, 32-player,
 * 14-week double round-robin season into Firestore cleanly.
 */
export async function syncOfficial2027Season(): Promise<void> {
  try {
    // 1. Clean any legacy docs in players/fixtures/teams/pastSeasons if ids changed
    const batch1 = writeBatch(db);
    batch1.set(doc(db, 'leagues', DEFAULT_LEAGUE_CONFIG.id), {
      ...DEFAULT_LEAGUE_CONFIG,
      updatedAt: serverTimestamp(),
    });
    for (const t of DEFAULT_TEAMS) {
      batch1.set(doc(db, 'teams', t.id), t);
    }
    for (const s of DEFAULT_PAST_SEASONS) {
      batch1.set(doc(db, 'pastSeasons', s.id), s);
    }
    for (const n of DEFAULT_NEWS) {
      batch1.set(doc(db, 'news', n.id), { ...n, updatedAt: serverTimestamp() });
    }
    await batch1.commit();

    // Players (32) must follow Teams so security rule exists(/teams/...) passes
    const batchPlayers = writeBatch(db);
    for (const p of DEFAULT_PLAYERS) {
      batchPlayers.set(doc(db, 'players', p.id), p);
    }
    await batchPlayers.commit();

    // Fixtures (56)
    const batchFixtures = writeBatch(db);
    for (const f of DEFAULT_FIXTURES) {
      batchFixtures.set(doc(db, 'fixtures', f.id), {
        ...f,
        updatedAt: serverTimestamp(),
      });
    }
    await batchFixtures.commit();

    // Remove any non-2027 orphaned videos/fixtures if reset requested
    const existingFixtures = await getDocs(query(collection(db, 'fixtures'), limit(100)));
    const validIds = new Set(DEFAULT_FIXTURES.map((f) => f.id));
    const cleanupBatch = writeBatch(db);
    let hasCleanup = false;
    existingFixtures.forEach((snap) => {
      if (!validIds.has(snap.id)) {
        cleanupBatch.delete(snap.ref);
        hasCleanup = true;
      }
    });
    if (hasCleanup) await cleanupBatch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'syncOfficial2027Season');
  }
}
