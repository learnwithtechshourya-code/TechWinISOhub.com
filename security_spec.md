# Security Specification — Tech WinISO Hub (Firestore Rules TDD)

## 1. Data Invariants
1. **Verified Admin Only**: Administrative access (`isAdmin()`) requires BOTH `request.auth.token.email == 'learnwithtechshourya@gmail.com'` AND `request.auth.token.email_verified == true`.
2. **PII Isolation**: User emails live under `/users/{userId}/private/info` and are only readable by the owning `uid` or verified admin. `/contact_messages` are strictly write-only for non-admins.
3. **Order Ownership & Integrity**: An order can only be created by a signed-in, verified user with `userId == request.auth.uid`, `status == 'pending'`, `createdAt == request.time`, and `updatedAt == request.time`. `userId`, `orderRef`, and `createdAt` are immutable.
4. **Terminal State Locking**: Once an order reaches `fulfilled` or `cancelled`, non-admin users cannot modify it.
5. **Catalog Protection**: `/virtual_usbs`, `/windows_isos`, `/tutorials`, and `/faqs` are public read, verified-admin write only.
6. **Zero Shadow Fields & Bounded Sizes**: Every `create` verifies `hasAll` + `hasOnly`. Every `update` verifies `affectedKeys().hasOnly(...)` inside named action branches wrapped by `isValid[Entity](incoming())`. All strings and lists enforce explicit `.size()` caps.
7. **ID Poisoning Guard**: Single-doc operations (`get`, `create`, `update`, `delete`) verify `isValidId()` matching `^[a-zA-Z0-9_\-]+$` (max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Email Spoofing**: Auth token has `email: "learnwithtechshourya@gmail.com"` with `email_verified: false` reading `/contact_messages` or writing `/virtual_usbs`.
2. **Shadow Field Injection on User Profile**: Creating `/users/{uid}` with `{ displayName: "Eve", role: "admin", updatedAt: serverTime }`.
3. **Order Impersonation**: Creating `/orders/ord1` with `userId: "victim-uid"` while authenticated as `"attacker-uid"`.
4. **Order Price/Status Manipulation**: Creating `/orders/ord2` with `status: "fulfilled"` directly on create, or `subtotal: -10`.
5. **Order Terminal State Bypass**: Non-admin updating an order whose existing `status == "fulfilled"` back to `"pending"`.
6. **Immutable Field Overwrite**: Non-admin updating an order's `userId` or `createdAt` or `orderRef`.
7. **Blanket List Scraping on Orders**: Non-admin running `collection('orders')` without `where('userId', '==', auth.uid)`.
8. **PII Leak on Contact Messages**: Unauthenticated or standard signed-in user calling `get` or `list` on `/contact_messages`.
9. **Oversized Message DoS**: Submitting `/contact_messages/m1` with a 5000-character `message` (exceeds 3000 max).
10. **ID Poisoning**: Creating `/contact_messages/<200-char-junk-id>` or ID containing `$` / spaces.
11. **Value Poisoning on Catalog Update**: Updating `/faqs/faq-1` setting `answer` to a boolean or 100KB string.
12. **Client-Forged Timestamps**: Creating `/orders/ord3` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
