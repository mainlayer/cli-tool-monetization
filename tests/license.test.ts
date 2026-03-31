import { checkLicense, clearLicenseCache } from "../src/license";

// Mock @mainlayer/sdk
jest.mock("@mainlayer/sdk", () => ({
  MainlayerClient: jest.fn().mockImplementation(() => ({
    licenses: {
      verify: jest.fn(),
    },
  })),
}));

import { MainlayerClient } from "@mainlayer/sdk";

describe("checkLicense", () => {
  let mockVerify: jest.Mock;

  beforeEach(() => {
    clearLicenseCache();
    jest.clearAllMocks();
    delete process.env.MAINLAYER_LICENSE_KEY;

    mockVerify = jest.fn();
    (MainlayerClient as jest.Mock).mockImplementation(() => ({
      licenses: { verify: mockVerify },
    }));
  });

  it("returns free tier when no key is provided", async () => {
    const status = await checkLicense();
    expect(status.tier).toBe("free");
    expect(status.valid).toBe(false);
  });

  it("returns free tier when key is set via env and verification fails", async () => {
    process.env.MAINLAYER_LICENSE_KEY = "invalid-key";
    mockVerify.mockResolvedValueOnce({ valid: false });

    const status = await checkLicense();
    expect(status.valid).toBe(false);
    expect(status.tier).toBe("free");
  });

  it("returns premium tier when key is valid", async () => {
    mockVerify.mockResolvedValueOnce({
      valid: true,
      expiresAt: "2026-12-31T00:00:00Z",
    });

    const status = await checkLicense("valid-license-key");
    expect(status.valid).toBe(true);
    expect(status.tier).toBe("premium");
    expect(status.expiresAt).toBeInstanceOf(Date);
  });

  it("uses env variable when no explicit key is passed", async () => {
    process.env.MAINLAYER_LICENSE_KEY = "env-key";
    mockVerify.mockResolvedValueOnce({ valid: true });

    const status = await checkLicense();
    expect(mockVerify).toHaveBeenCalledWith({ licenseKey: "env-key" });
    expect(status.valid).toBe(true);
  });

  it("fails open (returns free) when network error occurs", async () => {
    mockVerify.mockRejectedValueOnce(new Error("Network error"));

    const status = await checkLicense("some-key");
    expect(status.valid).toBe(false);
    expect(status.tier).toBe("free");
  });

  it("uses cache on second call", async () => {
    mockVerify.mockResolvedValue({ valid: true });

    await checkLicense("cache-key");
    await checkLicense("cache-key");

    // Should only have been called once due to cache
    expect(mockVerify).toHaveBeenCalledTimes(1);
  });
});
