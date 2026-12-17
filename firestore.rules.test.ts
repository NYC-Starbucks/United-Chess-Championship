/**
 * Security Rules Verification Spec for United Chess Championship 2027.
 * Documents the 12 Dirty Dozen adversarial test assertions enforced by firestore.rules.
 */

export interface SecurityAssertionCase {
  id: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: 'anonymous' | 'verified_user_a' | 'verified_user_b' | 'unverified_admin_email' | 'admin';
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: SecurityAssertionCase[] = [
  {
    id: 'DD-01-anon-league-write',
    targetPath: '/leagues/ucc-2027',
    operation: 'create',
    actor: 'anonymous',
    payload: { id: 'ucc-2027', name: 'Hijacked', season: '2027', currentWeek: 1, totalWeeks: 14, seasonStarted: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02-user-fixture-score-tamper',
    targetPath: '/fixtures/w1-m1',
    operation: 'update',
    actor: 'verified_user_a',
    payload: { status: 'completed', homeBoard1Score: 1, awayBoard1Score: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03-registration-shadow-field',
    targetPath: '/registrations/reg-shadow',
    operation: 'create',
    actor: 'verified_user_a',
    payload: {
      id: 'reg-shadow',
      type: 'player',
      applicantName: 'Player One',
      preferredShield: 'Christchurch',
      preferredBoard: 'Board 1',
      platformHandle: 'p1_chess',
      contactPhone: '+27640000000',
      contactEmail: 'p1@example.com',
      ownerUid: 'user-a',
      status: 'pending',
      isAdminBypass: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04-registration-uid-spoof',
    targetPath: '/registrations/reg-spoof',
    operation: 'create',
    actor: 'verified_user_a',
    payload: {
      id: 'reg-spoof',
      type: 'player',
      applicantName: 'Spoofer',
      preferredShield: 'Malvern',
      preferredBoard: 'Board 2',
      platformHandle: 'spoofer',
      contactPhone: '+27640000001',
      contactEmail: 'spoof@example.com',
      ownerUid: 'user-b',
      status: 'pending',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05-registration-self-approve',
    targetPath: '/registrations/reg-approve',
    operation: 'create',
    actor: 'verified_user_a',
    payload: {
      id: 'reg-approve',
      type: 'team',
      applicantName: 'Captain',
      preferredShield: 'Any',
      preferredBoard: 'Full Squad',
      platformHandle: 'cap1',
      contactPhone: '+27640000002',
      contactEmail: 'cap@example.com',
      ownerUid: 'user-a',
      status: 'approved',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06-pii-cross-user-get',
    targetPath: '/registrations/reg-owned-by-a',
    operation: 'get',
    actor: 'verified_user_b',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07-pii-blanket-list',
    targetPath: '/registrations',
    operation: 'list',
    actor: 'verified_user_b',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08-unverified-admin-email-spoof',
    targetPath: '/teams/crimson-kings',
    operation: 'update',
    actor: 'unverified_admin_email',
    payload: { name: 'Pwned Kings' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09-path-id-poisoning',
    targetPath: `/teams/${'a'.repeat(200)}`,
    operation: 'create',
    actor: 'admin',
    payload: { id: 'x', name: 'Bad', shortCode: 'BD', shield: 'Malvern', primaryColor: '#000000', secondaryColor: '#ffffff', seedOrder: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10-video-xss-url',
    targetPath: '/videos/vid-1',
    operation: 'create',
    actor: 'admin',
    payload: {
      id: 'vid-1',
      title: 'Bad Video',
      week: 1,
      category: 'Weekly Review',
      youtubeUrl: 'https://evil.example.com/phish',
      publishedDate: '2027-01-10',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11-registration-time-spoof',
    targetPath: '/registrations/reg-time',
    operation: 'create',
    actor: 'verified_user_a',
    payload: {
      id: 'reg-time',
      type: 'player',
      applicantName: 'Backdater',
      preferredShield: 'Any',
      preferredBoard: 'Reserve',
      platformHandle: 'backdater',
      contactPhone: '+27640000009',
      contactEmail: 'back@example.com',
      ownerUid: 'user-a',
      status: 'pending',
      createdAt: '2020-01-01T00:00:00.000Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12-admin-privilege-escalation',
    targetPath: '/admins/user-a',
    operation: 'create',
    actor: 'verified_user_a',
    payload: { uid: 'user-a', email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];
