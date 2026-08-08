# Loyal Income Pass (LIP)

This repository contains the reproducible smart-contract source, tests, build configuration, release artifacts, and public validation evidence for Loyal Income Pass (LIP), a fixed-supply TRC-20 token on TRON Mainnet.

## Repository scope

This repository is the public technical-evidence and security record for LIP only. It is not a product-development repository and does not contain ProMarket application source, internal architecture, operational systems, credentials, or private project tooling. Any future product development is maintained in a separate, access-controlled GitHub environment.

## Canonical mainnet identifiers

- Contract: `TStCX7hkqAobkmYYzh6fQyR3jek2MZnJBj`
- Deployment transaction: `22ee4f7b65c0c95233211f02326b31343fabee2d5e10c32c80b825ea32a1c37a`
- Issuer: `TPjKsJestb7CbfyVhbRQSfQdLpsuVBo6qz`
- Initial holder / treasury: `TEp5u79VTbkBsUdRCNJx6GodSC98UHaonX`
- Name: `Loyal Income Pass`
- Symbol: `LIP`
- Decimals: `0`
- Fixed total supply: `3,000,000`

## Official project sources

- Website: <https://loyalincomepass.com>
- Contract verification: <https://loyalincomepass.com/verify>
- Telegram announcements: <https://t.me/loyalincomepass>
- X identity record: <https://x.com/LoyalIncomePass>
- TRONSCAN: <https://tronscan.org/token20/TStCX7hkqAobkmYYzh6fQyR3jek2MZnJBj>

Use the complete contract address when comparing records across these sources. A matching name, symbol, or logo alone does not prove token identity.

## Contract design

The complete supply is created once in the constructor and assigned to the fixed initial-holder address. The deployed contract exposes the nine standard ERC-20/TRC-20 functions only. It has no owner, administrator, mint, burn, pause, blacklist, fee, or upgrade entry point.

## Reproduce the public checks

Requirements: Node.js 22 or newer. GitHub Actions verifies the release with Node.js 24.

```text
npm ci
npm run verify
```

The verification command runs the behavioral tests, recompiles with TronBox, checks the ABI allowlist, regenerates the release artifacts, and compares every generated artifact byte-for-byte with the published snapshots in `artifacts/`. GitHub Actions runs the same command from a clean environment on every push and pull request.

The clean public package reproduces seven contract behavior and supply-invariant tests. The validation record also reports additional project-workspace checks for internal deployment-policy and wallet-process tooling; those operational files are intentionally outside this public allowlist repository.

## Repository map

- `contracts/` — canonical Solidity source.
- `test/` — behavioral and supply-invariant tests.
- `scripts/` — reproducible local build and ABI checks.
- `.github/workflows/verify.yml` — clean-environment CI reproduction.
- `artifacts/` — published flattened source, ABI, bytecode, manifest, and Slither report.
- `security/` — validation record, sanitized mainnet evidence, and independent-audit scope.

## Security status

Project-run tests and static analysis passed as recorded in `security/VALIDATION-RECORD-2026-08-07.md`. These checks are supporting evidence, not an independent audit and not a guarantee that every risk has been identified.

For responsible disclosure, see `SECURITY.md`.
