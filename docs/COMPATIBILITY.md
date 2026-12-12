# Compatibility

## Protocol baseline

Guard 0.3.0 supports the following configuration.

| Component | Supported baseline |
| --- | --- |
| x402 | Version 2 `PaymentRequired` |
| Scheme | `exact` on Stellar |
| Networks | `stellar:testnet`, `stellar:pubnet` |
| Assets | SEP-41 contracts; default policy allows official USDC only |
| Stellar SDK | 17.5.0 |
| Runtime | ESM, Node.js 22.12.0+ or a modern browser/hybrid runtime |

The original protocol review on 2026-08-13 checked compatibility against `@x402/stellar` 2.22.0 at upstream commit `4f587236e99928d05677ab63a0bafe6120dc1111` and the official Stellar exact-scheme specification at that commit.

This is a declared review baseline, not a promise that future minor versions of upstream packages cannot change behavior. CI should be rerun whenever `@stellar/stellar-sdk` resolves to a new version.

## Authorization formats

The guard accepts both Soroban authorization preimage envelope formats exposed by Stellar SDK 17.5.0:

- legacy `envelopeTypeSorobanAuthorization`;
- address-bound `envelopeTypeSorobanAuthorizationWithAddress` used by upgraded CAP-71 credentials.

Both formats must authorize exactly one SEP-41 transfer matching the frozen intent. When an address is embedded in the upgraded preimage, it must match the payer.

## Migration from SDK 16

`inspectDirectTokenTransfer` accepts an SDK 17 `xdr.SorobanAuthorizedInvocation`. Integrations using SDK 16 can send a canonical, padded Base64 preimage to the higher-level authorization APIs. The guard checks the re-encoded XDR against the input before hashing.

`authorizationPayloadHash` returns a 32-byte `Uint8Array`. In Node.js, use `Buffer.from(digest).toString("hex")` for display and `Buffer.from(signature).toString("base64")` for an Ed25519 signature. Pass the original digest bytes to the signer. Payment and authorization fingerprints remain lowercase hex strings. Existing replay journals remain valid.

## Runtime requirements

Browser and hybrid environments must provide:

- `fetch` and `AbortController` for remote policy, receipt, and inspector APIs;
- `crypto.getRandomValues` for approval tokens;
- `TextDecoder` and `atob` for header parsing;
- a synchronous `StorageLike` implementation for `PaymentLedger`.

Network APIs are optional. Parsing, policy restriction, authorization inspection, approval tokens, and the local conformance suite do not make network requests.

## Explicit exclusions

Version 0.3.x does not support x402 v1, non-sponsored Stellar exact payments, classic Stellar payments, arbitrary Soroban calls, multiple transfers, `upto`, batch settlement, facilitator operation, smart-account signature verification in conformance v1, or authoritative on-chain finality checks.
