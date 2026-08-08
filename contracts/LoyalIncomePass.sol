// SPDX-License-Identifier: MIT
pragma solidity 0.8.25;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title Loyal Income Pass
/// @notice Fixed-supply TRC20 token. All units are created once at deployment.
/// @dev There is no owner, administrator, mint, burn, pause, upgrade, fee, or blacklist entry point.
contract LoyalIncomePass is ERC20 {
    uint256 private constant _FIXED_SUPPLY = 3_000_000;

    // TRON Base58: TEp5u79VTbkBsUdRCNJx6GodSC98UHaonX
    // TRON Hex:    41351ef4cf75b164e124e5e71f92dd9c123fcf43e8
    address private constant _INITIAL_HOLDER =
        0x351EF4Cf75b164E124E5E71F92DD9C123Fcf43E8;

    constructor() ERC20("Loyal Income Pass", "LIP") {
        _mint(_INITIAL_HOLDER, _FIXED_SUPPLY);
    }

    /// @notice LIP only supports whole-token amounts.
    function decimals() public pure override returns (uint8) {
        return 0;
    }
}
