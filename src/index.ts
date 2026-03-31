#!/usr/bin/env node

import { Command } from "commander";
import { registerFreeCommands } from "./commands/free";
import { registerPremiumCommands } from "./commands/premium";

const program = new Command();

program
  .name("my-tool")
  .description("A CLI tool with free and premium tiers powered by Mainlayer")
  .version("1.0.0");

// Register free commands (no license required)
registerFreeCommands(program);

// Register premium commands (license required)
registerPremiumCommands(program);

program.addHelpText(
  "after",
  `
Examples:
  $ my-tool analyze ./src/index.ts          # Free analysis
  $ my-tool deep-analyze ./src/index.ts     # Premium analysis
  $ my-tool license                          # Check license status

Upgrade to premium at https://mainlayer.fr
`
);

program.parse(process.argv);
