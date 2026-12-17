import { Registration } from './types';

export class SheetsAuthError extends Error {
  constructor(message = 'Your Google Sheets session expired. Please reconnect.') {
    super(message);
    this.name = 'SheetsAuthError';
  }
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  sheets: string[];
  url: string;
}

export type SheetSyncMode = 'append' | 'replace';

export interface SheetSyncResult {
  mode: SheetSyncMode;
  writtenCount: number;
  skippedCount: number;
  sheetName: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
}

const SHEET_HEADER_ROW = [
  'Registration ID',
  'Submitted At',
  'Status',
  'Entry Type',
  'First Name',
  'Surname',
  'Full Name',
  'Main Account',
  'Chess.com Username',
  'Lichess Username',
  'Played in 2026',
  '2026 Team Preference',
  'Preferred Team',
  'Preferred Shield',
  'Target Board',
  'WhatsApp Number',
  'Contact Email',
  'Suggestions',
];

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{15,120})/);
  if (urlMatch?.[1]) return urlMatch[1];

  if (/^[a-zA-Z0-9_-]{15,120}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

function escapeA1SheetName(sheetName: string): string {
  return `'${sheetName.replace(/'/g, "''")}'`;
}

function formatCreatedAt(createdAt: unknown): string {
  if (!createdAt) return '';
  if (typeof createdAt === 'object' && createdAt !== null && 'toDate' in createdAt) {
    const fn = (createdAt as { toDate?: () => Date }).toDate;
    if (typeof fn === 'function') {
      return fn.call(createdAt).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    }
  }
  if (typeof createdAt === 'string') return createdAt;
  return '';
}

function registrationToRow(reg: Registration): string[] {
  return [
    reg.id,
    formatCreatedAt(reg.createdAt),
    reg.status,
    reg.type === 'team' ? 'Full Squad' : 'Individual Player',
    reg.firstName ?? '',
    reg.surname ?? '',
    reg.applicantName ?? '',
    reg.mainPlatform ?? '',
    reg.chessComUsername ?? '',
    reg.lichessUsername ?? '',
    reg.playedIn2026 ?? '',
    reg.teamPreference2026 ?? '',
    reg.teamName ?? '',
    reg.preferredShield ?? '',
    reg.preferredBoard ?? '',
    reg.contactPhone ?? '',
    reg.contactEmail ?? '',
    reg.suggestions ?? '',
  ];
}

async function parseGoogleApiError(res: Response, fallback: string): Promise<Error> {
  if (res.status === 401) {
    return new SheetsAuthError('Your Google Sheets permission expired. Please reconnect.');
  }
  try {
    const body = (await res.json()) as { error?: { message?: string } };
    const msg = body?.error?.message;
    if (res.status === 403) {
      return new Error(
        msg || 'Access denied. Ensure you own or have edit permission on this Google Sheet.'
      );
    }
    if (res.status === 404) {
      return new Error('Google Sheet not found. Check the spreadsheet link or ID.');
    }
    return new Error(msg || fallback);
  } catch {
    return new Error(fallback);
  }
}

export async function fetchSpreadsheetMetadata(
  spreadsheetIdOrUrl: string,
  accessToken: string
): Promise<SpreadsheetMetadata> {
  const spreadsheetId = extractSpreadsheetId(spreadsheetIdOrUrl);
  if (!spreadsheetId) {
    throw new Error('Please paste a valid Google Sheets URL or Spreadsheet ID.');
  }

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=properties.title,sheets.properties.title`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    throw await parseGoogleApiError(res, 'Unable to load Google Sheet metadata.');
  }

  const data = (await res.json()) as {
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };

  const sheets = (data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  if (sheets.length === 0) {
    throw new Error('No sheet tabs were found in this Google Sheet.');
  }

  return {
    spreadsheetId,
    title: data.properties?.title || 'Untitled Spreadsheet',
    sheets,
    url: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
  };
}

export async function syncRegistrationsToSheet(params: {
  metadata: SpreadsheetMetadata;
  sheetName: string;
  registrations: Registration[];
  mode: SheetSyncMode;
  accessToken: string;
}): Promise<SheetSyncResult> {
  const { metadata, sheetName, registrations, mode, accessToken } = params;
  const baseUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    metadata.spreadsheetId
  )}`;
  const a1Tab = escapeA1SheetName(sheetName);

  if (mode === 'replace') {
    const clearRange = encodeURIComponent(`${a1Tab}!A:R`);
    const clearRes = await fetch(`${baseUrl}/values/${clearRange}:clear`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
    if (!clearRes.ok) {
      throw await parseGoogleApiError(clearRes, 'Failed to clear destination sheet tab.');
    }

    const values = [SHEET_HEADER_ROW, ...registrations.map(registrationToRow)];
    const writeRange = encodeURIComponent(`${a1Tab}!A1`);
    const writeRes = await fetch(
      `${baseUrl}/values/${writeRange}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values }),
      }
    );
    if (!writeRes.ok) {
      throw await parseGoogleApiError(writeRes, 'Failed to write registrations to Google Sheet.');
    }

    return {
      mode,
      writtenCount: registrations.length,
      skippedCount: 0,
      sheetName,
      spreadsheetTitle: metadata.title,
      spreadsheetUrl: metadata.url,
    };
  }

  // Append mode: inspect existing header & Column A IDs first so we never duplicate rows
  const readRange = encodeURIComponent(`${a1Tab}!A1:A2000`);
  const readRes = await fetch(`${baseUrl}/values/${readRange}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!readRes.ok) {
    throw await parseGoogleApiError(readRes, 'Failed to inspect existing rows in Google Sheet.');
  }

  const readJson = (await readRes.json()) as { values?: string[][] };
  const colA = readJson.values ?? [];
  const hasHeader = colA.length > 0 && colA[0].some((cell) => cell.trim().length > 0);
  const existingIds = new Set(
    colA.slice(hasHeader ? 1 : 0).map((row) => (row[0] ?? '').trim()).filter(Boolean)
  );

  const newRegs = registrations.filter((r) => !existingIds.has(r.id));
  const rowsToAppend: string[][] = [];
  if (!hasHeader) {
    rowsToAppend.push(SHEET_HEADER_ROW);
  }
  for (const r of newRegs) {
    rowsToAppend.push(registrationToRow(r));
  }

  if (rowsToAppend.length > 0) {
    const appendRange = encodeURIComponent(`${a1Tab}!A1`);
    const appendRes = await fetch(
      `${baseUrl}/values/${appendRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: rowsToAppend }),
      }
    );
    if (!appendRes.ok) {
      throw await parseGoogleApiError(appendRes, 'Failed to append rows to Google Sheet.');
    }
  }

  return {
    mode,
    writtenCount: newRegs.length,
    skippedCount: registrations.length - newRegs.length,
    sheetName,
    spreadsheetTitle: metadata.title,
    spreadsheetUrl: metadata.url,
  };
}
