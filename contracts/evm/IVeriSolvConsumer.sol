// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IVeriSolvConsumer
 * @notice Standard interface for EVM contracts that consume Midnight zero-knowledge solvency attestations
 */
interface IVeriSolvConsumer {
    event SolvencyVerified(
        address indexed user,
        uint8 tier,
        bytes32 indexed nullifier,
        uint256 timestamp
    );

    function applySolvencyBoost(
        bytes32 nullifier,
        uint8 tier,
        uint256 timestamp,
        bytes calldata signature
    ) external;
}
