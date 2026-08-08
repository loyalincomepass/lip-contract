"use strict";

const path = require("node:path");
const { spawn } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const runtimeDir = path.join(root, "test-runtime");
const hardhatBin = path.join(root, "node_modules/.bin/hardhat");
const host = "127.0.0.1";
const port = 18545;
const rpcUrl = "http://" + host + ":" + port;
let nodeOutput = "";

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function waitForRpc(child) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error("Hardhat node stopped before becoming ready:\n" + nodeOutput);
    }
    try {
      const response = await fetch(rpcUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_chainId",
          params: []
        })
      });
      if (response.ok) {
        const payload = await response.json();
        if (payload.result) {
          return;
        }
      }
    } catch {
      // The local node is still starting.
    }
    await wait(100);
  }
  throw new Error("Timed out waiting for the local Hardhat node:\n" + nodeOutput);
}

async function run() {
  const hardhat = spawn(
    hardhatBin,
    ["node", "--config", "hardhat.config.js", "--hostname", host, "--port", String(port)],
    {
      cwd: runtimeDir,
      env: { ...process.env, FORCE_COLOR: "0" },
      stdio: ["ignore", "pipe", "pipe"]
    }
  );

  const collect = (chunk) => {
    nodeOutput += chunk.toString();
    if (nodeOutput.length > 200_000) {
      nodeOutput = nodeOutput.slice(-200_000);
    }
  };
  hardhat.stdout.on("data", collect);
  hardhat.stderr.on("data", collect);

  try {
    await waitForRpc(hardhat);
    const tests = spawn(
      process.execPath,
      ["--test", "test/LoyalIncomePass.test.js"],
      {
        cwd: root,
        env: { ...process.env, LIP_TEST_RPC_URL: rpcUrl },
        stdio: "inherit"
      }
    );
    const exitCode = await new Promise((resolve, reject) => {
      tests.once("error", reject);
      tests.once("exit", resolve);
    });
    if (exitCode !== 0) {
      process.exitCode = exitCode || 1;
    }
  } finally {
    hardhat.kill("SIGTERM");
    await Promise.race([
      new Promise((resolve) => hardhat.once("exit", resolve)),
      wait(3_000)
    ]);
    if (hardhat.exitCode === null) {
      hardhat.kill("SIGKILL");
    }
  }
}

run().catch((error) => {
  process.stderr.write(error.stack + "\n");
  process.exitCode = 1;
});
