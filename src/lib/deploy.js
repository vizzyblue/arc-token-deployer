import { ethers } from "ethers";
import { ARC_TOKEN_ABI, ARC_TOKEN_BYTECODE } from "../contracts/arcToken.js";

// Deploys an ArcToken and verifies bytecode exists at the resulting address.
//
// onHash(hash)   — called as soon as the tx hash is available (pending state)
// returns { address, txHash }
// throws on failure (including the getCode 0x check).
export async function deployToken({ signer, name, symbol, supply, decimals, mintable, burnable, onHash }) {
  const dec = Number(decimals);
  // Scale supply to base units using BigInt-safe parseUnits.
  const scaled = ethers.parseUnits(String(supply), dec);

  const factory = new ethers.ContractFactory(
    ARC_TOKEN_ABI,
    ARC_TOKEN_BYTECODE,
    signer
  );

  // constructor(name, symbol, decimals, initialSupply(base units), mintable, burnable)
  const contract = await factory.deploy(
    name,
    symbol,
    dec,
    scaled,
    !!mintable,
    !!burnable
  );

  const tx = contract.deploymentTransaction();
  if (tx?.hash && onHash) onHash(tx.hash);

  // Wait for the contract to be mined.
  await contract.waitForDeployment();
  const address = await contract.getAddress();

  // CRITICAL: never trust an address without verifying bytecode exists.
  const provider = signer.provider;
  const code = await provider.getCode(address);
  if (!code || code === "0x") {
    const err = new Error(
      "Contract deployment failed — no bytecode found at address."
    );
    err.code = "NO_BYTECODE";
    err.address = address;
    throw err;
  }

  return { address, txHash: tx?.hash };
}
