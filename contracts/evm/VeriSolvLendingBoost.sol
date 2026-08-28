// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./IVeriSolvConsumer.sol";

/**
 * @title VeriSolvLendingBoost
 * @notice EVM lending boost consumer that grants APR discounts and increased borrowing limits
 * based on verified Midnight zero-knowledge solvency attestations without collateral bridging.
 */
contract VeriSolvLendingBoost is IVeriSolvConsumer {
    address public relayerOracle;
    address public owner;

    // Track used nullifiers to prevent double-spending proofs
    mapping(bytes32 => bool) public usedNullifiers;

    // User benefit records
    mapping(address => uint256) public userBorrowLimitBonus;
    mapping(address => uint256) public userAprDiscountBps; // 100 bps = 1.0%
    mapping(address => uint8) public userTier;

    // Protocol metrics
    uint256 public totalBoostedUsers;
    uint256 public totalBonusLiquidityUnlocked;

    event RelayerUpdated(address indexed previousRelayer, address indexed newRelayer);

    constructor(address _relayerOracle) {
        owner = msg.sender;
        relayerOracle = _relayerOracle;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    function setRelayerOracle(address _newRelayer) external onlyOwner {
        emit RelayerUpdated(relayerOracle, _newRelayer);
        relayerOracle = _newRelayer;
    }

    /**
     * @notice Consumes a verified Midnight solvency attestation and grants lending benefits
     * @param nullifier Unique proof nullifier recorded on Midnight ledger
     * @param tier Solvency tier (1 = Bronze $10k+, 2 = Silver $25k+, 3 = Gold $100k+, 4 = Whale $500k+)
     * @param timestamp Attestation issuance timestamp
     * @param signature Cryptographic relayer/oracle signature attesting Midnight ledger inclusion
     */
    function applySolvencyBoost(
        bytes32 nullifier,
        uint8 tier,
        uint256 timestamp,
        bytes calldata signature
    ) external override {
        require(!usedNullifiers[nullifier], "Nullifier already consumed");
        require(tier >= 1 && tier <= 4, "Invalid tier");
        require(block.timestamp <= timestamp + 7 days, "Attestation expired");

        // Verify relayer signature over (msg.sender, nullifier, tier, timestamp, chainId)
        bytes32 messageHash = keccak256(
            abi.encodePacked(
                "\x19Ethereum Signed Message:\n32",
                keccak256(abi.encodePacked(msg.sender, nullifier, tier, timestamp, block.chainid))
            )
        );

        address recovered = recoverSigner(messageHash, signature);
        require(recovered == relayerOracle, "Invalid relayer signature");

        // Mark nullifier as consumed to prevent replay
        usedNullifiers[nullifier] = true;

        // Apply lending bonuses based on verified tier
        uint256 borrowBonus;
        uint256 aprDiscount;

        if (tier == 1) {
            // Bronze ($10k+ reserve)
            borrowBonus = 5_000 * 1e18;
            aprDiscount = 25; // 0.25% discount
        } else if (tier == 2) {
            // Silver ($25k+ reserve)
            borrowBonus = 15_000 * 1e18;
            aprDiscount = 75; // 0.75% discount
        } else if (tier == 3) {
            // Gold ($100k+ reserve)
            borrowBonus = 75_000 * 1e18;
            aprDiscount = 175; // 1.75% discount
        } else if (tier == 4) {
            // Whale ($500k+ reserve)
            borrowBonus = 350_000 * 1e18;
            aprDiscount = 350; // 3.50% discount
        }

        if (userTier[msg.sender] == 0) {
            totalBoostedUsers++;
        }

        userTier[msg.sender] = tier;
        userBorrowLimitBonus[msg.sender] = borrowBonus;
        userAprDiscountBps[msg.sender] = aprDiscount;
        totalBonusLiquidityUnlocked += borrowBonus;

        emit SolvencyVerified(msg.sender, tier, nullifier, timestamp);
    }

    function recoverSigner(bytes32 _hash, bytes memory _sig) internal pure returns (address) {
        if (_sig.length != 65) return address(0);
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := mload(add(_sig, 32))
            s := mload(add(_sig, 64))
            v := byte(0, mload(add(_sig, 96)))
        }
        if (v < 27) v += 27;
        return ecrecover(_hash, v, r, s);
    }
}
