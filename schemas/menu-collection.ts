import { z } from "@gorth-com/structure/cores/zod";

export const menuTemplates = [
  "classic",
  "modern",
  "minimal",
  "premium",
  "mobile",
] as const;
export const menuLayouts = [
  "singleColumn",
  "twoColumn",
  "grid",
  "categoryTabs",
] as const;

export const menuTemplateSchema = z.enum(menuTemplates);
export const menuLayoutSchema = z.enum(menuLayouts);
