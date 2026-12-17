import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  clearSheetsAccessToken,
  connectGoogleSheets,
  getSheetsAccessToken,
} from '../lib/firebase';
import {
  fetchSpreadsheetMetadata,
  SheetsAuthError,
  SheetSyncMode,
  SheetSyncResult,
  SpreadsheetMetadata,
  syncRegistrationsToSheet,
} from '../lib/googleSheetsService';
import { Registration } from '../lib/types';

const SHEET_URL_PREF_KEY = 'ucc_2027_sheets_target_url';

interface GoogleSheetsSyncPanelProps {
  registrations: Registration[];
}

export const GoogleSheetsSyncPanel: React.FC<GoogleSheetsSyncPanelProps> = ({
  registrations,
}) => {
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    getSheetsAccessToken()
  );
  const [sheetInput, setSheetInput] = useState<string>(() => {
    try {
      return localStorage.getItem(SHEET_URL_PREF_KEY) || '';
    } catch {
      return '';
    }
  });
  const [metadata, setMetadata] = useState<SpreadsheetMetadata | null>(null);
  const [selectedTab, setSelectedTab] = useState<string>('');
  const [syncMode, setSyncMode] = useState<SheetSyncMode>('append');
  const [connecting, setConnecting] = useState(false);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<SheetSyncResult | null>(null);

  useEffect(() => {
    try {
      if (sheetInput.trim()) {
        localStorage.setItem(SHEET_URL_PREF_KEY, sheetInput.trim());
      }
    } catch {
      // Ignore storage errors
    }
  }, [sheetInput]);

  const handleConnect = async () => {
    setErrorMsg(null);
    setConnecting(true);
    try {
      const token = await connectGoogleSheets();
      setAccessToken(token);
      if (sheetInput.trim()) {
        setLoadingSheet(true);
        try {
          const meta = await fetchSpreadsheetMetadata(sheetInput, token);
          setMetadata(meta);
          setSelectedTab(meta.sheets[0] ?? '');
        } catch (err) {
          if (err instanceof SheetsAuthError) {
            clearSheetsAccessToken();
            setAccessToken(null);
          }
          setErrorMsg(err instanceof Error ? err.message : 'Failed to load spreadsheet.');
        } finally {
          setLoadingSheet(false);
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Google Sheets sign-in was cancelled.'
      );
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    clearSheetsAccessToken();
    setAccessToken(null);
    setMetadata(null);
    setSelectedTab('');
    setConfirmOpen(false);
    setSyncResult(null);
    setErrorMsg(null);
  };

  const handleLoadSpreadsheet = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!accessToken) return;
    setErrorMsg(null);
    setSyncResult(null);
    setLoadingSheet(true);
    try {
      const meta = await fetchSpreadsheetMetadata(sheetInput, accessToken);
      setMetadata(meta);
      setSelectedTab((prev) =>
        prev && meta.sheets.includes(prev) ? prev : meta.sheets[0] ?? ''
      );
    } catch (err) {
      if (err instanceof SheetsAuthError) {
        clearSheetsAccessToken();
        setAccessToken(null);
        setMetadata(null);
      }
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load Google Sheet.');
    } finally {
      setLoadingSheet(false);
    }
  };

  const handleConfirmTransfer = async () => {
    if (!accessToken || !metadata || !selectedTab) return;
    setConfirmOpen(false);
    setErrorMsg(null);
    setSyncResult(null);
    setSyncing(true);
    try {
      const result = await syncRegistrationsToSheet({
        metadata,
        sheetName: selectedTab,
        registrations,
        mode: syncMode,
        accessToken,
      });
      setSyncResult(result);
    } catch (err) {
      if (err instanceof SheetsAuthError) {
        clearSheetsAccessToken();
        setAccessToken(null);
        setMetadata(null);
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to transfer registrations.'
      );
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="border border-slate-200 rounded-xl bg-slate-50/70 p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0096C7]/10 border border-[#0096C7]/25 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-4 h-4 text-[#0096C7]" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-[#0B1320]">
              Transfer Registrations to Google Sheets
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sync logged 2027 entries ({registrations.length} total) directly to an external Google Sheet you control.
            </p>
          </div>
        </div>

        {accessToken && (
          <button
            type="button"
            onClick={handleDisconnect}
            className="self-start sm:self-auto px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            Disconnect Sheets
          </button>
        )}
      </div>

      {!accessToken ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-3.5">
          <p className="text-xs text-slate-600">
            Authorize Google Sheets access with your tournament organizer Google account to load a spreadsheet and transfer entries.
          </p>
          <button
            type="button"
            disabled={connecting}
            onClick={() => void handleConnect()}
            className="inline-flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors shrink-0 cursor-pointer disabled:opacity-60"
          >
            {connecting ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#0096C7]" />
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            <span>{connecting ? 'Connecting...' : 'Sign in with Google'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3 bg-white border border-slate-200 rounded-lg p-3.5">
          <form
            onSubmit={(e) => void handleLoadSpreadsheet(e)}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={sheetInput}
              onChange={(e) => setSheetInput(e.target.value)}
              placeholder="Paste external Google Sheet URL or Spreadsheet ID..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0B1320] focus:outline-none focus:border-[#0096C7]"
            />
            <button
              type="submit"
              disabled={loadingSheet || !sheetInput.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1320] bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg cursor-pointer disabled:opacity-50 shrink-0"
            >
              {loadingSheet ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              Load Sheet Tabs
            </button>
          </form>

          {metadata && (
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-slate-500">Target Spreadsheet: </span>
                  <span className="font-semibold text-[#0B1320]">{metadata.title}</span>
                </div>
                <a
                  href={metadata.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0096C7] hover:underline font-medium"
                >
                  Open Sheet <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Destination Tab
                  </label>
                  <select
                    value={selectedTab}
                    onChange={(e) => setSelectedTab(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0B1320] focus:outline-none focus:border-[#0096C7]"
                  >
                    {metadata.sheets.map((tabName) => (
                      <option key={tabName} value={tabName}>
                        {tabName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Transfer Mode
                  </label>
                  <select
                    value={syncMode}
                    onChange={(e) => setSyncMode(e.target.value as SheetSyncMode)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0B1320] focus:outline-none focus:border-[#0096C7]"
                  >
                    <option value="append">Append New Entries Only (Skip Duplicates)</option>
                    <option value="replace">Replace All Tab Rows (Full Refresh)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-slate-500">
                  Columns: Registration ID, Submitted At, Status, Entry Type, Name, Main Account, Chess.com, Lichess, 2026 History, Team, Shield, Board, WhatsApp, Email, Suggestions.
                </p>
                <button
                  type="button"
                  disabled={syncing || registrations.length === 0 || !selectedTab}
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0096C7] hover:bg-[#007BA3] rounded-lg cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {syncing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                  )}
                  {syncing ? 'Transferring...' : 'Transfer to Google Sheet'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {syncResult && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>
              Transferred <strong>{syncResult.writtenCount}</strong> registration row
              {syncResult.writtenCount === 1 ? '' : 's'}
              {syncResult.skippedCount > 0
                ? ` (${syncResult.skippedCount} already synced)`
                : ''}{' '}
              to <strong>{syncResult.spreadsheetTitle}</strong> ({syncResult.sheetName}).
            </span>
          </div>
          <a
            href={syncResult.spreadsheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-emerald-800 underline shrink-0"
          >
            Open Google Sheet <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {/* Explicit user confirmation modal before writing to Google Sheets */}
      {confirmOpen && metadata && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-[#0B1320]">
                Confirm Google Sheets Transfer
              </h4>
              <p className="text-xs text-slate-600">
                Please confirm you want to update your Google Sheet with the logged 2027 registration data.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Spreadsheet:</span>
                <span className="font-semibold text-[#0B1320] text-right">
                  {metadata.title}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Sheet Tab:</span>
                <span className="font-semibold text-[#0B1320]">{selectedTab}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Entries in Desk:</span>
                <span className="font-semibold text-[#0B1320]">{registrations.length}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Action:</span>
                <span className="font-semibold text-[#0B1320] text-right">
                  {syncMode === 'replace'
                    ? 'Clear columns A:R and write all rows'
                    : 'Append unseen registrations to bottom'}
                </span>
              </div>
            </div>

            {syncMode === 'replace' && (
              <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Replace mode clears existing content in columns A–R of tab “{selectedTab}” before writing the full registration list.
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmTransfer()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0096C7] hover:bg-[#007BA3] rounded-lg cursor-pointer"
              >
                Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
