# Loyal Income Pass (LIP) - Smart Contract Audit Scope and Request for Quote

Document version: 1.0

Prepared: 2026-08-07

Target: independent security review of the immutable contract already deployed on TRON Mainnet

## 1. Project and Mainnet Identification

| Field | Value |
| --- | --- |
| Project | Loyal Income Pass |
| Token name | Loyal Income Pass |
| Symbol | LIP |
| Network | TRON Mainnet |
| Standard | TRC20 / ERC20-compatible Solidity contract executed by TVM |
| Main contract | `LoyalIncomePass` |
| Contract address | `TStCX7hkqAobkmYYzh6fQyR3jek2MZnJBj` |
| Deployment transaction | `22ee4f7b65c0c95233211f02326b31343fabee2d5e10c32c80b825ea32a1c37a` |
| Deployment block | `85126872` |
| Deployer / origin | `TPjKsJestb7CbfyVhbRQSfQdLpsuVBo6qz` |
| Initial holder | `TEp5u79VTbkBsUdRCNJx6GodSC98UHaonX` |
| Fixed total supply | `3,000,000 LIP` |
| Decimals | `0` |
| Constructor arguments | None |
| Proxy / upgradeability | None |
| License | MIT |

TRONSCAN contract page:

`https://tronscan.org/#/contract/TStCX7hkqAobkmYYzh6fQyR3jek2MZnJBj/code`

TRONSCAN transaction page:

`https://tronscan.org/#/transaction/22ee4f7b65c0c95233211f02326b31343fabee2d5e10c32c80b825ea32a1c37a`

## 2. Build Configuration

| Field | Value |
| --- | --- |
| Build tool | TronBox 4.9.0 |
| Compiler | TRON Solidity 0.8.25 |
| Optimizer | Enabled |
| Optimizer runs | 200 |
| Via IR | Not enabled |
| Main dependency | `@openzeppelin/contracts` 5.6.1 |
| Node.js requirement | 20 or newer |

Canonical SHA-256 anchors:

| Item | SHA-256 |
| --- | --- |
| Main source | `d3702cdb8ffe26d92abaac78b5624767aa4287da56fce07c4674563bbb2bff4b` |
| Flattened source | `4643eb01932f21d9fee7252fac213461b99db557bf918014a5822b896e56d680` |
| ABI | `0c0470745cbd5af60e3f9b5bc51ab05e86d6a0fd10a2c0acedc0cbf1dfe250fa` |
| Creation bytecode | `a0fe8b21f53e54107bf42b99a9899cd2b67191687729fd9db292c1b9c6ec293a` |
| Runtime bytecode | `4d8d13d951fdea96c70ac212ddc632354365804b1c9c6668b283b0e481ccbcce` |
| Package lock | `f5d563e6ff24be468496d4435fdaad79309cec4bfcfff240ed54aa5cda0fa78b` |
| Build manifest | `b9d44070c10737e4dcee55466f6c94126b76f439090a5f02c3a661a8db6246a2` |

The quote must cover verification that the supplied source, compiler configuration and dependency version reproduce the exact deployed mainnet creation and runtime bytecode.

## 3. Base Audit Scope

### In scope

- `contracts/LoyalIncomePass.sol`
- The OpenZeppelin ERC20 inheritance path actually compiled into the deployed contract:
  - `ERC20.sol`
  - `IERC20.sol`
  - `IERC20Metadata.sol`
  - `Context.sol`
  - `draft-IERC6093.sol`
- Build and dependency configuration used to reproduce the deployed bytecode.
- Mainnet deployment transaction, receipt, source verification and contract state.
- ABI, creation bytecode and runtime bytecode supplied in the audit bundle.
- Token behavior tests and invariants supplied in the audit bundle.

### Out of scope for the base quote

- Website, email, DNS, social media and third-party wallet interfaces.
- The private-key security of the deployer, initial holder or treasury wallet.
- Treasury allocation, business operations, token price, liquidity or market making.
- Legal, tax, securities, sanctions or consumer-protection classification.
- Nile test harness and historical deployment signer UI, except where used only as supporting evidence.
- TRON protocol, TVM, TronGrid, TRONSCAN or third-party wallet implementation security.

Please quote optional add-ons separately for treasury account-permission design, operational key management, website/DNS security and a broader project security assessment.

## 4. Required Security Questions

The review must answer, with supporting evidence:

