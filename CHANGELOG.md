# Changelog

## [Unreleased]

## 0.3.0 - 2026-12-12

- Migrate Soroban authorization review and conformance checks to Stellar SDK 17.5.0. Node.js 22.12.0 or later is required.
- Use SDK 17 XDR objects with `inspectDirectTokenTransfer`. Integrations on SDK 16 can continue passing canonical padded Base64 XDR to `reviewAuthorizationIntent` and `guardAuthorizationEntry`.
- Preserve legacy and CAP-71 authorization hashes, payment fingerprints and replay records. Encode the raw `Uint8Array` from `authorizationPayloadHash` explicitly when displaying hex.
- Reject noncanonical Base64 inputs and require the exact SEP-41 `transfer` symbol.
- Exclude TypeScript build configuration from the npm package and refresh development dependencies in the lockfile.

## 0.2.1 - 2026-12-03

This release fixes important issues in payment authorization and receipt handling. Developers using earlier versions should upgrade to `0.2.1`.

- Revalidate the signing reservation and daily budget before recording an authorization.
- Preserve settlement status and transaction references during receipt updates.
- Support reading and writing ledger records for opted-in HTTP loopback origins.
- Update the Stellar SDK and refresh its dependency resolutions.

## 0.2.0 - 2026-10-15

- Add structural authorization-to-intent review for offline previews; fresh ledger validation remains mandatory before signing.
- Bind signing to an absolute review deadline and validate runtime timeout values.
- Permit separate service origins only through a wallet-owned allowlist, preserving caller and exact resource binding.
- Add an explicit Scopuly x402 adapter method with independent payment requirements and no legacy fallback.

Notable changes are documented here. This project follows [Semantic Versioning](https://semver.org/) during the public preview, with breaking API changes reserved for minor versions until 1.0.

## [0.1.0] - 2026-08-13

- Initial public preview.
- Added strict x402 v2 Stellar payment requirement guard.
- Added Soroban authorization-to-intent binding.
- Added restrictive policy composition, budgets, approval tokens, payment ledger, and receipt recovery.
- Added Scopuly provider adapter, guard conformance, wallet conformance, and read-only CLI.

[Unreleased]: https://github.com/Scopuly/x402-stellar-guard/compare/v0.3.0...HEAD
[0.1.0]: https://github.com/Scopuly/x402-stellar-guard/releases/tag/v0.1.0
