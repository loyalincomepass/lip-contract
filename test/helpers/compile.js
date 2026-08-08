"use strict";

const fs = require("node:fs");
const path = require("node:path");
const solc = require("solc");

const projectRoot = path.resolve(__dirname, "../..");
const contractPath = path.join(projectRoot, "contracts/LoyalIncomePass.sol");

function findImports(importPath) {
  const candidates = [
    path.join(projectRoot, importPath),
    path.join(projectRoot, "contracts", importPath),
    path.join(projectRoot, "node_modules", importPath)
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return { contents: fs.readFileSync(candidate, "utf8") };
    }
  }

  return { error: "Import not found: " + importPath };
}

function compileContract() {
  const input = {
    language: "Solidity",
    sources: {
      "contracts/LoyalIncomePass.sol": {
        content: fs.readFileSync(contractPath, "utf8")
      }
    },
    settings: {
      evmVersion: "shanghai",
      optimizer: {
        enabled: true,
        runs: 200
      },
      outputSelection: {
        "*": {
          "*": [
            "abi",
            "evm.bytecode.object",
            "evm.deployedBytecode.object",
            "metadata",
            "storageLayout"
          ]
        }
      }
    }
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
  const diagnostics = output.errors || [];
  const failures = diagnostics.filter((item) => item.severity === "error");

  if (failures.length > 0) {
    throw new Error(failures.map((item) => item.formattedMessage).join("\n"));
  }

  const contract = output.contracts["contracts/LoyalIncomePass.sol"].LoyalIncomePass;
  return {
    abi: contract.abi,
    bytecode: "0x" + contract.evm.bytecode.object,
    deployedBytecode: "0x" + contract.evm.deployedBytecode.object,
    metadata: contract.metadata,
    storageLayout: contract.storageLayout,
    diagnostics
  };
}

module.exports = {
  compileContract
};
