# Tasks

## 1. Durable membership

- [x] 1.1 Add an authenticated single-project update. Test that a rename survives, a second user stays isolated and repeat delivery keeps one revision.
- [x] 1.2 Reject missing spaces, inaccessible and personal projects. Verify unchanged storage and document the transaction in the architecture guide.

## 2. Native BB creation

- [x] 2.1 Correlate a local creation with the same project in compose. Test both notification orders and independence of two windows.
- [x] 2.2 Reject reused folders, cancelled requests, unrelated IDs and stale evidence. Test that none trigger membership changes.
- [x] 2.3 Connect the paired providers and refresh confirmed membership. Test adding to an empty space without sending a message, Home, partial providers and switching.
- [x] 2.4 Show recovery guidance on a failed addition. Test the failure and update usage, compatibility notes and the capability index.

## 3. Integration

- [x] 3.1 Exercise the native picker in two isolated BB windows with synthetic data. Record membership, reload, cancellation and reuse evidence and any limitations.
- [x] 3.2 Run strict OpenSpec validation, CI policy tests, lint, typecheck, build and the full test suite. Inspect the diff, new files and Git status.
