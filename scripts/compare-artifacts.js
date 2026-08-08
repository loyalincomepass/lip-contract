"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const releaseDir = path.join(root, "release");
const artifactsDir = path.join(root, "artifacts");
const files = [
  "LoyalIncomePass.abi.json",
  "LoyalIncomePass.creation.bin",
  "LoyalIncomePass.runtime.bin",
  "LoyalIncomePass.flattened.sol",
  "build-manifest.json"
];

for (const file of files) {
  const generatedPath = path.join(releaseDir, file);
  const publishedPath = path.join(artifactsDir, file);

  assert.equal(fs.existsSync(generatedPath), true, `Missing generated file: release/${file}`);
  assert.equal(fs.existsSync(publishedPath), true, `Missing published snapshot: artifacts/${file}`);
  assert.deepEqual(
    fs.readFileSync(generatedPath),
    fs.readFileSync(publishedPath),
    `Generated artifact differs from published snapshot: ${file}`
  );
}

process.stdout.write(`Published artifact snapshots match (${files.length}/${files.length}).\n`);
