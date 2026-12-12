import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import test from "node:test";

import {Networks} from "@stellar/stellar-sdk";

import {
  PaymentLedger,
  authorizationPayloadHash,
  guardAuthorizationEntry,
  guardPaymentRequired,
  sha256Hex,
} from "../src/index.js";
import {PAYER, PAY_TO, createAuthEntry, memoryStorage, paymentRequired} from "./helpers.js";

const intent = guardPaymentRequired(paymentRequired(), {
  origin: "https://merchant.example",
  payer: PAYER,
  network: "stellar:testnet",
});
const guard = (authEntry: string) => guardAuthorizationEntry(
  authEntry, Networks.TESTNET, intent, {currentLedger: 1_000_000},
);

// Captured with Guard 0.2.1 and SDK 16.4.1 on deterministic Testnet fixtures.
const fingerprints = {
  legacy: "9385d5b3f4c3dc717e8b72f45c1bc55bef15af15a4ab5fd362fc3bacd8073cc8",
  v2: "ad3f3f44df82eaba3ab1ea895aaa86dc2c008ea43745e4d3b58e274b8c73db67",
};

for (const credentialVersion of ["legacy", "v2"] as const) {
  test(credentialVersion + " preserves the SDK 16 digest and existing replay journal", () => {
    const encoded = createAuthEntry({credentialVersion});
    const authorization = guard(encoded);
    const expected = fingerprints[credentialVersion];
    const independent = createHash("sha256").update(Buffer.from(encoded, "base64")).digest();
    assert.equal(independent.toString("hex"), expected);
    assert.deepEqual(Buffer.from(authorizationPayloadHash(encoded, Networks.TESTNET)), independent);
    assert.equal(authorization.fingerprint, expected);
    assert.equal(authorization.boundAddress, credentialVersion === "legacy" ? "" : PAYER);
    assert.equal(intent.fingerprint, "5d0df516f3c8bdf20b317765bd28a6a07f22e2d5448b345a6db0472eecece9a0");
    const storage = memoryStorage();
    storage.setItem("scopuly_x402_guard_v1:replay-fingerprints", JSON.stringify([expected]));
    const ledger = new PaymentLedger({storage});
    assert.throws(() => ledger.reserve({intent, authorization}), {code: "X402_DUPLICATE_AUTHORIZATION"});
    assert.deepEqual(ledger.list(), []);
  });
}

test("UTF-8 and subarray hashes cover only the requested bytes", () => {
  for (const value of ["Scopuly — оплата", Uint8Array.of(7, 0, 255, 1, 4).subarray(1, 4)]) {
    assert.equal(sha256Hex(value), createHash("sha256").update(value).digest("hex"));
  }
});

test("the full int64 nonce, CAP-71 payer and encoded network stay bound", () => {
  const nonce = 9_007_199_254_740_993n;
  const entry = createAuthEntry({nonce});
  assert.equal(guard(entry).nonce, nonce.toString());
  assert.notEqual(guard(entry).fingerprint, guard(createAuthEntry({nonce: nonce - 1n})).fingerprint);
  assert.throws(() => guard(createAuthEntry({boundAddress: PAY_TO})), {
    code: "X402_AUTHORIZATION_BOUND_ADDRESS_MISMATCH",
  });
  assert.throws(() => authorizationPayloadHash(entry, Networks.PUBLIC), {
    code: "X402_AUTHORIZATION_NETWORK_MISMATCH",
  });
});

test("only the exact transfer symbol is accepted", () => {
  for (const functionName of ["transfer\u0000", "\ufefftransfer", Uint8Array.of(255, 0)]) {
    assert.throws(() => guard(createAuthEntry({functionName})), {code: "X402_AUTHORIZATION_NOT_TRANSFER"});
  }
});

test("rejects alternate Base64 spellings of the reviewed authorization bytes", () => {
  const canonical = createAuthEntry();
  assert.ok(canonical.endsWith("A=="));
  const alternate = canonical.slice(0, -3) + "B==";
  assert.deepEqual(Buffer.from(alternate, "base64"), Buffer.from(canonical, "base64"));
  assert.throws(() => guard(alternate), {code: "X402_AUTHORIZATION_ENCODING_INVALID"});
  assert.throws(() => authorizationPayloadHash(alternate, Networks.TESTNET));
});
