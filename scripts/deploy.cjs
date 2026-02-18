const { ethers } = require("ethers");
const fs = require("fs");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config({ path: '.env.local' });

async function main() {
  console.log("🚀 Starting deployment to opBNB Testnet...");

  // 1. Load the compiled contract artifact
  const artifactPath = "./artifacts/contracts/NFTDonation.sol/NFTDonation.json";

  if (!fs.existsSync(artifactPath)) {
    console.error("❌ Error: Artifact not found. Run 'npx hardhat compile' first.");
    process.exit(1);
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));
  const abi = artifact.abi;
  const bytecode = artifact.bytecode;

  // 2. Setup Provider and Wallet
  const rpcUrl = "https://opbnb-testnet-rpc.bnbchain.org";
  const privateKey = process.env.PRIVATE_KEY;

  if (!privateKey) {
    console.error("❌ Error: PRIVATE_KEY not found in .env.local");
    process.exit(1);
  }

  // Connect to the opBNB Testnet
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);

  console.log(`🔌 Connected to wallet: ${wallet.address}`);

  // 3. Create the Factory
  const factory = new ethers.ContractFactory(abi, bytecode, wallet);

  // 4. Deploy
  console.log("📤 Sending deployment transaction...");
  const contract = await factory.deploy();

  console.log("⏳ Waiting for transaction to be mined...");
  await contract.waitForDeployment();

  const address = await contract.getAddress();

  console.log("----------------------------------------------------");
  console.log("✅ NFTDonation Deployed Successfully!");
  console.log(`📍 Contract Address: ${address}`);
  console.log(`🔍 View on opBNBScan: https://testnet.opbnbscan.com/address/${address}`);
  console.log("----------------------------------------------------");
  console.log("\n📝 Next steps:");
  console.log(`1. Update your .env.local file with:`);
  console.log(`   NEXT_PUBLIC_CONTRACT_ADDRESS=${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});