// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title GuardianRescue
 * @notice Gas station contract for rescuing stuck wallets on Mantle Network
 * @dev Users with no MNT can request rescue. Donors fund the pool.
 *      The contract sends small amounts of MNT to stuck wallets.
 */
contract GuardianRescue {
    address public owner;
    uint256 public rescueAmount = 0.01 ether; // 0.01 MNT per rescue (~100 txns)
    uint256 public totalRescues;
    uint256 public totalDonated;

    mapping(address => uint256) public lastRescueTime;
    mapping(address => uint256) public donations;

    uint256 public cooldown = 1 days; // Prevent abuse

    event Donated(address indexed donor, uint256 amount);
    event Rescued(address indexed wallet, uint256 amount, address indexed rescuer);
    event RescueAmountUpdated(uint256 newAmount);
    event CooldownUpdated(uint256 newCooldown);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice Donate MNT to the rescue pool
    function donate() external payable {
        require(msg.value > 0, "Must donate > 0");
        donations[msg.sender] += msg.value;
        totalDonated += msg.value;
        emit Donated(msg.sender, msg.value);
    }

    /// @notice Rescue a stuck wallet by sending it MNT for gas
    /// @param _wallet The stuck wallet address
    function rescue(address payable _wallet) external {
        require(_wallet != address(0), "Invalid address");
        require(address(this).balance >= rescueAmount, "Pool empty");
        require(
            block.timestamp >= lastRescueTime[_wallet] + cooldown,
            "Wallet was rescued recently"
        );

        lastRescueTime[_wallet] = block.timestamp;
        totalRescues++;

        _wallet.transfer(rescueAmount);
        emit Rescued(_wallet, rescueAmount, msg.sender);
    }

    /// @notice Check if a wallet can be rescued
    function canRescue(address _wallet) external view returns (bool) {
        return address(this).balance >= rescueAmount &&
               block.timestamp >= lastRescueTime[_wallet] + cooldown;
    }

    /// @notice Get contract status
    function getStatus() external view returns (
        uint256 _balance,
        uint256 _rescueAmount,
        uint256 _totalRescues,
        uint256 _totalDonated,
        uint256 _cooldown
    ) {
        return (address(this).balance, rescueAmount, totalRescues, totalDonated, cooldown);
    }

    /// @notice Owner: update rescue amount
    function setRescueAmount(uint256 _amount) external onlyOwner {
        require(_amount > 0 && _amount <= 1 ether, "Invalid amount");
        rescueAmount = _amount;
        emit RescueAmountUpdated(_amount);
    }

    /// @notice Owner: update cooldown
    function setCooldown(uint256 _cooldown) external onlyOwner {
        require(_cooldown >= 1 hours, "Min 1 hour");
        cooldown = _cooldown;
        emit CooldownUpdated(_cooldown);
    }

    /// @notice Owner: emergency withdraw
    function emergencyWithdraw() external onlyOwner {
        payable(owner).transfer(address(this).balance);
    }

    receive() external payable {
        donations[msg.sender] += msg.value;
        totalDonated += msg.value;
        emit Donated(msg.sender, msg.value);
    }
}
