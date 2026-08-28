// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./IVeriSolvConsumer.sol";

/**
 * @title VeriSolvRentalGate
 * @notice EVM tenant solvency verification gate that issues verified badges
 * for rental applicants proving liquid savings without leaking bank statements.
 */
contract VeriSolvRentalGate is IVeriSolvConsumer {
    address public relayerOracle;
    address public owner;

    struct TenantPassport {
        bool isVerified;
        uint8 tier;
        uint256 verifiedTimestamp;
        bytes32 nullifier;
    }

    mapping(bytes32 => bool) public usedNullifiers;
    mapping(address => TenantPassport) public tenantPassports;
    uint256 public totalVerifiedTenants;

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
        require(tier >= 1 && tier <= 4, "Invalid tier");

        bytes32 messageHash = keccak256(
            abi.encodePacked(
                "\x19Ethereum Signed Message:\n32",
                keccak256(abi.encodePacked(msg.sender, nullifier, tier, timestamp, block.chainid))
            )
        );

        address recovered = recoverSigner(messageHash, signature);
        require(recovered == relayerOracle, "Invalid relayer signature");

        usedNullifiers[nullifier] = true;

        if (!tenantPassports[msg.sender].isVerified) {
            totalVerifiedTenants++;
        }

        tenantPassports[msg.sender] = TenantPassport({
            isVerified: true,
            tier: tier,
            verifiedTimestamp: timestamp,
            nullifier: nullifier
        });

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
