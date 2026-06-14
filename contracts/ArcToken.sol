// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/**
 * ArcToken — a configurable ERC-20 for the Arc Token Terminal.
 *
 * Constructor mints `initialSupply` (already scaled to base units) to the deployer.
 * Mintable / Burnable capabilities are toggled at deploy time via constructor flags,
 * so a single bytecode blob serves every option combination.
 */
contract ArcToken {
    string public name;
    string public symbol;
    uint8 public immutable decimals;

    uint256 public totalSupply;

    bool public immutable mintable;
    bool public immutable burnable;

    address public owner;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == owner, "ArcToken: not owner");
        _;
    }

    constructor(
        string memory _name,
        string memory _symbol,
        uint8 _decimals,
        uint256 _initialSupply, // already scaled to base units
        bool _mintable,
        bool _burnable
    ) {
        name = _name;
        symbol = _symbol;
        decimals = _decimals;
        mintable = _mintable;
        burnable = _burnable;
        owner = msg.sender;

        totalSupply = _initialSupply;
        balanceOf[msg.sender] = _initialSupply;
        emit Transfer(address(0), msg.sender, _initialSupply);
    }

    function transfer(address to, uint256 value) external returns (bool) {
        _transfer(msg.sender, to, value);
        return true;
    }

    function approve(address spender, uint256 value) external returns (bool) {
        allowance[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    function transferFrom(address from, address to, uint256 value) external returns (bool) {
        uint256 allowed = allowance[from][msg.sender];
        require(allowed >= value, "ArcToken: insufficient allowance");
        if (allowed != type(uint256).max) {
            allowance[from][msg.sender] = allowed - value;
        }
        _transfer(from, to, value);
        return true;
    }

    function mint(address to, uint256 value) external onlyOwner {
        require(mintable, "ArcToken: not mintable");
        require(to != address(0), "ArcToken: mint to zero");
        totalSupply += value;
        balanceOf[to] += value;
        emit Transfer(address(0), to, value);
    }

    function burn(uint256 value) external {
        require(burnable, "ArcToken: not burnable");
        uint256 bal = balanceOf[msg.sender];
        require(bal >= value, "ArcToken: burn exceeds balance");
        balanceOf[msg.sender] = bal - value;
        totalSupply -= value;
        emit Transfer(msg.sender, address(0), value);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "ArcToken: zero owner");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function _transfer(address from, address to, uint256 value) internal {
        require(to != address(0), "ArcToken: transfer to zero");
        uint256 bal = balanceOf[from];
        require(bal >= value, "ArcToken: insufficient balance");
        balanceOf[from] = bal - value;
        balanceOf[to] += value;
        emit Transfer(from, to, value);
    }
}
