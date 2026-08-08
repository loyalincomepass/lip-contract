# LIP Validation Record - 2026-08-07

Validation time: 2026-08-07T21:21:00+07:00

Environment: local macOS workspace plus read-only TRON Mainnet queries

Purpose: public audit-readiness evidence; not an independent audit

This record distinguishes two verification sets. The original complete project workspace ran 46 checks, including internal deployment-policy and wallet-process safety tests. This public allowlist repository intentionally excludes those operational files and reproduces the seven contract behavior and supply-invariant tests, plus the TronBox compile, ABI allowlist, and release build. The excluded operational test files are not required to reproduce the deployed contract bytecode.

### Public allowlist reproduction

The clean public package was independently installed with `npm ci` and then checked with `npm run verify` on 2026-08-07. The result was 7 contract tests passed, 0 failed; Solidity 0.8.25 compilation passed; the nine-function ABI allowlist passed; and the release artifacts were regenerated with the recorded hashes.

## 1. Public Repository Verification

Command:

```text
npm run verify
```

Result: PASS, exit code 0.

| Suite | Passed | Failed |
| --- | ---: | ---: |
| LoyalIncomePass behavior and invariants | 7 | 0 |
| Public repository total | 7 | 0 |

The original internal project workspace separately passed 39 deployment-policy, wallet-process, and evidence-handling checks, for a historical combined total of 46. Those operational checks and their tooling are not part of this public repository and are not presented as publicly reproducible here.

The same verification run also completed:

- TronBox full compilation: PASS, Solidity 0.8.25.
- ABI allowlist: PASS.
- ABI function count: 9.
- Initial-holder address embedded in creation bytecode: PASS.
- Forbidden privileged functions present: none.
- Release artifact regeneration: PASS.
- Generated artifact snapshots matched the published `artifacts/` files byte-for-byte: PASS.

## 2. ABI Allowlist

The compiled public ABI contains only:

```text
allowance
approve
balanceOf
decimals
name
symbol
totalSupply
transfer
transferFrom
```

The check found no owner, role-management, mint, burn, pause, blacklist, freeze, fee-setting or upgrade entry point, and no fallback or receive function.

## 3. Static Analysis

Tooling:

- Slither: 0.11.6
- Solidity compiler selected by Slither: 0.8.25
- Dependency paths filtered from reported results while remaining part of compilation

Command shape:

```text
slither contracts/LoyalIncomePass.sol \
  --solc-remaps @openzeppelin/=node_modules/@openzeppelin/ \
  --filter-paths node_modules \
  --json <temporary-output>/slither.json
```

Result:

- Exit code: 0
- Contracts analyzed: 8
- Detectors run: 102
- Reported results: 0
- JSON result: `success: true`

Static analysis can miss design, integration and chain-specific risks. This result is supporting evidence only.

## 4. Release Hash Reproduction

The verification run regenerated the release artifacts and reproduced these SHA-256 values:

| Item | SHA-256 |
| --- | --- |
| Main source | `d3702cdb8ffe26d92abaac78b5624767aa4287da56fce07c4674563bbb2bff4b` |
| Flattened source | `4643eb01932f21d9fee7252fac213461b99db557bf918014a5822b896e56d680` |
| ABI | `0c0470745cbd5af60e3f9b5bc51ab05e86d6a0fd10a2c0acedc0cbf1dfe250fa` |
| Creation bytecode | `a0fe8b21f53e54107bf42b99a9899cd2b67191687729fd9db292c1b9c6ec293a` |
| Runtime bytecode | `4d8d13d951fdea96c70ac212ddc632354365804b1c9c6668b283b0e481ccbcce` |
| Package lock | `f5d563e6ff24be468496d4435fdaad79309cec4bfcfff240ed54aa5cda0fa78b` |

The build manifest hash is:

`b9d44070c10737e4dcee55466f6c94126b76f439090a5f02c3a661a8db6246a2`

## 5. Saved Mainnet Evidence Review

The sanitized facts extracted from the existing mainnet completion record are:

- Network: TRON Mainnet.
- Contract: `TStCX7hkqAobkmYYzh6fQyR3jek2MZnJBj`.
- Transaction: `22ee4f7b65c0c95233211f02326b31343fabee2d5e10c32c80b825ea32a1c37a`.
- Block: `85126872`.
- Receipt result: SUCCESS.
- Deployer/origin: `TPjKsJestb7CbfyVhbRQSfQdLpsuVBo6qz`.
- Initial holder: `TEp5u79VTbkBsUdRCNJx6GodSC98UHaonX`.
- Fixed supply: 3,000,000.
- Creation bytecode matched: true.
- Runtime bytecode matched: true.
- ABI matched: true.
- Completion record private-key flag: false.

## 6. Read-only Mainnet Recheck

Read-only calls to TronGrid on 2026-08-07 confirmed:

- Deployment transaction ID and block match the saved record.
- Transaction result is SUCCESS.
- Contract address matches the expected TRON hex address.
- Contract origin address matches the expected deployer.
- Live contract creation bytecode SHA-256 matches the release creation bytecode.
- Deployment receipt runtime bytecode SHA-256 matches the release runtime bytecode.
- `totalSupply()` returns 3,000,000.
- `balanceOf(TEp5u79VTbkBsUdRCNJx6GodSC98UHaonX)` returns 3,000,000.

No transaction was signed or broadcast during this validation.

## 7. Sensitive Information Review

The repository-preparation inspection found local secret-bearing test files under `.tools/`. Their values were not copied into any security document or public evidence file.

Controls confirmed:

- `.gitignore` excludes `.tools/`, `.env*`, build output, release output, mainnet and Nile deployment JSON, logs and distribution bundles.
- `.env.example` contains only blank placeholders.
- The sanitized public evidence marks `privateKeyIncluded` as false.
- Raw deployment workflow files are not included in the proposed public allowlist.

This was a targeted inspection, not a substitute for running a dedicated secret-scanning tool against the final clean repository immediately before publication.

## 8. Limitations

- No independent third-party audit has been completed.
- The checks do not prove absence of every vulnerability.
- Treasury private-key security is outside the contract test scope.
- Website, DNS, email and third-party wallet behavior were not assessed here.
- Economic, legal, market and regulatory properties were not assessed here.
