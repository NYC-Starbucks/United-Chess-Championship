// Synchronized validation limits & patterns matching firebase-blueprint.json

export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
export const YOUTUBE_URL_REGEX = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/.*$/;
export const CHESS_GAME_URL_REGEX =
  /^https:\/\/(www\.)?(chess\.com|([a-z0-9-]+\.)?lichess\.org)\/.*$/;
export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{3,8}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function isValidChessGameUrl(url?: string): url is string {
  return Boolean(url && CHESS_GAME_URL_REGEX.test(url.trim()));
}

export function sanitizeGameUrl(url: string): string {
  const trimmed = url.trim().slice(0, 300);
  if (!trimmed) return '';
  if (!CHESS_GAME_URL_REGEX.test(trimmed)) {
    throw new Error('Please enter a valid https://chess.com or https://lichess.org game link.');
  }
  return trimmed;
}

export function extractYouTubeVideoId(url: string): string | null {
  if (!url || !YOUTUBE_URL_REGEX.test(url.trim())) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
    }
    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
      return vParam;
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    if ((segments[0] === 'embed' || segments[0] === 'live' || segments[0] === 'shorts') && segments[1]) {
      return /^[a-zA-Z0-9_-]{6,20}$/.test(segments[1]) ? segments[1] : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeYouTubeUrl(url: string): string {
  const trimmed = url.trim().slice(0, 300);
  if (!trimmed) return '';
  if (!YOUTUBE_URL_REGEX.test(trimmed)) {
    throw new Error('Please enter a valid https://youtube.com or https://youtu.be URL.');
  }
  return trimmed;
}

export function isNotApplicableHandle(value?: string): boolean {
  const clean = (value || '').trim().toLowerCase();
  return !clean || clean === 'n/a' || clean === 'na';
}

export function getPreferredDisplayName(
  reg: {
    mainPlatform?: 'Chess.com' | 'Lichess';
    chessComUsername?: string;
    lichessUsername?: string;
    applicantName?: string;
  } | null | undefined,
  fallbackGoogleName?: string | null,
  fallbackEmail?: string | null
): string {
  if (reg) {
    if (reg.mainPlatform === 'Chess.com' && !isNotApplicableHandle(reg.chessComUsername)) {
      return reg.chessComUsername!.trim();
    }
    if (reg.mainPlatform === 'Lichess' && !isNotApplicableHandle(reg.lichessUsername)) {
      return reg.lichessUsername!.trim();
    }
    if (!isNotApplicableHandle(reg.chessComUsername)) {
      return reg.chessComUsername!.trim();
    }
    if (!isNotApplicableHandle(reg.lichessUsername)) {
      return reg.lichessUsername!.trim();
    }
    if (reg.applicantName?.trim()) {
      return reg.applicantName.trim();
    }
  }
  return fallbackGoogleName?.trim() || fallbackEmail?.split('@')[0] || 'Player Profile';
}

export function sanitizeRegistrationInput(input: {
  applicantName: string;
  firstName?: string;
  surname?: string;
  chessComUsername?: string;
  lichessUsername?: string;
  mainPlatform?: 'Chess.com' | 'Lichess';
  playedIn2026?: 'Yes' | 'No';
  teamPreference2026?: string;
  suggestions?: string;
  teamName?: string;
  platformHandle: string;
  estimatedRating?: number;
  contactPhone?: string;
  contactEmail: string;
  notes?: string;
}) {
  const firstName = input.firstName ? sanitizeText(input.firstName, 40) : '';
  const surname = input.surname ? sanitizeText(input.surname, 40) : '';
  const applicantName = sanitizeText(
    input.applicantName || `${firstName} ${surname}`.trim(),
    80
  );
  const chessComUsername = input.chessComUsername
    ? sanitizeText(input.chessComUsername, 60)
    : '';
  const lichessUsername = input.lichessUsername
    ? sanitizeText(input.lichessUsername, 60)
    : '';
  const mainPlatform = input.mainPlatform;
  const teamName = input.teamName ? sanitizeText(input.teamName, 80) : '';
  const combinedHandle = [
    !isNotApplicableHandle(chessComUsername) ? `Chess.com: ${chessComUsername}` : '',
    !isNotApplicableHandle(lichessUsername) ? `Lichess: ${lichessUsername}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const platformHandle = sanitizeText(input.platformHandle || combinedHandle, 80);
  const teamPreference2026 = input.teamPreference2026
    ? sanitizeText(input.teamPreference2026, 60)
    : '';
  const suggestions = input.suggestions ? sanitizeText(input.suggestions, 600) : '';
  const contactPhone = input.contactPhone ? sanitizeText(input.contactPhone, 32) : '';
  const contactEmail = sanitizeText(input.contactEmail, 120);
  const notes = input.notes ? sanitizeText(input.notes, 600) : '';

  if (applicantName.length < 2) {
    throw new Error('Please enter your first name and surname.');
  }
  if (isNotApplicableHandle(chessComUsername) && isNotApplicableHandle(lichessUsername)) {
    throw new Error('You must have at least one Chess.com or Lichess account to participate.');
  }
  if (mainPlatform === 'Chess.com' && isNotApplicableHandle(chessComUsername)) {
    throw new Error('Please enter your Chess.com username since you selected Chess.com as your main account.');
  }
  if (mainPlatform === 'Lichess' && isNotApplicableHandle(lichessUsername)) {
    throw new Error('Please enter your Lichess username since you selected Lichess as your main account.');
  }
  if (platformHandle.length < 2) {
    throw new Error('Please enter your Chess.com or Lichess username.');
  }
  if (!EMAIL_REGEX.test(contactEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  let estimatedRating: number | undefined;
  if (input.estimatedRating !== undefined && !Number.isNaN(input.estimatedRating)) {
    estimatedRating = Math.min(3500, Math.max(300, Math.round(input.estimatedRating)));
  }

  return {
    applicantName,
    firstName,
    surname,
    chessComUsername,
    lichessUsername,
    mainPlatform,
    playedIn2026: input.playedIn2026,
    teamPreference2026,
    suggestions,
    teamName,
    platformHandle,
    estimatedRating,
    contactPhone,
    contactEmail,
    notes,
  };
}
