import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowLeft, CheckCircle2, LogIn, Users } from 'lucide-react';
import { submitRegistration } from '../lib/leagueService';
import { SEASON_2026_LINEUPS } from '../lib/seedData';
import { MainPlatform } from '../lib/types';
import { isNotApplicableHandle } from '../lib/validation';
import { TeamCrest } from './TeamCrest';

interface RegistrationPageProps {
  user: User | null;
  hasRegistered: boolean;
  onSignIn: () => Promise<void>;
  onBack: () => void;
  onSubmitted: () => void;
  onOpenProfile: () => void;
}

export const RegistrationPage: React.FC<RegistrationPageProps> = ({
  user,
  hasRegistered,
  onSignIn,
  onBack,
  onSubmitted,
  onOpenProfile,
}) => {
  const [firstName, setFirstName] = useState('');
  const [surname, setSurname] = useState('');
  const [chessComUsername, setChessComUsername] = useState('');
  const [lichessUsername, setLichessUsername] = useState('');
  const [mainPlatform, setMainPlatform] = useState<MainPlatform | ''>('');
  const [contactPhone, setContactPhone] = useState('');
  const [playedIn2026, setPlayedIn2026] = useState<'Yes' | 'No' | ''>('');
  const [teamPreference2026, setTeamPreference2026] = useState<
    'Stay in the team I was part of' | 'Join a new team' | ''
  >('');
  const [teamSelection, setTeamSelection] = useState('');
  const [customTeamName, setCustomTeamName] = useState('');
  const [suggestions, setSuggestions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      setErrorMsg('Please sign in with Google before submitting your registration.');
      return;
    }

    const cleanFirst = firstName.trim();
    const cleanSurname = surname.trim();
    const cleanChessCom = chessComUsername.trim();
    const cleanLichess = lichessUsername.trim();
    const cleanPhone = contactPhone.trim();

    if (!cleanFirst || !cleanSurname) {
      setErrorMsg('Please enter both your First Name and Surname.');
      return;
    }

    if (!cleanChessCom || !cleanLichess) {
      setErrorMsg(
        'Please complete both username fields (enter "N/A" if you do not have an account on one of the platforms).'
      );
      return;
    }

    if (isNotApplicableHandle(cleanChessCom) && isNotApplicableHandle(cleanLichess)) {
      setErrorMsg(
        'You must have at least one Chess.com or Lichess account to participate in the tournament.'
      );
      return;
    }

    if (!mainPlatform) {
      setErrorMsg('Please select the main account you will use in the tournament.');
      return;
    }

    if (mainPlatform === 'Chess.com' && isNotApplicableHandle(cleanChessCom)) {
      setErrorMsg(
        'You selected Chess.com as your main account, so please enter a valid Chess.com username instead of N/A.'
      );
      return;
    }

    if (mainPlatform === 'Lichess' && isNotApplicableHandle(cleanLichess)) {
      setErrorMsg(
        'You selected Lichess as your main account, so please enter a valid Lichess username instead of N/A.'
      );
      return;
    }

    if (cleanPhone.length < 7) {
      setErrorMsg('Please enter a valid WhatsApp number.');
      return;
    }

    if (!playedIn2026) {
      setErrorMsg('Please indicate whether you participated in the 2026 season.');
      return;
    }

    if (playedIn2026 === 'Yes' && !teamPreference2026) {
      setErrorMsg(
        'Please indicate whether you would like to play in your 2026 team or join a different team.'
      );
      return;
    }

    if (!teamSelection) {
      setErrorMsg('Please select your preferred team option.');
      return;
    }

    if (teamSelection === 'Other' && !customTeamName.trim()) {
      setErrorMsg('Please enter the name of the new team you want to register.');
      return;
    }

    const resolvedTeamName =
      teamSelection === 'Other'
        ? customTeamName.trim()
        : teamSelection === 'Any'
          ? ''
          : teamSelection;

    const combinedHandle = [
      !isNotApplicableHandle(cleanChessCom) ? `Chess.com: ${cleanChessCom}` : '',
      !isNotApplicableHandle(cleanLichess) ? `Lichess: ${cleanLichess}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    setSubmitting(true);
    try {
      await submitRegistration(user.uid, user.email || '', {
        type: 'player',
        applicantName: `${cleanFirst} ${cleanSurname}`.trim(),
        firstName: cleanFirst,
        surname: cleanSurname,
        chessComUsername: cleanChessCom,
        lichessUsername: cleanLichess,
        mainPlatform,
        playedIn2026,
        teamPreference2026: playedIn2026 === 'Yes' ? teamPreference2026 : '',
        suggestions: suggestions.trim(),
        teamName: resolvedTeamName,
        preferredShield: 'Any',
        preferredBoard: 'Board 1',
        platformHandle: combinedHandle,
        contactPhone: cleanPhone,
        contactEmail: (user.email || '').trim(),
      });
      onSubmitted();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-16">
      {/* Dark Page Header */}
      <section className="bg-[#060B14] text-white border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 lg:py-10">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Championship</span>
          </button>

          <p className="mt-4 text-xs font-semibold tracking-wide text-[#38BDF8]">
            2027 Entries Open
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            United Chess Championship 2027 Registration
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Complete the official individual player entry form below. Returning 2026 players can choose to remain with their previous squad or request a transfer.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 space-y-10">
        {/* Already registered banner if navigating back manually */}
        {hasRegistered && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-900">
                  Your 2027 registration has already been submitted
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  You can inspect your entry details, assigned squad, and tournament stats on your Profile page.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenProfile}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              Open My Profile
            </button>
          </div>
        )}

        {/* Main Registration Form */}
        {!user ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-xs">
            <h2 className="font-display text-xl font-bold text-[#0B1320]">
              Google Sign-In Required
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              Sign in with your Google account to submit your official 2027 entry and link your player profile.
            </p>
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="mt-5 inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {/* Signed-in Account Banner */}
            <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 shadow-xs flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#0B1320]">
                  Individual Player Registration
                </p>
                <p className="text-xs text-slate-500">
                  Signed in as {user.email}
                </p>
              </div>
              <span className="text-xs text-rose-600 font-medium">
                * Required field
              </span>
            </div>

            {/* Card 1 & 2: First Name & Surname */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <label className="block text-sm font-semibold text-[#0B1320]">
                  First Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Your answer"
                  className="mt-3 w-full border-b border-slate-300 pb-2 text-sm text-[#0B1320] placeholder:text-slate-400 focus:outline-none focus:border-[#0096C7]"
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <label className="block text-sm font-semibold text-[#0B1320]">
                  Surname <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  placeholder="Your answer"
                  className="mt-3 w-full border-b border-slate-300 pb-2 text-sm text-[#0B1320] placeholder:text-slate-400 focus:outline-none focus:border-[#0096C7]"
                />
              </div>
            </div>

            {/* Card 3 & 4: Chess.com Username & Lichess Username */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <label className="block text-sm font-semibold text-[#0B1320]">
                  Chess.com Username <span className="text-rose-600">*</span>
                </label>
                <p className="text-[11px] text-slate-500 mt-1">
                  Enter &ldquo;N/A&rdquo; if you do not have a Chess.com account.
                </p>
                <input
                  type="text"
                  required
                  value={chessComUsername}
                  onChange={(e) => setChessComUsername(e.target.value)}
                  placeholder="Username or N/A"
                  className="mt-2.5 w-full border-b border-slate-300 pb-2 text-sm text-[#0B1320] placeholder:text-slate-400 focus:outline-none focus:border-[#0096C7]"
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <label className="block text-sm font-semibold text-[#0B1320]">
                  Lichess Username <span className="text-rose-600">*</span>
                </label>
                <p className="text-[11px] text-slate-500 mt-1">
                  Enter &ldquo;N/A&rdquo; if you do not have a Lichess account (at least one account required).
                </p>
                <input
                  type="text"
                  required
                  value={lichessUsername}
                  onChange={(e) => setLichessUsername(e.target.value)}
                  placeholder="Username or N/A"
                  className="mt-2.5 w-full border-b border-slate-300 pb-2 text-sm text-[#0B1320] placeholder:text-slate-400 focus:outline-none focus:border-[#0096C7]"
                />
              </div>
            </div>

            {/* Card 5 & 6: Main Tournament Account + WhatsApp Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <p className="text-sm font-semibold text-[#0B1320]">
                  Main account you will use in the tournament <span className="text-rose-600">*</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Your chosen account&apos;s username will be displayed as your UCC Profile name.
                </p>
                <div className="mt-3 space-y-2.5">
                  {(
                    [
                      { value: 'Chess.com', label: 'Chess.com account' },
                      { value: 'Lichess', label: 'Lichess account' },
                    ] as const
                  ).map((option) => (
                    <label
                      key={option.value}
                      className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="mainPlatform"
                        required
                        value={option.value}
                        checked={mainPlatform === option.value}
                        onChange={() => setMainPlatform(option.value)}
                        className="w-4 h-4 accent-[#0096C7]"
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <label className="block text-sm font-semibold text-[#0B1320]">
                    WhatsApp Number <span className="text-rose-600">*</span>
                  </label>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Used for matchweek scheduling and official tournament updates.
                  </p>
                </div>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="e.g. +27 82 123 4567"
                  className="mt-4 w-full border-b border-slate-300 pb-2 text-sm text-[#0B1320] placeholder:text-slate-400 focus:outline-none focus:border-[#0096C7]"
                />
              </div>
            </div>

            {/* Card 7: Participated in 2026? */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <p className="text-sm font-semibold text-[#0B1320]">
                Did you participate in the 2026 season of the United Chess Championship?{' '}
                <span className="text-rose-600">*</span>
              </p>
              <div className="mt-3 space-y-2.5">
                {(['Yes', 'No'] as const).map((option) => (
                  <label
                    key={option}
                    className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="playedIn2026"
                      required
                      value={option}
                      checked={playedIn2026 === option}
                      onChange={() => {
                        setPlayedIn2026(option);
                        setTeamSelection('');
                        setCustomTeamName('');
                        if (option === 'No') {
                          setTeamPreference2026('');
                        }
                      }}
                      className="w-4 h-4 accent-[#0096C7]"
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Card 8: Conditional 2026 Team Preference */}
            {playedIn2026 === 'Yes' && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <p className="text-sm font-semibold text-[#0B1320]">
                  Would you like to play in the team you were part of, or would you like to join a different team?{' '}
                  <span className="text-rose-600">*</span>
                </p>
                <div className="mt-3 space-y-2.5">
                  {(
                    ['Stay in the team I was part of', 'Join a new team'] as const
                  ).map((option) => (
                    <label
                      key={option}
                      className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="teamPreference2026"
                        required
                        value={option}
                        checked={teamPreference2026 === option}
                        onChange={() => {
                          setTeamPreference2026(option);
                          setTeamSelection('');
                          setCustomTeamName('');
                        }}
                        className="w-4 h-4 accent-[#0096C7]"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Card 9: Preferred Team Only */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
              <div>
                <label className="block text-sm font-semibold text-[#0B1320]">
                  Preferred Team <span className="text-rose-600">*</span>
                </label>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Select an existing club, choose &ldquo;No preference&rdquo;, or select &ldquo;Other&rdquo; to register a new team.
                </p>
              </div>

              <select
                required
                value={teamSelection}
                onChange={(e) => {
                  setTeamSelection(e.target.value);
                  if (e.target.value !== 'Other') {
                    setCustomTeamName('');
                  }
                }}
                className="w-full sm:max-w-md px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-[#0B1320] focus:outline-none focus:border-[#0096C7]"
              >
                <option value="">Select a team...</option>
                <option value="Any">No preference (assign me to any team)</option>
                {SEASON_2026_LINEUPS.map((t) => (
                  <option key={t.teamName} value={t.teamName}>
                    {t.teamName}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>

              {teamSelection === 'Other' && (
                <div className="pt-2 sm:max-w-md">
                  <label className="block text-xs font-semibold text-[#0B1320] mb-1">
                    New Team Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customTeamName}
                    onChange={(e) => setCustomTeamName(e.target.value)}
                    placeholder="Enter the name of the new team you want to register"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-[#0B1320] focus:outline-none focus:border-[#0096C7]"
                  />
                </div>
              )}
            </div>

            {/* Card 10: Suggestions (Optional) */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <label className="block text-sm font-semibold text-[#0B1320]">
                Do you have any suggestions on how to improve the United Chess Championship?
              </label>
              <textarea
                rows={2}
                value={suggestions}
                onChange={(e) => setSuggestions(e.target.value)}
                placeholder="Your answer (optional)"
                className="mt-3 w-full border-b border-slate-300 pb-2 text-sm text-[#0B1320] placeholder:text-slate-400 focus:outline-none focus:border-[#0096C7]"
              />
            </div>

            {errorMsg && (
              <p className="text-sm font-medium text-rose-600">{errorMsg}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-slate-500">
                Upon submission, you will be returned to the Championship Hub and your Player Profile will unlock in the header.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 text-sm font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Registration...' : 'Submit Registration'}
              </button>
            </div>
          </form>
        )}

        {/* 2026 Season Teams & Latest Lineups Reference */}
        <section className="pt-4 border-t border-slate-200 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0B1320] text-[#38BDF8] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0077B6]">
                Squad Reference
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1320]">
                2026 Season Teams &amp; Latest Lineups
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Starting Boards 1–3 reflect each team&apos;s final 2026 appearance (Grand Final, Bronze Final, or Week 14), with all additional squad members who featured during 2026 listed as Reserves.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SEASON_2026_LINEUPS.map((club) => (
              <div
                key={club.teamName}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3 min-w-0">
                    <TeamCrest teamName={club.teamName} size="md" />
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[#0B1320] truncate">
                        {club.teamName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {club.shield} Shield · {club.stageReached}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500">Board 1</span>
                    <span className="font-semibold text-[#0B1320]">{club.board1}</span>
                  </div>
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500">Board 2</span>
                    <span className="font-semibold text-[#0B1320]">{club.board2}</span>
                  </div>
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-500">Board 3</span>
                    <span className="font-semibold text-[#0B1320]">{club.board3}</span>
                  </div>
                  <div className="py-1.5 flex items-start justify-between gap-3">
                    <span className="font-semibold text-slate-500 shrink-0">
                      {club.reserves.length > 1 ? 'Reserves' : 'Reserve'}
                    </span>
                    <span className="font-medium text-slate-700 text-right">
                      {club.reserves.length > 0 ? club.reserves.join(', ') : '—'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
