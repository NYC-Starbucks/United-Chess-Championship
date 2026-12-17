import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Database,
  History,
  Home,
  Mail,
  Menu,
  Shield,
  ShieldCheck,
  Trophy,
  User as UserIcon,
  X,
} from 'lucide-react';
import { StandingsTab } from './StandingsPage';

interface NavbarProps {
  user: User | null;
  profileName?: string;
  hasRegistered: boolean;
  isAdmin: boolean;
  onOpenHostDesk: () => void;
  onOpenRegister: () => void;
  onOpenProfile: () => void;
  onOpenGamesDb: () => void;
  onOpenStandings: (tab: StandingsTab) => void;
  onOpenSchedule: () => void;
  onOpenHistory: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  onNavigateHome?: (hashTarget?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  profileName,
  hasRegistered,
  isAdmin,
  onOpenHostDesk,
  onOpenRegister,
  onOpenProfile,
  onOpenGamesDb,
  onOpenStandings,
  onOpenSchedule,
  onOpenHistory,
  onOpenAbout,
  onOpenContact,
  onNavigateHome,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [standingsExpanded, setStandingsExpanded] = useState(true);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const closeAndRun = (fn: () => void) => {
    setMenuOpen(false);
    fn();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left Zone: Top-left 3-bar Menu Trigger + Brand Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              title="Open menu"
              className="p-2 -ml-1 rounded-lg border border-slate-200 bg-white text-[#0B1320] hover:border-[#0096C7] hover:text-[#0077B6] transition-colors shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href="#top"
              onClick={(e) => {
                if (onNavigateHome) {
                  e.preventDefault();
                  onNavigateHome('#top');
                }
              }}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0096C7] rounded-md"
            >
              <img
                src="/assets/aistudio/United_Chess_Championship_Logo_d3884d32.png"
                alt="United Chess Championship Logo"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-md object-contain bg-[#060B14] p-0.5 shrink-0"
              />
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0B1320] whitespace-nowrap shrink-0">
                United Chess Championship
              </span>
            </a>
          </div>

          {/* Right Zone: Quick Utility Links + Register / Profile */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600">
              <button
                type="button"
                onClick={onOpenGamesDb}
                className="hover:text-[#0096C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Games DB
              </button>
              <button
                type="button"
                onClick={onOpenHostDesk}
                className="inline-flex items-center gap-1.5 hover:text-[#0096C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isAdmin && <ShieldCheck className="w-4 h-4 text-[#0096C7]" />}
                <span>Host Desk</span>
              </button>
            </nav>

            {!hasRegistered && (
              <button
                type="button"
                onClick={onOpenRegister}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Register
              </button>
            )}

            {user && (
              <button
                type="button"
                onClick={onOpenProfile}
                title="Open My Profile"
                aria-label="Open My Profile"
                className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 hover:border-[#0096C7] transition-colors shrink-0 cursor-pointer"
              >
                {user.photoURL && !avatarFailed ? (
                  <img
                    src={user.photoURL}
                    alt={profileName || user.displayName || 'Profile'}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#0B1320] text-[#38BDF8] flex items-center justify-center">
                    <UserIcon className="w-3.5 h-3.5" />
                  </span>
                )}
                <span className="hidden sm:inline text-xs font-semibold text-[#0B1320] max-w-[130px] truncate">
                  {profileName || user.displayName?.split(' ')[0] || 'Profile'}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Left Slide-Out Championship Menu Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-[#060B14]/65 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <aside className="relative z-10 w-80 max-w-[85vw] bg-white h-full shadow-2xl border-r border-slate-200 flex flex-col">
            <div className="px-5 py-4 bg-[#060B14] text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/United_Chess_Championship_Logo_d3884d32.png"
                  alt="UCC Logo"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-md object-contain bg-[#0B1320] p-0.5"
                />
                <span className="font-display text-sm font-bold tracking-tight">
                  UCC Menu
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 text-sm">
              <button
                type="button"
                onClick={() =>
                  closeAndRun(() =>
                    onNavigateHome ? onNavigateHome('#top') : undefined
                  )
                }
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-[#0B1320] hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <Home className="w-4 h-4 text-[#0077B6]" />
                <span>Home · Matchweek Hub</span>
              </button>

              {/* Standings Expandable Group */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setStandingsExpanded((prev) => !prev)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-semibold text-[#0B1320] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Trophy className="w-4 h-4 text-[#0077B6]" />
                    <span>Standings</span>
                  </span>
                  {standingsExpanded ? (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {standingsExpanded && (
                  <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-200 space-y-1">
                    <button
                      type="button"
                      onClick={() => closeAndRun(() => onOpenStandings('overall'))}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-sky-50 hover:text-[#0077B6] transition-colors cursor-pointer text-left"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      <span>Main Tournament Standings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => closeAndRun(() => onOpenStandings('shields'))}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-sky-50 hover:text-[#0077B6] transition-colors cursor-pointer text-left"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>Shield Standings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        closeAndRun(() => onOpenStandings('individual'))
                      }
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-sky-50 hover:text-[#0077B6] transition-colors cursor-pointer text-left"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Individual Standings</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => closeAndRun(onOpenSchedule)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-[#0B1320] hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <Calendar className="w-4 h-4 text-[#0077B6]" />
                <span>Full 14-Week Schedule</span>
              </button>

              <button
                type="button"
                onClick={() => closeAndRun(onOpenGamesDb)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-[#0B1320] hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <Database className="w-4 h-4 text-[#0077B6]" />
                <span>Games Database</span>
              </button>

              <button
                type="button"
                onClick={() => closeAndRun(onOpenHistory)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-[#0B1320] hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <History className="w-4 h-4 text-[#0077B6]" />
                <span>Championship Roll of Honour</span>
              </button>

              <div className="my-2 border-t border-slate-200" />

              <button
                type="button"
                onClick={() => closeAndRun(onOpenAbout)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <BookOpen className="w-4 h-4 text-slate-500" />
                <span>About UCC (Official Rulebook)</span>
              </button>

              <button
                type="button"
                onClick={() => closeAndRun(onOpenContact)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <Mail className="w-4 h-4 text-slate-500" />
                <span>Contact</span>
              </button>

              <button
                type="button"
                onClick={() => closeAndRun(onOpenHostDesk)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <ShieldCheck className="w-4 h-4 text-[#0096C7]" />
                <span>Host Desk</span>
              </button>

              {user && (
                <button
                  type="button"
                  onClick={() => closeAndRun(onOpenProfile)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer text-left"
                >
                  <UserIcon className="w-4 h-4 text-[#0077B6]" />
                  <span>My Profile</span>
                </button>
              )}
            </div>

            {!hasRegistered && (
              <div className="p-4 border-t border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => closeAndRun(onOpenRegister)}
                  className="w-full py-2.5 px-4 text-xs font-semibold rounded-lg bg-[#0096C7] text-white hover:bg-[#0077B6] transition-colors cursor-pointer"
                >
                  Register for 2027 Season
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
};
