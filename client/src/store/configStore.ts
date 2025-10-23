import { z } from "zod";

export const RuleSchema = z.object({
  id: z.string().optional(),
  limit_class: z.enum(["plan", "product", "conditional", "allowlist"]),
  name: z.string().min(1, { message: "Name is required" }),
  short_name: z.string().optional(),
  incident_id: z.string().optional(),
  // threshold: z
  //   .number()
  //   .int()
  //   .min(1, { message: "Threshold must be greater than 0" }),
  // interval_seconds: z
  //   .number()
  //   .int()
  //   .min(1, { message: "Interval seconds must be greater than 0" }),
  // verbs: z
  //   .array(z.enum(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]))
  //   .optional(),
  uri: z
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
  limits: z
    .array(
      z.object({
        condition: z
          .object({
            name: z.string().optional(),
            lhs: z.string(),
            operator: z.string(),
            rhs: z.string(),
          })
          .optional(),
        threshold: z.number().int().optional(),
        interval_seconds: z.number().int().optional(),
      })
    )
    .optional(),
});

export const AllowlistSchema = z.object({
  id: z.string().optional(),
  method: z.string().optional(),
  path: z.string(),
});

// Network allowlist is stored as a mapping from account_id -> array of CIDR strings
export const NetworkAllowSchema = z.record(z.array(z.string()));

export type Rule = z.infer<typeof RuleSchema>;
export type AllowEntry = z.infer<typeof AllowlistSchema>;
export type NetworkMapping = z.infer<typeof NetworkAllowSchema>;

const STORAGE_KEY = "nelly.config.v1";

export type ConfigBundle = {
  rules: Rule[];
  allowlist: AllowEntry[];
  network_allowlist: NetworkMapping; // account_id -> cidr[]
  conditional_limits: any[];
};

export function loadConfig(): ConfigBundle {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw)
    return {
      rules: [],
      allowlist: [],
      network_allowlist: {},
      conditional_limits: [],
    };
  try {
    const parsed = JSON.parse(raw);
    // Normalize older array shape (list of {account_id,cidr}) into mapping
    if (parsed && Array.isArray(parsed.network_allowlist)) {
      const map: any = {};
      parsed.network_allowlist.forEach((e: any) => {
        if (!e || !e.account_id) return;
        if (!map[e.account_id]) map[e.account_id] = [];
        if (e.cidr) map[e.account_id].push(e.cidr);
      });
      parsed.network_allowlist = map;
    }
    return parsed;
  } catch (e) {
    return {
      rules: [],
      allowlist: [],
      network_allowlist: {},
      conditional_limits: [],
    };
  }
}

export function saveConfig(cfg: ConfigBundle) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg, null, 2));
}

// Export rules + conditional limits as the runtime `limits.json` expected by the system.
export function exportLimitsJson(cfg?: ConfigBundle) {
  const c = cfg ?? loadConfig();

  // Start with normal rules (non-conditional) that have limit_class plan/product
  const out: any[] = [];

  c.rules.forEach((r: any) => {
    if (r.limit_class === "conditional") return; // skip, handled below

    // For non-conditional rules, threshold and interval are expected to be
    // part of per-limit entries. If the rule provides a `limits` array use it
    // to produce items with limits; otherwise emit a basic rule entry without
    // threshold/interval (the UI should let users add limits instead).
    if (r.limits && Array.isArray(r.limits) && r.limits.length > 0) {
      const base: any = {
        limit_class: r.limit_class,
        name: r.name,
        short_name: r.short_name ?? r.name,
        uri: r.uri,
        limit_key: Array.isArray(r.limit_key)
          ? r.limit_key
          : r.limit_key
          ? [r.limit_key]
          : [],
        limits: [],
      };
      r.limits.forEach((lim: any) => {
        const cond = lim.condition || {};
        base.limits.push({
          condition:
            cond.name ||
            (cond.lhs
              ? `${cond.lhs} ${cond.operator || ""} ${cond.rhs || ""}`
              : undefined),
          lhs: cond.lhs,
          operator: cond.operator,
          rhs: cond.rhs,
          threshold: lim.threshold,
          interval_seconds: lim.interval_seconds,
        });
      });
      out.push(base);
    } else {
      const base: any = {
        limit_class: r.limit_class,
        name: r.name,
        short_name: r.short_name ?? r.name,
      };
      if (r.uri) base.uri = r.uri;
      if (r.limit_key)
        base.limit_key = Array.isArray(r.limit_key)
          ? r.limit_key
          : [r.limit_key];
      out.push(base);
    }
  });

  // Append conditional limits from two sources: rules with limit_class conditional, and conditional_limits array
  const conditionalItems: any[] = [];

  c.rules.forEach((r: any) => {
    if (r.limit_class !== "conditional") return;
    const item: any = {
      limit_class: "conditional",
      name: r.name,
      short_name: r.short_name ?? r.name,
      incident_id: r.incident_id ?? null,
      uri: r.uri,
      limit_key: Array.isArray(r.limit_key)
        ? r.limit_key
        : r.limit_key
        ? [r.limit_key]
        : [],
      limits: [],
    };
    // If explicit `limits` provided on the rule, use those (they should already
    // include condition, threshold and interval_seconds).
    if (r.limits && Array.isArray(r.limits)) {
      r.limits.forEach((lim: any) => {
        // ensure shape
        const cond = lim.condition || {};
        item.limits.push({
          condition: {
            name:
              cond.name ??
              `${cond.lhs || ""} ${cond.operator || ""} ${cond.rhs || ""}`,
            lhs: cond.lhs,
            operator: cond.operator,
            rhs: cond.rhs,
          },
          threshold: lim.threshold,
          interval_seconds: lim.interval_seconds,
        });
      });
    }
    conditionalItems.push(item);
  });

  // Merge in explicit conditional_limits provided by UI
  (c.conditional_limits || []).forEach((ci: any) => {
    // assume already in final shape; but ensure limit_key array
    const copy = { ...ci };
    if (copy.limit_key && !Array.isArray(copy.limit_key))
      copy.limit_key = [copy.limit_key];
    conditionalItems.push(copy);
  });

  // Add conditionals after other rules
  conditionalItems.forEach((it) => out.push(it));

  return out;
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
