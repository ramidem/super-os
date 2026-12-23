import { BadRequestException } from "@nestjs/common";
import { MemorySettingsRepository } from "./memory-settings.repository";
import { DEFAULT_APP_SETTINGS, SettingsService } from "./settings.service";

describe("SettingsService", () => {
  it("returns default settings before any update", async () => {
    const service = new SettingsService(new MemorySettingsRepository());
    expect(await service.get()).toEqual(DEFAULT_APP_SETTINGS);
  });

  it("persists valid updates and merges partial accents", async () => {
    const store = new MemorySettingsRepository();
    const service = new SettingsService(store);
    const updated = await service.update({
      themeMode: "dark",
      appAccents: { web: "cyan" },
    });

    expect(updated.themeMode).toBe("dark");
    expect(updated.appAccents.web).toBe("cyan");
    expect(updated.appAccents.design).toBe("purple");
    expect(updated.updatedAt).toBeDefined();

    const reloaded = await service.get();
    expect(reloaded.themeMode).toBe("dark");
    expect(reloaded.appAccents.web).toBe("cyan");
  });

  it("rejects invalid themeMode or accent color", async () => {
    const service = new SettingsService(new MemorySettingsRepository());
    await expect(service.update({ themeMode: "neon" as "dark" })).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.update({ appAccents: { web: "gold" as "yellow" } })).rejects.toThrow(
      BadRequestException,
    );
  });
});
