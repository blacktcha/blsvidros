# Security Specification — SerralhaPro

## 1. Data Invariants
1. Every document in `clients`, `suppliers`, `materials`, `quotes`, `transactions`, `contracts`, and `invoices` MUST belong to a single verified `ownerId == request.auth.uid`.
2. `users/{userId}` MUST only be readable and writable when `request.auth.uid == userId` and `email_verified == true`.
3. Every `create` MUST validate `createdAt == request.time` and `updatedAt == request.time`, and every `update` MUST preserve `ownerId` and `createdAt` immutably while requiring `updatedAt == request.time`.
4. Terminal states (`quotes.status == 'concluido'`, `contracts.status == 'assinado'`, `invoices.status == 'emitida'`) MUST lock documents against further client updates.
5. All string fields MUST enforce `.size()` limits, all document IDs MUST match `^[a-zA-Z0-9_-]+$`, and all arrays (`quotes.items <= 35`, `users.adServices <= 12`) MUST be strictly bounded.
6. Every `allow list` rule MUST enforce `resource.data.ownerId == request.auth.uid` directly in the security rule rather than delegating filtering to the client.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read/write to `/quotes/q1` -> `PERMISSION_DENIED`
2. Unverified email (`email_verified: false`) writing `/clients/c1` -> `PERMISSION_DENIED`
3. Identity spoofing: User A creating `/quotes/q2` with `ownerId: "userB"` -> `PERMISSION_DENIED`
4. Cross-tenant list query without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`
5. Cross-tenant `get` on `/clients/c_userB` -> `PERMISSION_DENIED`
6. Shadow field injection: `isVerified: true` or `adminOverride: true` on `/quotes/q1` -> `PERMISSION_DENIED`
7. Value poisoning: Negative `totalPrice` or 50KB `title` string -> `PERMISSION_DENIED`
8. Unbounded array attack: `quotes.items` with 100 items -> `PERMISSION_DENIED`
9. Path ID poisoning: Document ID containing `/` or >128 chars -> `PERMISSION_DENIED`
10. Timestamp spoofing: Setting `createdAt` in the past or future -> `PERMISSION_DENIED`
11. Immutable field mutation: Changing `ownerId` or `createdAt` during `update` -> `PERMISSION_DENIED`
12. Terminal state mutation: Updating a `quote` after `status == 'concluido'` or `contract` after `status == 'assinado'` -> `PERMISSION_DENIED`
