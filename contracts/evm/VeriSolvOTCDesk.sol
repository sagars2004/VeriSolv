// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./IVeriSolvConsumer.sol";

/**
 * @title VeriSolvOTCDesk
 * @notice EVM Dark Pool / Whale OTC Desk consumer that grants exclusive VIP room access
 * for high-net-worth traders proving Tier 4 ($500k+) solvency on Midnight without doxxing wallet size.
 */
contract VeriSolvOTCDesk is IVeriSolvConsumer {
    address public relayerOracle;
    address public owner;

    struct WhaleMember {
        bool hasAccess;
        uint256 joinedTimestamp;
        bytes32 nullifier;
    }

    mapping(bytes32 => bool) public usedNullifiers;
    mapping(address => WhaleMember) public whaleMembers;
    uint256 public totalWhaleMembers;

    event WhaleAccessGranted(address indexed member, bytes32 indexed nullifier, uint256 timestamp);

    constructor(address _relayerOracle) {
        owner = msg.sender;
        relayerOracle = _relayerOracle;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    function applySolvencyBoost(
        bytes32 nullifier,
        uint8 tier,
        uint256 timestamp,
        bytes calldata signature
    ) external override {
        require(!usedNullifiers[nullifier], "Nullifier already consumed");
        require(tier == 4, "Only Tier 4 (Whale $500k+) eligible for VIP OTC Desk");
        require(block.timestamp <= timestamp + 7 days, "Attestation expired");

        bytes32 messageHash = keccak256(
            abi.encodePacked(
                "\x19Ethereum Signed Message:\n32",
                keccak256(abi.encodePacked(msg.sender, nullifier, tier, timestamp, block.chainid))
            )
        );

        address recovered = recoverSigner(messageHash, signature);
        require(recovered == relayerOracle, "Invalid relayer signature");

        usedNullifiers[nullifier] = true;

        if (!whaleMembers[msg.sender].hasAccess) {
            totalWhaleMembers++;
        }

        whaleMembers[msg.sender] = WhaleMember({
            hasAccess: true,
            joinedTimestamp: timestamp,
            nullifier: nullifier
        });

        emit SolvencyVerified(msg.sender, tier, nullifier, timestamp);
        emit WhaleAccessGranted(msg.sender, nullifier, timestamp);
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
