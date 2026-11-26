# Security Specification & Payload-First Verification

## 1. Data Invariants
1. A `StudentProfile` document at `/studentProfiles/{userId}` can only be created or modified by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`), with `uid == request.auth.uid` immutable after creation.
2. A `CustomProblem` document at `/customProblems/{problemId}` must reference `authorUid == request.auth.uid`, enforce exact 4-option arrays with bounded string lengths, restrict `correctIndex` to `0..3`, and disallow cross-user updates or deletions.
3. A `ClassroomReport` document at `/classroomReports/{reportId}` must match `uid == request.auth.uid`, use server timestamps (`request.time`), and restrict reads strictly to the owning student or verified teacher/admin.
4. No PII (`email`, `phone`, `address`) is stored in shared collections (`/customProblems`, `/studentProfiles`, `/classroomReports`).

## 2. Adversarial Payloads ("Dirty Dozen" Verification Matrix)
1. **Identity Spoofing on Profile**: Creating `/studentProfiles/other_uid` with `uid: "other_uid"` -> Rejected (`userId == request.auth.uid`).
2. **Unverified Email Write**: Creating `/customProblems/p1` with `email_verified: false` -> Rejected (`isVerifiedUser()`).
3. **Ghost / Shadow Field Injection**: Updating `/studentProfiles/{uid}` with extra field `isAdmin: true` -> Rejected (`hasOnly` & `affectedKeys().hasOnly`).
4. **Immutable Author Hijack**: Updating `/customProblems/{id}` attempting to change `authorUid` -> Rejected (`incoming().authorUid == existing().authorUid`).
5. **Timestamp Forgery**: Creating `/customProblems/{id}` with client-supplied past `createdAt` -> Rejected (`incoming().createdAt == request.time`).
6. **ID Poisoning**: Writing `/customProblems/bad..id$123` -> Rejected (`isValidId` regex `^[a-zA-Z0-9_\-]+$`).
7. **Array Flooding (Denial of Wallet)**: Writing `solvedIds` with 500 elements -> Rejected (`data.solvedIds.size() <= 100`).
8. **Type Poisoning on Options**: Writing `options: [123, true, null, "x"]` -> Rejected (indices 0..3 strictly checked `is string`).
9. **Out-of-Bounds Score/Points**: Writing `points: 9999` or `score: -50` -> Rejected (`points >= 5 && points <= 25`, `score >= 0 && score <= 100000`).
10. **Blanket List Query Scraping**: Listing `/studentProfiles` as non-admin student -> Rejected unless `resource.data.uid == request.auth.uid`.
11. **Non-Owner Problem Deletion**: Deleting `/customProblems/{id}` authored by another student -> Rejected (`existing().authorUid == request.auth.uid`).
12. **Admin Privilege Escalation**: Writing `/admins/{uid}` from client SDK -> Rejected (`allow write: if false`).
