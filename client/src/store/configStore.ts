import { z } from "zod";

export const RuleSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, { message: "Name is required" }),
  limit_class: z.enum(["plan", "product", "conditional", "allowlist"]),
  threshold: z
    .number()
    .int()
    .min(1, { message: "Threshold must be greater than 0" }),
  interval_seconds: z
    .number()
    .int()
    .min(1, { message: "Interval seconds must be greater than 0" }),
  // verbs: z
  //   .array(z.enum(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]))
  //   .optional(),
  uri_pattern: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (typeof val === "undefined" || val === "") return true;
        try {
          new RegExp(val);
          return true;
        } catch {
          return false;
        }
      },
      { message: "Invalid regular expression" }
    ),
  limit_key: z
    .string()
    .optional()
    .refine((v) => typeof v === "undefined" || v.length > 0, {
      message: "Limit key is required",
    }),
  conditions: z
    .array(
      z.object({
        variable: z.string(),
        operator: z.string(),
        value: z.string(),
      })
    )
    .optional(),
});

export const AllowlistSchema = z.object({
  id: z.string().optional(),
  method: z.string().optional(),
  path: z.string(),
});

export const NetworkAllowSchema = z.object({
  account_id: z.string(),
  cidr: z.string(),
});

export type Rule = z.infer<typeof RuleSchema>;
export type AllowEntry = z.infer<typeof AllowlistSchema>;
export type NetworkEntry = z.infer<typeof NetworkAllowSchema>;

const STORAGE_KEY = "nelly.config.v1";

export type ConfigBundle = {
  rules: Rule[];
  allowlist: AllowEntry[];
  network_allowlist: NetworkEntry[];
  conditional_limits: any[];
};

export function loadConfig(): ConfigBundle {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw)
    return {
      rules: [],
      allowlist: [],
      network_allowlist: [],
      conditional_limits: [],
    };
  try {
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (e) {
    return {
      rules: [],
      allowlist: [],
      network_allowlist: [],
      conditional_limits: [],
    };
  }
}

export function saveConfig(cfg: ConfigBundle) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg, null, 2));
}

export function importConfig(json: string): {
  ok: boolean;
  error?: string;
  config?: ConfigBundle;
} {
  try {
    const parsed = JSON.parse(json);
    // basic sanity: ensure arrays exist
    const cfg: ConfigBundle = {
      rules: Array.isArray(parsed.rules) ? parsed.rules : [],
      allowlist: Array.isArray(parsed.allowlist) ? parsed.allowlist : [],
      network_allowlist: Array.isArray(parsed.network_allowlist)
        ? parsed.network_allowlist
        : [],
      conditional_limits: Array.isArray(parsed.conditional_limits)
        ? parsed.conditional_limits
        : [],
    };
    saveConfig(cfg);
    return { ok: true, config: cfg };
  } catch (e: any) {
    return { ok: false, error: e?.message ?? String(e) };
  }
}
