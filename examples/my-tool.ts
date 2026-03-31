/**
 * Example: Using my-tool programmatically
 *
 * This shows how the free and premium analysis functions
 * can be called directly from your own code.
 */

import { runFreeAnalysis } from "../src/commands/free";
import { runDeepAnalysis } from "../src/commands/premium";
import { checkLicense } from "../src/license";

async function main() {
  const targetFile = process.argv[2] || __filename;

  // --- Free analysis (no license needed) ---
  console.log("=== Free Analysis ===");
  const freeResult = await runFreeAnalysis(targetFile);
  console.log(freeResult);

  // --- Premium analysis (license required) ---
  console.log("\n=== Premium Analysis ===");
  const license = await checkLicense();

  if (!license.valid) {
    console.log("No premium license found.");
    console.log("Set MAINLAYER_LICENSE_KEY or get a license at https://mainlayer.fr");
    return;
  }

  const deepResult = await runDeepAnalysis(targetFile);
  console.log(deepResult);
}

main().catch(console.error);
