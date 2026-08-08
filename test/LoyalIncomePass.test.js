"use strict";

const assert = require("node:assert/strict");
const { after, before, describe, it } = require("node:test");
const {
  JsonRpcProvider,
  JsonRpcSigner,
  ContractFactory,
  MaxUint256,
  ZeroAddress
} = require("ethers");
const { compileContract } = require("./helpers/compile");

const INITIAL_HOLDER = "0x351EF4Cf75b164E124E5E71F92DD9C123Fcf43E8";
const FIXED_SUPPLY = 3_000_000n;
const EXPECTED_FUNCTIONS = [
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
const FORBIDDEN_FUNCTIONS = [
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

describe("LoyalIncomePass", function () {
  let provider;
  let compiled;
  let deployer;
  let holder;
  let accounts;

  before(async function () {
    compiled = compileContract();
    assert.ok(process.env.LIP_TEST_RPC_URL, "LIP_TEST_RPC_URL is required");
    provider = new JsonRpcProvider(process.env.LIP_TEST_RPC_URL);
    await provider.send("hardhat_setBalance", [
      INITIAL_HOLDER,
      "0x3635c9adc5dea00000"
    ]);
    await provider.send("hardhat_impersonateAccount", [INITIAL_HOLDER]);
    deployer = await provider.getSigner(0);
    holder = new JsonRpcSigner(provider, INITIAL_HOLDER);
    accounts = [];
    for (let index = 1; index <= 5; index += 1) {
      accounts.push(await provider.getSigner(index));
    }
  });

  after(async function () {
    await provider.send("hardhat_stopImpersonatingAccount", [INITIAL_HOLDER]);
    provider.destroy();
  });

  async function deployToken() {
    const factory = new ContractFactory(compiled.abi, compiled.bytecode, deployer);
    const token = await factory.deploy();
    await token.waitForDeployment();
    return token;
  }

  it("固定名称、符号、0位小数和300万总量", async function () {
    const token = await deployToken();
    assert.equal(await token.name(), "Loyal Income Pass");
    assert.equal(await token.symbol(), "LIP");
    assert.equal(await token.decimals(), 0n);
    assert.equal(await token.totalSupply(), FIXED_SUPPLY);
    assert.equal(await token.balanceOf(INITIAL_HOLDER), FIXED_SUPPLY);
    assert.equal(await token.balanceOf(await deployer.getAddress()), 0n);
  });

  it("部署时只产生一条向指定地址生成300万枚的Transfer事件", async function () {
    const factory = new ContractFactory(compiled.abi, compiled.bytecode, deployer);
    const token = await factory.deploy();
    const receipt = await token.deploymentTransaction().wait();
    const transfers = receipt.logs
      .map((log) => {
        try {
          return token.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .filter((event) => event && event.name === "Transfer");

    assert.equal(transfers.length, 1);
    assert.equal(transfers[0].args.from, ZeroAddress);
    assert.equal(transfers[0].args.to, INITIAL_HOLDER);
    assert.equal(transfers[0].args.value, FIXED_SUPPLY);
  });

  it("ABI只包含九个标准TRC20函数且没有任何特权入口", function () {
    const abiFunctions = compiled.abi
      .filter((item) => item.type === "function")
      .map((item) => item.name)
      .sort();

    assert.deepEqual(abiFunctions, EXPECTED_FUNCTIONS);
    for (const forbidden of FORBIDDEN_FUNCTIONS) {
      assert.equal(abiFunctions.includes(forbidden), false);
    }
    assert.equal(compiled.abi.some((item) => item.type === "fallback"), false);
    assert.equal(compiled.abi.some((item) => item.type === "receive"), false);
  });

  it("支持标准转账且任何转账都不改变总供应量", async function () {
    const token = await deployToken();
    const recipient = await accounts[0].getAddress();

    assert.equal(await token.connect(holder).transfer.staticCall(recipient, 123n), true);
    await (await token.connect(holder).transfer(recipient, 123n)).wait();

    assert.equal(await token.balanceOf(INITIAL_HOLDER), FIXED_SUPPLY - 123n);
    assert.equal(await token.balanceOf(recipient), 123n);
    assert.equal(await token.totalSupply(), FIXED_SUPPLY);

    await assert.rejects(
      token.connect(accounts[0]).transfer(INITIAL_HOLDER, 124n)
    );
    await assert.rejects(
      token.connect(holder).transfer(ZeroAddress, 1n)
    );
    assert.equal(await token.totalSupply(), FIXED_SUPPLY);
  });

  it("只有钱包主动授权后第三方才能在授权范围内代扣", async function () {
    const token = await deployToken();
    const spender = accounts[0];
    const recipient = await accounts[1].getAddress();
    const spenderAddress = await spender.getAddress();

    assert.equal(await token.allowance(INITIAL_HOLDER, spenderAddress), 0n);
    await assert.rejects(
      token.connect(spender).transferFrom(INITIAL_HOLDER, recipient, 1n)
    );

    assert.equal(await token.connect(holder).approve.staticCall(spenderAddress, 500n), true);
    await (await token.connect(holder).approve(spenderAddress, 500n)).wait();
    assert.equal(await token.allowance(INITIAL_HOLDER, spenderAddress), 500n);

    assert.equal(
      await token.connect(spender).transferFrom.staticCall(INITIAL_HOLDER, recipient, 200n),
      true
    );
    await (
      await token.connect(spender).transferFrom(INITIAL_HOLDER, recipient, 200n)
    ).wait();

    assert.equal(await token.balanceOf(recipient), 200n);
    assert.equal(await token.allowance(INITIAL_HOLDER, spenderAddress), 300n);
    assert.equal(await token.totalSupply(), FIXED_SUPPLY);

    await assert.rejects(
      token.connect(spender).transferFrom(INITIAL_HOLDER, recipient, 301n)
    );
  });

  it("无限授权不会被transferFrom自动减少", async function () {
    const token = await deployToken();
    const spender = accounts[0];
    const spenderAddress = await spender.getAddress();
    const recipient = await accounts[1].getAddress();

    await (await token.connect(holder).approve(spenderAddress, MaxUint256)).wait();
    await (
      await token.connect(spender).transferFrom(INITIAL_HOLDER, recipient, 1n)
    ).wait();
    assert.equal(await token.allowance(INITIAL_HOLDER, spenderAddress), MaxUint256);
    assert.equal(await token.totalSupply(), FIXED_SUPPLY);
  });

  it("随机转账序列中余额总和与总供应量始终等于300万", async function () {
    const token = await deployToken();
    const signers = [holder, ...accounts];
    const addresses = await Promise.all(signers.map((signer) => signer.getAddress()));
    let state = 0x5eed1234;

    function random(max) {
      state = (state * 1664525 + 1013904223) >>> 0;
      return max === 0 ? 0 : state % max;
    }

    for (let step = 0; step < 80; step += 1) {
      const balances = await Promise.all(addresses.map((address) => token.balanceOf(address)));
      const candidates = balances
        .map((balance, index) => ({ balance, index }))
        .filter((item) => item.balance > 0n);
      const source = candidates[random(candidates.length)];
      let targetIndex = random(addresses.length);
      if (targetIndex === source.index) {
        targetIndex = (targetIndex + 1) % addresses.length;
      }
      const maxAmount = source.balance > 10_000n ? 10_000n : source.balance;
      const amount = BigInt(random(Number(maxAmount)) + 1);

      await (
        await token.connect(signers[source.index]).transfer(addresses[targetIndex], amount)
      ).wait();

      const afterBalances = await Promise.all(
        addresses.map((address) => token.balanceOf(address))
      );
      const sum = afterBalances.reduce((total, balance) => total + balance, 0n);
      assert.equal(sum, FIXED_SUPPLY);
      assert.equal(await token.totalSupply(), FIXED_SUPPLY);
    }
  });
});
