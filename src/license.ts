import { MainlayerClient } from "@mainlayer/sdk";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

const CACHE_FILE = path.join(os.homedir(), ".my-tool-license");
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface LicenseStatus {
  valid: boolean;
  tier: "free" | "premium";
  expiresAt?: Date;
  cachedAt?: Date;
}

interface LicenseCache {
  status: LicenseStatus;
  cachedAt: number;
}

function readCache(): LicenseCache | null {
  try {
    const raw = fs.readFileSync(CACHE_FILE, "utf-8");
    const cache: LicenseCache = JSON.parse(raw);
    if (Date.now() - cache.cachedAt < CACHE_TTL_MS) {
      return cache;
    }
  } catch {
    // no cache or corrupt cache
  }
  return null;
}

function writeCache(status: LicenseStatus): void {
  const cache: LicenseCache = { status, cachedAt: Date.now() };
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache), "utf-8");
  } catch {
    // best-effort cache write
  }
}

export async function checkLicense(licenseKey?: string): Promise<LicenseStatus> {
  const key = licenseKey || process.env.MAINLAYER_LICENSE_KEY;

  if (!key) {
    return { valid: false, tier: "free" };
  }

  // Check cache first
  const cached = readCache();
  if (cached) {
    return { ...cached.status, cachedAt: new Date(cached.cachedAt) };
  }

  try {
    const client = new MainlayerClient({ apiKey: key });
    const result = await client.licenses.verify({ licenseKey: key });

    const status: LicenseStatus = {
      valid: result.valid,
      tier: result.valid ? "premium" : "free",
      expiresAt: result.expiresAt ? new Date(result.expiresAt) : undefined,
    };

    if (result.valid) {
      writeCache(status);
    }

    return status;
  } catch (err) {
    // Network error: fail open with free tier
    return { valid: false, tier: "free" };
  }
}

export function clearLicenseCache(): void {
  try {
    fs.unlinkSync(CACHE_FILE);
  } catch {
    // ignore if not present
  }
}
