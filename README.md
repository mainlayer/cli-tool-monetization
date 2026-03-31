# cli-tool-monetization

[![CI](https://github.com/mainlayer/cli-tool-monetization/actions/workflows/ci.yml/badge.svg)](https://github.com/mainlayer/cli-tool-monetization/actions/workflows/ci.yml)
[![npm version](https://badge.fury.io/js/my-tool.svg)](https://badge.fury.io/js/my-tool)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A template for adding premium paid features to any Node.js CLI tool using [Mainlayer](https://mainlayer.fr).

## Features

- Free tier: basic file analysis (line count, word count, character count)
- Premium tier: deep analysis with complexity metrics, duplicate detection, and improvement suggestions
- License validation with local caching (24h TTL)
- Graceful degradation — network errors fall back to free tier

## Installation

```bash
npm install -g my-tool
```

## Quick Start

```bash
# Free analysis — no license needed
my-tool analyze ./src/index.ts

# Check your license status
my-tool license

# Premium deep analysis
export MAINLAYER_LICENSE_KEY=your_license_key
my-tool deep-analyze ./src/index.ts

# Or pass key inline
my-tool deep-analyze ./src/index.ts --license-key your_license_key
```

## Adding Mainlayer to Your Own CLI

1. Install the SDK:
   ```bash
   npm install @mainlayer/sdk
   ```

2. Copy `src/license.ts` into your project

3. Gate premium commands:
   ```typescript
   import { checkLicense } from "./license";

   const license = await checkLicense();
   if (!license.valid) {
     console.error("Premium feature requires a license. Get one at https://mainlayer.fr");
     process.exit(1);
   }
   // ... premium feature code
   ```

4. Create a resource on [mainlayer.fr](https://mainlayer.fr) and distribute license keys to paying customers.

## Architecture

```
src/
├── index.ts          # CLI entry point (commander)
├── license.ts        # License verification + local cache
└── commands/
    ├── free.ts       # Free tier commands
    └── premium.ts    # Premium commands with license gate
```

## License Caching

To avoid network latency on every command, verified licenses are cached in `~/.my-tool-license` for 24 hours. Clear the cache with:

```bash
rm ~/.my-tool-license
```

## Get a License

Visit [mainlayer.fr](https://mainlayer.fr) to create an account and start selling premium access to your CLI tool.
