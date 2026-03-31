import { Command } from "commander";
import { checkLicense } from "../license";
import { runFreeAnalysis } from "./free";

export function registerPremiumCommands(program: Command): void {
  program
    .command("deep-analyze")
    .description("Deep code analysis with complexity metrics (premium)")
    .argument("<path>", "Path to analyze")
    .option("-k, --license-key <key>", "Mainlayer license key (or set MAINLAYER_LICENSE_KEY)")
    .option("--format <format>", "Output format: text|json", "text")
    .action(async (filePath: string, options: { licenseKey?: string; format: string }) => {
      const spinner = startSpinner("Verifying license");

      const license = await checkLicense(options.licenseKey);
      stopSpinner(spinner);

      if (!license.valid) {
        console.error(
          "\nPremium feature requires a valid license.\n" +
            "Get your license at: https://mainlayer.fr\n" +
            "Then run: my-tool deep-analyze <path> --license-key <key>\n" +
            "   or set: export MAINLAYER_LICENSE_KEY=<key>"
        );
        process.exit(1);
      }

      console.log(`Running deep analysis on: ${filePath}`);
      const result = await runDeepAnalysis(filePath);

      if (options.format === "json") {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`\nDeep Analysis: ${filePath}`);
        console.log(`  Lines:              ${result.lineCount}`);
        console.log(`  Words:              ${result.wordCount}`);
        console.log(`  Cyclomatic Complexity: ${result.complexity}`);
        console.log(`  Duplicate lines:    ${result.duplicateLines}`);
        console.log(`  Suggestions:`);
        result.suggestions.forEach((s) => console.log(`    - ${s}`));
      }
    });

  program
    .command("license")
    .description("Check license status")
    .option("-k, --license-key <key>", "Mainlayer license key")
    .action(async (options: { licenseKey?: string }) => {
      const license = await checkLicense(options.licenseKey);
      if (license.valid) {
        console.log(`License: Valid (${license.tier})`);
        if (license.expiresAt) {
          console.log(`Expires: ${license.expiresAt.toLocaleDateString()}`);
        }
      } else {
        console.log("License: Not found or invalid");
        console.log("Get a license at: https://mainlayer.fr");
      }
    });
}

export interface DeepAnalysisResult {
  path: string;
  lineCount: number;
  wordCount: number;
  complexity: number;
  duplicateLines: number;
  suggestions: string[];
}

export async function runDeepAnalysis(filePath: string): Promise<DeepAnalysisResult> {
  const base = await runFreeAnalysis(filePath);
  const fs = await import("fs/promises");
  const content = await fs.readFile(filePath, "utf-8");
  const lines = content.split("\n");

  // Simple cyclomatic complexity heuristic
  const controlKeywords = /\b(if|else|for|while|switch|case|catch|&&|\|\|)\b/g;
  const matches = content.match(controlKeywords) || [];
  const complexity = matches.length + 1;

  // Detect duplicate lines
  const seen = new Set<string>();
  let duplicateLines = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && seen.has(trimmed)) duplicateLines++;
    seen.add(trimmed);
  }

  const suggestions: string[] = [];
  if (complexity > 10) suggestions.push("High complexity - consider breaking into smaller functions");
  if (duplicateLines > 5) suggestions.push("Duplicate lines detected - consider extracting shared logic");
  if (base.lineCount > 300) suggestions.push("File is large - consider splitting into modules");
  if (suggestions.length === 0) suggestions.push("Code looks clean!");

  return {
    ...base,
    complexity,
    duplicateLines,
    suggestions,
  };
}

function startSpinner(message: string): NodeJS.Timeout {
  const frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
  let i = 0;
  process.stdout.write(`${frames[i]} ${message}...`);
  return setInterval(() => {
    i = (i + 1) % frames.length;
    process.stdout.write(`\r${frames[i]} ${message}...`);
  }, 80);
}

function stopSpinner(timer: NodeJS.Timeout): void {
  clearInterval(timer);
  process.stdout.write("\r\x1b[K");
}
