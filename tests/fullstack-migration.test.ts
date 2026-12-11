import {it,expect} from "vitest";
import {readFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {restaurantPages,legacySourceHash} from "@/features/navigation/manifest";
import {entities} from "@/features/workspace/entity";
import {recipeInput,scheduleInput,attendanceInput,menuInput,bookingInput} from "@/schemas/hospitality";
const uuid="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
it("maps all 196 legacy pages to their current routes", () => {
  expect(restaurantPages).toHaveLength(196);
  expect(new Set(restaurantPages.map((page) => page.path)).size).toBe(196);
  for (const page of restaurantPages) {
    const current = page.path === "/settings" || page.path.startsWith("/settings/")
      ? `app/(settings)${page.path}/page.tsx`
      : page.path === "/restaurant-dashboard"
        ? "app/(dashboard)/restaurant-dashboard/page.tsx"
        : page.source.replace("legacy/client/", "").replace("/administrator/", "/admin/");
    expect(existsSync(current), page.path).toBe(true);
  }
});
it("connects every workspace page to a real module, including procurement",()=>{for(const p of restaurantPages.filter(p=>p.feature==="workspace"))expect(entities[p.entity!],p.path).toBeDefined();});
it("keeps the legacy client/server source tree byte-for-byte unchanged",()=>{const files=execFileSync("rg",["--files","legacy/client","legacy/server"],{encoding:"utf8"}).trim().split("\n").filter(p=>/\.(ts|tsx|css|prisma)$/.test(p)).sort();const hash=createHash("sha256");for(const f of files){hash.update(f);hash.update(readFileSync(f));}expect(hash.digest("hex")).toBe(legacySourceHash);});
it("uses Primitive instead of restoring legacy UI, Redux or Prisma",()=>{const paths=execFileSync("rg",["--files","app","components","features","layouts","providers","models","database","schemas"],{encoding:"utf8"}).trim().split("\n").filter(p=>/\.tsx?$/.test(p));for(const p of paths){const body=readFileSync(p,"utf8");expect(body,p).not.toMatch(/from\s+["'](?:@prisma|react-redux|@reduxjs|@\/state|@\/components\/(?:ui|custom|io|dashboard)\/|[^"']*legacy\/)/);}for(const path of ["components/ui","components/custom","components/io","components/dashboard","components/layout","components/provider"])expect(existsSync(path),path).toBe(false);});
it("separates restaurant endpoints from public detail pages", () => {
  expect(existsSync("app/(api)/internal/[[...route]]/route.ts")).toBe(true);
  expect(existsSync("app/(api)/external/[[...route]]/route.ts")).toBe(true);
  expect(readFileSync("controllers/platform.ts", "utf8")).toContain('["/notification/feed","/payment/feed"]');
});
it("rejects forged role, overlapping interval payloads and duplicate ingredients before a write",()=>{expect(scheduleInput.safeParse({merchantId:uuid,storeId:uuid,memberUserId:uuid,startsAt:"2030-01-01T12:00:00Z",endsAt:"2030-01-01T11:00:00Z"}).success).toBe(false);expect(recipeInput.safeParse({merchantId:uuid,dishVariantId:uuid,name:"Recipe",servings:1,role:"owner",ingredients:[]}).success).toBe(false);expect(recipeInput.safeParse({merchantId:uuid,dishVariantId:uuid,name:"Recipe",servings:1,ingredients:[{ingredientVariantId:uuid,quantity:1,unit:"kg"},{ingredientVariantId:uuid,quantity:1,unit:"kg"}]}).success).toBe(false);expect(attendanceInput.safeParse({merchantId:uuid,storeId:uuid,memberUserId:uuid,workDate:"2030-01-01",checkedInAt:null,checkedOutAt:"2030-01-01T12:00:00Z"}).success).toBe(false);expect(menuInput.safeParse({merchantId:uuid,storeId:uuid,name:"Menu",startsAt:"2030-01-01T12:00:00Z",endsAt:"2030-01-01T11:00:00Z",productIds:[]}).success).toBe(false);expect(bookingInput.safeParse({tableId:uuid,guests:2,startsAt:"2030-01-01T01:00:00Z",endsAt:"2030-01-03T01:00:00Z"}).success).toBe(false);});

