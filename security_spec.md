# Security Specification & Payload-First TDD

## 1. Data Invariants
1. Public school content (`site_config`, `sections`, `majors`, `news`, `videos`, `activities`, `media`) is readable by anyone, contains zero user PII, and is writable ONLY by verified admins (`isAdmin()`).
2. `inquiries` contains visitor PII (`studentName`, `email`, `phone`). Anyone may submit a new inquiry with `status == 'baru'`, `createdAt == request.time`, and `ownerUid == ''` (or matching verified `request.auth.uid`), while reading or listing inquiries is restricted to `isAdmin()` or the submitting verified owner (`ownerUid == request.auth.uid`). Updating or deleting inquiries is strictly restricted to `isAdmin()`.
3. `users/{uid}` contains authenticated user PII (`email`, `displayName`) and saved bookmarks (`savedMajorIds`, `savedNewsIds`). Reading and writing is strictly restricted to the verified owner (`request.auth.uid == uid`) or `isAdmin()`; listing `users` is strictly restricted to `isAdmin()`.
4. `admins` is readable and writable only by `isAdmin()` (or self-get for checking role). Self-escalation to admin is strictly forbidden.
5. All document IDs are validated with `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars) on single-document operations.
6. Every string field enforces strict `.size()` bounds; every write enforces `hasOnly()` / `hasAll()` to reject ghost fields.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `/site_config/main` -> PERMISSION_DENIED
2. Non-admin verified Google user write to `/news/news-1` -> PERMISSION_DENIED
3. Unverified email spoof (`email == 'devlover0594@gmail.com'`, `email_verified == false`) write to `/majors/rpl` -> PERMISSION_DENIED
4. Shadow/ghost field injection (`isAdmin: true`) in `/inquiries/inq-1` create -> PERMISSION_DENIED
5. Inquiry created with pre-approved status (`status: 'selesai'`) -> PERMISSION_DENIED
6. Client-spoofed `ownerUid` on `/inquiries/inq-1` create (`ownerUid: 'other-uid'`) -> PERMISSION_DENIED
7. Non-admin reading/listing another user's `/inquiries` or `/users/{otherUid}` -> PERMISSION_DENIED
8. Resource poisoning: 1MB string in `news.title` or `inquiry.message` -> PERMISSION_DENIED
9. Invalid document ID (`../../../etc/passwd` or >128 chars) on `/majors/{id}` -> PERMISSION_DENIED
10. Self-escalation: signed-in non-admin writing to `/admins/{uid}` -> PERMISSION_DENIED
11. Invalid `themeConcept` or `accountType` enum value (`"admin"`) in `/site_config/main` or `/users/{uid}` -> PERMISSION_DENIED
12. Client-spoofed `updatedAt` timestamp in `/sections/sec-hero` or `/users/{uid}` -> PERMISSION_DENIED
