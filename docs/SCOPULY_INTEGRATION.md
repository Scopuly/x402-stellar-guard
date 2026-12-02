# Scopuly integration status

The safety model in this repository was derived from the x402 implementation paths present in Scopuly Mobile and the paired Scopuly browser extension.

## Existing Scopuly implementation basis

- Soroban authorization preimage parsing and network-ID validation;
- CAP-71 bound-address handling;
- direct SEP-41 `transfer(from, to, amount)` decoding;
- official Stellar USDC Testnet and Pubnet contract validation;
- sub-invocation, wrong signer, expiration, and amount-limit blocking;
- per-payment review UI and fresh PIN/biometric authorization;
- in-session signature replay prevention;
- persistent local payment ledger and daily spend limits;
- receipt matching, replay protection, and uncertain-settlement recovery;
- Scopuly Mobile injected provider and paired browser extension channels;
- bounded USDC x402 Mainnet flow in the application codebase.

## New public-kit surfaces

- generic TypeScript interfaces independent of Scopuly application state;
- fail-closed public package policy API;
- read-only endpoint inspector CLI;
- reusable guard and wallet conformance reports;
- a published Scopuly provider adapter.

Guard 0.2.0 is imported by the Scopuly extension and signer for
independent PAYMENT-REQUIRED parsing, exact transfer binding and final ledger /
absolute-deadline validation. The explicit provider method is `signX402Payment`;
its adapter never falls back to generic `signAuthEntry`.

The application keeps its persistent spending journal, PIN/biometric approval,
receipt recovery and key storage. This preserves existing payment history and
replay protection. Its current rollout policy is converted to the Guard policy
shape with built-in ceilings intact. The one-time approval binds both the XDR
and the intent fingerprint/deadline.

`reviewAuthorizationIntent` is a structural preview only. A signer must still call
`guardAuthorizationEntry` with a fresh ledger before using a key. Cross-origin
service access is denied by default; `allowedResourceOrigins` is a wallet-owned
allowlist, never a field to copy from a dApp. Keep the actual requesting origin
in GuardContext so fingerprints and rollout policy remain caller-bound.

Local package checks and mocked integration tests do not establish acceptance on
a physical device or a live network.
