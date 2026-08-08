"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { TronWeb } = require("tronweb");

const root = path.resolve(__dirname, "..");
const releaseDir = path.join(root, "release");
const sourcePath = path.join(root, "contracts/LoyalIncomePass.sol");
const artifactPath = path.join(root, "build/contracts/LoyalIncomePass.json");
const lockPath = path.join(root, "package-lock.json");
const tronboxBin = path.join(root, "node_modules/.bin/tronbox");
const base58Address = "TEp5u79VTbkBsUdRCNJx6GodSC98UHaonX";
const expectedTronHex = "41351ef4cf75b164e124e5e71f92dd9c123fcf43e8";

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

assert.equal(fs.existsSync(artifactPath), true, "Compile the TRON artifact first");
assert.equal(fs.existsSync(lockPath), true, "package-lock.json is required");

const calculatedHex = TronWeb.address.toHex(base58Address).toLowerCase();
assert.equal(calculatedHex, expectedTronHex, "TRON address conversion mismatch");
assert.equal(TronWeb.address.fromHex(expectedTronHex), base58Address);

fs.mkdirSync(releaseDir, { recursive: true });
const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
const source = fs.readFileSync(sourcePath);
const lock = fs.readFileSync(lockPath);
const abiText = JSON.stringify(artifact.abi, null, 2) + "\n";
const creationBytecode = artifact.bytecode.replace(/^0x/, "") + "\n";
const runtimeBytecode = artifact.deployedBytecode.replace(/^0x/, "") + "\n";
const flattened = execFileSync(
  tronboxBin,
  ["flatten", "contracts/LoyalIncomePass.sol"],
  { cwd: root, encoding: "utf8", maxBuffer: 10 * 1024 * 1024 }
);

fs.writeFileSync(path.join(releaseDir, "LoyalIncomePass.abi.json"), abiText);
fs.writeFileSync(path.join(releaseDir, "LoyalIncomePass.creation.bin"), creationBytecode);
fs.writeFileSync(path.join(releaseDir, "LoyalIncomePass.runtime.bin"), runtimeBytecode);
fs.writeFileSync(path.join(releaseDir, "LoyalIncomePass.flattened.sol"), flattened);

const manifest = {
  schemaVersion: 1,
  contract: "LoyalIncomePass",
  token: {
    name: "Loyal Income Pass",
    symbol: "LIP",
    decimals: 0,
    fixedSupply: "3000000"
  },
  initialHolder: {
    base58: base58Address,
    tronHex: expectedTronHex,
    solidityHex: "0x351EF4Cf75b164E124E5E71F92DD9C123Fcf43E8"
  },
  build: {
    tool: "TronBox",
    toolVersion: "4.9.0",
    compiler: "TRON Solidity 0.8.25",
    optimizerEnabled: true,
    optimizerRuns: 200,
    openZeppelinContracts: "5.6.1"
  },
  sha256: {
    source: sha256(source),
    flattenedSource: sha256(flattened),
    abi: sha256(abiText),
    creationBytecode: sha256(creationBytecode),
    runtimeBytecode: sha256(runtimeBytecode),
    packageLock: sha256(lock)
  }
};

fs.writeFileSync(
  path.join(releaseDir, "build-manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n"
);
process.stdout.write(JSON.stringify(manifest, null, 2) + "\n");