1. Does the supplied source and exact build configuration reproduce the deployed creation and runtime bytecode?
2. Does construction create exactly 3,000,000 whole LIP units and assign all units only to the fixed initial-holder address?
3. Can total supply increase or decrease after construction through any public, external, inherited, fallback, receive, delegatecall or indirect path?
4. Is there any owner, administrator, role, proxy, upgrade, pause, freeze, blacklist, confiscation, arbitrary burn, transfer restriction, transfer fee, tax, fee-routing or honeypot behavior?
5. Can any party transfer another holder's balance without a valid allowance?
6. Do `transfer`, `approve`, `transferFrom`, `allowance`, `balanceOf`, `totalSupply`, `name`, `symbol` and `decimals` behave consistently with standard TRC20 integrations?
7. Are the zero-address checks, revert behavior, return values and `Transfer` / `Approval` event semantics correct?
8. Does the total-supply invariant remain 3,000,000 under arbitrary successful transfers and allowance operations?
9. Are infinite approvals and the known ERC20 allowance-change transaction-ordering risk represented correctly and documented clearly?
10. Does the contract make any external call or expose any reentrancy, denial-of-service or unexpected TRX-receipt path?
11. Is the TRON Base58 initial-holder address encoded correctly in the Solidity/TVM address representation?
12. Are there TRON-specific compiler, TVM, energy, bandwidth, address, ABI or exchange-custody compatibility risks, especially because `decimals()` returns zero?
13. Does the deployed runtime contain any function selector or reachable behavior outside the intended nine-function ABI?
14. Are dependency provenance, compiler metadata and source-verification claims accurate?

## 5. Threat Model

At minimum, evaluate:

- An unprivileged external attacker interacting directly with every reachable selector.
- A malicious holder, spender or recipient contract.
- A compromised deployer after deployment; the contract should not grant the deployer continuing authority.
- A wallet or exchange relying on standard TRC20 return values, events, balances and zero-decimal accounting.
- Manipulated calldata, zero-value transfers, maximum integer allowances, insufficient balances and insufficient allowances.
- Source/build substitution intended to make a different codebase appear to match the mainnet address.

Compromise of the initial-holder private key is an operational custody risk outside the base smart-contract review and must be identified as such, not misclassified as a contract vulnerability.

## 6. Existing Verification Supplied to the Auditor

- 46 local tests passing with 0 failures.
- Exact ABI allowlist containing nine functions.
- Explicit forbidden-function checks for ownership, role, mint, burn, pause, blacklist, freeze, fees and upgrades.
- Randomized transfer sequence maintaining the balance-sum and total-supply invariant.
- Deployment event test confirming a single constructor mint from the zero address to the fixed initial holder.
- Mainnet saved evidence marking creation bytecode, runtime bytecode and ABI as matched.
- Read-only mainnet recheck of transaction success, block, addresses, total supply, holder balance and both bytecode hashes.
- Slither 0.11.6 run with 102 detectors and zero reported results.

These checks are supporting evidence only and are not represented as an independent audit.

## 7. Required Deliverables

The requested quote must include:

1. A written scope confirmation bound to the contract address, deployment transaction and seven SHA-256 anchors above.
2. Manual line-by-line review in addition to automated tools.
3. Reproducible build and deployed-bytecode verification.
4. A draft report with findings classified at least as Critical, High, Medium, Low and Informational.
5. For every finding: impact, likelihood, affected code, proof or reproduction steps, and remediation recommendation.
6. A clear list of tools, versions, methodology, assumptions and limitations.
7. A final public English report in PDF, preferably with a machine-readable findings export.
8. A final status table showing Open, Acknowledged, Resolved or Not Applicable for every finding.
9. One review round for project responses and remediation evidence.
10. Permission for the project to host the final report permanently and submit it to TRONSCAN under `Submit Audit Report`.
11. Stable verification information suitable for wallets, exchanges and due-diligence teams.

Because the deployed contract is immutable, a Critical or High issue cannot be fixed at the existing address. If one is found, the final report must clearly state whether migration to a new contract is required. A risk acceptance statement must not be labeled as a technical fix.

## 8. Acceptance Criteria

The audit engagement is accepted only when:

- The final report names TRON Mainnet and the exact deployed contract address.
- The report verifies or explicitly disputes the exact source/build/bytecode relationship.
- The report covers the complete inherited code executed by the contract.
- All findings have evidence and final status.
- No unresolved Critical or High issue is omitted from the executive summary.
- The report does not use absolute language such as “guaranteed safe” or “zero risk.”
- Any limitation caused by TRON tooling or lack of chain support is disclosed.
- The final public report is independently accessible and suitable for TRONSCAN submission.
- The audit firm identifies the assigned reviewers and declares material conflicts of interest.

## 9. Information Requested in the Quote

Please provide:

- Firm name, legal entity and primary contact.
- Names or professional profiles of assigned reviewers.
- Prior TRON/TVM and Solidity token-audit experience.
- Planned manual and automated methodology.
- Estimated reviewer-hours and calendar duration.
- Fixed fee, payment milestones and accepted payment methods, including whether TRC20 USDT is accepted.
- Earliest start date.
- Included fix-review rounds.
- Public-report and TRONSCAN-submission support.
- Any prerequisites or scope exclusions not already listed.
