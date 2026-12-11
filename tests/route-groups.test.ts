import { it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { restaurantPages } from "@/features/navigation/manifest";

it("preserves every public page URL without duplicate route-group entries", () => {
  const files = execFileSync("rg", ["--files", "app"], { encoding: "utf8" })
    .trim()
    .split("\n")
    .filter((p) => p.endsWith("/page.tsx"));
  const urls = files
    .map(
      (p) =>
        "/" +
        p
          .split("/")
          .slice(1, -1)
          .filter((s) => !s.startsWith("("))
          .join("/"),
    )
    .sort();
  const expected = JSON.parse(
    readFileSync("tests/fixtures/page-routes.json", "utf8"),
  );
  expect(urls).toEqual(expected);
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls.some((path) => path === "/administrator" || path.startsWith("/administrator/"))).toBe(false);
  expect(urls.some((path) => path === "/setting" || path.startsWith("/setting/"))).toBe(false);
  expect(files.some((p) => p.startsWith("app/(pages)/"))).toBe(false);
});

it("gives every legacy page its group layout and each dashboard area its own shell", () => {
  for (const page of restaurantPages) {
    const group = page.source.split("/")[3];
    expect(existsSync("app/" + group + "/layout.tsx"), page.path).toBe(true);
  }
  for (const area of [
    "manager",
    "admin",
    "warehouse",
    "supplier",
    "staff",
    "customer",
    "account",
    "dashboard",
  ]) {
    const layout = readFileSync(
      "app/(dashboard)/" + area + "/layout.tsx",
      "utf8",
    );
    expect(layout).toContain("RestaurantDashboardLayout");
    expect(layout).toContain(
      'section="' + (area === "dashboard" ? "manager" : area) + '"',
    );
  }
  const root = readFileSync("app/layout.tsx", "utf8");
  expect(root).toContain("RestaurantProvider");
  expect(root).not.toContain("RestaurantLayout");
  const settings = readFileSync("app/(settings)/settings/layout.tsx", "utf8");
  expect(settings).toContain("RestaurantDashboardLayout");
  expect(settings).toContain('section="settings"');
});
