"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const artifactPath = path.join(root, "build/contracts/LoyalIncomePass.json");
const expectedFunctions = [
  "allowance",
  "approve",
  "balanceOf",
  "decimals",
  "name",
  "symbol",
  "totalSupply",
  "transfer",
  "transferFrom"
];
const forbiddenFunctions = [
  "owner",
  "transferOwnership",
  "renounceOwnership",
  "grantRole",
  "revokeRole",
  "mint",
  "burn",
  "burnFrom",
  "pause",
  "unpause",
  "blacklist",
  "freeze",
  "setFee",
  "upgradeTo",
  "upgradeToAndCall"
];
const holderHex = "351ef4cf75b164e124e5e71f92dd9c123fcf43e8";

assert.equal(fs.existsSync(artifactPath), true, "TRON build artifact is missing");
const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
const functions = artifact.abi
  .filter((item) => item.type === "function")
  .map((item) => item.name)
  .sort();

assert.deepEqual(functions, expectedFunctions, "TRC20 ABI whitelist mismatch");
for (const name of forbiddenFunctions) {
  assert.equal(functions.includes(name), false, "Forbidden function in ABI: " + name);
}
assert.equal(
  artifact.abi.some((item) => item.type === "fallback" || item.type === "receive"),
  false,
  "Fallback or receive entry point must not exist"
);
assert.ok(artifact.bytecode && artifact.bytecode.length > 2, "Creation bytecode missing");
assert.ok(
  artifact.deployedBytecode && artifact.deployedBytecode.length > 2,
  "Runtime bytecode missing"
);
assert.ok(
  artifact.bytecode.toLowerCase().includes(holderHex),
  "Initial holder is not embedded in creation bytecode"
);

process.stdout.write(
  JSON.stringify(
    {
      status: "PASS",
      contract: "LoyalIncomePass",
      functionCount: functions.length,
      functions,
      initialHolderEmbedded: true,
      forbiddenFunctionsPresent: []
    },
    null,
    2
  ) + "\n"
);
