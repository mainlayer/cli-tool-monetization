# cli-tool-monetization

[![CI](https://github.com/mainlayer/cli-tool-monetization/actions/workflows/ci.yml/badge.svg)](https://github.com/mainlayer/cli-tool-monetization/actions/workflows/ci.yml)
[![npm version](https://badge.fury.io/js/my-tool.svg)](https://badge.fury.io/js/my-tool)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Add a **freemium tier** to any Node.js CLI tool using [Mainlayer](https://mainlayer.fr). Free users get full functionality; premium unlocks advanced features. No payment processing to build yourself.

## Features

| Feature | Free | Premium |
|---------|:----:|:-------:|
| Basic file analysis | ✓ | ✓ |
| Complexity metrics | | ✓ |
| Duplicate detection | | ✓ |
| Improvement suggestions | | ✓ |
| Local caching (no API calls) | ✓ | ✓ |

## 5-Minute Setup

### 1. Install globally

```bash
npm install -g my-tool
```

### 2. Use free features immediately (no license needed)

```bash
my-tool analyze ./src/index.ts
# Output: lines: 150, words: 1200, characters: 8500
```

### 3. Get a Mainlayer license for premium features

Visit [mainlayer.fr](https://mainlayer.fr), sign up, create a resource, and get a license key.

### 4. Unlock premium features

```bash
export MAINLAYER_LICENSE_KEY=ml_live_xxxxxxxxxxxxx
my-tool deep-analyze ./src/index.ts
```

Or pass inline:
```bash
my-tool deep-analyze ./src/index.ts --license-key ml_live_xxxxxxxxxxxxx
```

## Adding This Pattern to Your CLI

### 1. Install dependency

```bash
npm install @mainlayer/sdk
```

### 2. Copy license check

Copy `src/license.ts` to your project.

### 3. Gate premium commands

```typescript
import { checkLicense } from "./license";

const license = await checkLicense();
if (!license.valid) {
  console.error("Premium feature locked. Get a license at https://mainlayer.fr");
  process.exit(1);
}
// ... run premium command ...
```

### 4. Distribute to customers

When customers buy a license, they get a key. No manual credential management needed — Mainlayer handles everything.

## How It Works

Free features run without any license check. When a user runs a premium command:

1. **Check cache** (`~/.my-tool-license`) — if valid, run immediately
2. **No cache?** Call Mainlayer API to verify license key
3. **API fails?** Fall back to free tier (graceful degradation)
4. **Valid?** Cache result (24h TTL) and run premium feature

Result: After first use, premium commands complete with **zero network latency**.

## Architecture

```
src/
├── index.ts           # CLI entry point (commander)
├── license.ts         # License check & 24h local cache
└── commands/
    ├── free.ts        # Free commands (always available)
    └── premium.ts     # Premium commands (license gated)
```

## Commands

```bash
my-tool analyze <file>         # Free: basic metrics
my-tool deep-analyze <file>    # Premium: detailed analysis
my-tool license                # Show license status
my-tool license clear          # Clear cache (forces API check)
```

## License Status

Check your license at any time:

```bash
my-tool license
# Output:
#   Status: valid
#   Tier: premium
#   Expires: 2026-12-31
#   Cached: yes (refreshed in 23h)
```

## Cache Management

Licenses are cached locally for 24 hours:

```bash
rm ~/.my-tool-license    # Clear cache, force API check next run
```

---

**Ready to monetize?** Create a resource on [mainlayer.fr](https://mainlayer.fr) and share license keys with paying customers.
