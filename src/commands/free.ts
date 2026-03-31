import { Command } from "commander";

export function registerFreeCommands(program: Command): void {
  const freeCmd = program
    .command("analyze")
    .description("Analyze files (free tier)")
    .argument("<path>", "Path to analyze")
    .option("-f, --format <format>", "Output format: text|json", "text")
    .action(async (filePath: string, options: { format: string }) => {
      console.log(`Analyzing: ${filePath}`);
      const result = await runFreeAnalysis(filePath);

      if (options.format === "json") {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`\nResults for: ${filePath}`);
        console.log(`  Lines:      ${result.lineCount}`);
        console.log(`  Words:      ${result.wordCount}`);
        console.log(`  Characters: ${result.charCount}`);
        console.log(`\nUpgrade to premium for complexity metrics and suggestions.`);
        console.log(`  https://mainlayer.fr`);
      }
    });

  program
    .command("version")
    .description("Show version information")
    .action(() => {
      const pkg = require("../../package.json");
      console.log(`my-tool v${pkg.version}`);
      console.log(`Free tier - upgrade at https://mainlayer.fr`);
    });
}

export interface FreeAnalysisResult {
  path: string;
  lineCount: number;
  wordCount: number;
  charCount: number;
}

export async function runFreeAnalysis(filePath: string): Promise<FreeAnalysisResult> {
  const fs = await import("fs/promises");
  let content = "";

  try {
    content = await fs.readFile(filePath, "utf-8");
  } catch {
    throw new Error(`Cannot read file: ${filePath}`);
  }

  return {
    path: filePath,
    lineCount: content.split("\n").length,
    wordCount: content.split(/\s+/).filter(Boolean).length,
    charCount: content.length,
  };
}
