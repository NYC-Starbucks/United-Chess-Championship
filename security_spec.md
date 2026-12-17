# United Chess Championship 2027 — Security Specification

## 1. Data Invariants & Access Model
- Public read collections (no PII): `/leagues/{leagueId}`, `/teams/{teamId}`, `/players/{playerId}`, `/fixtures/{fixtureId}`, `/pastSeasons/{seasonId}`, `/news/{newsId}`, `/videos/{videoId}`.
- Strict Admin-only writes on all tournament/league management collections (`/leagues`, `/teams`, `/players`, `/fixtures`, `/pastSeasons`, `/news`, `/videos`, `/admins`).
- Admin authentication requires `request.auth != null && request.auth.token.email_verified == true` AND either `/admins/$(request.auth.uid)` exists OR `request.auth.token.email == 'njenjesichulu08@gmail.com'`.
- PII Isolation on `/registrations/{registrationId}`:
  - Contains `contactPhone`, `contactEmail`, `ownerEmail`.
  - Reads (`get` and `list`) restricted strictly to `isOwner(existing().ownerUid)` OR `isAdmin()`.
  - Creation restricted to signed-in verified users (`ownerUid == request.auth.uid`, `status == 'pending'`, `createdAt == request.time`, `updatedAt == request.time`).
  - Updates restricted strictly to `isAdmin()` (for reviewing/approving status) with `ownerUid`, `createdAt` immutable and `updatedAt == request.time`.
  - No blanket `allow list: if isSignedIn()`.

## 2. The "Dirty Dozen" Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Write to League**: Unauthenticated `setDoc('/leagues/ucc-2027', ...)` -> Denied.
2. **Non-Admin Fixture Score Manipulation**: Verified regular user updates `/fixtures/w1-f1` scores -> Denied (`!isAdmin()`).
3. **Ghost / Shadow Field Injection on Registration**: Signed-in user submits `/registrations/r1` with extra `isApproved: true` -> Denied (`hasOnly` check).
4. **Registration Identity Spoofing**: Signed-in user A creates `/registrations/r2` with `ownerUid: 'user-B'` -> Denied (`ownerUid == request.auth.uid`).
5. **Registration Self-Approval**: Signed-in user creates `/registrations/r3` with `status: 'approved'` -> Denied (`status == 'pending'`).
6. **PII Cross-User Read**: Signed-in user B calls `getDoc('/registrations/r1')` owned by user A -> Denied.
7. **PII Blanket List Scrape**: Signed-in regular user runs unfiltered `getDocs(collection(db, 'registrations'))` -> Denied.
8. **Spoofed Admin Email without Verified Flag**: Token `email: 'njenjesichulu08@gmail.com'`, `email_verified: false` attempts `/teams/team-1` write -> Denied.
9. **Path Variable Poisoning**: Request attempts write to `/teams/` with 200-char or `..` invalid ID -> Denied (`isValidId`).
10. **Non-YouTube URL Injection in Videos**: Malicious/admin client attempts `javascript:alert(1)` or non-YouTube URL in `/videos/v1.youtubeUrl` -> Denied (`matches` regex).
11. **Temporal Spoofing on Registration**: Client sets `createdAt` to past timestamp instead of `request.time` -> Denied.
12. **Privilege Escalation to `/admins/{uid}`**: Non-admin user attempts `setDoc('/admins/attackerUid', { role: 'admin' })` -> Denied.
