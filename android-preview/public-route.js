// Forward public navigation fields only. Device ownership, scope and report
// semantics are resolved by the same Android bundle that runs on the phone.
const number = /^\d{10}$/;
const devices = /^\d{10}(?:\.\d{10})?(?:,\d{10}(?:\.\d{10})?)*$/;
const fields = {
  period: /^(?:hour|day|week|month)$/,
  at: /^\d{1,15}$/,
  tab: /^(?:level|flow)$/,
  raw: /^[01]$/,
  metric: /^(?:inflowL|outflowL)$/,
  selected: /^(?:0|[1-9]\d*)$/,
};

export function copyPublicRoute(from, to, allowedViews) {
  if (from.search.length > 2048) return;
  const src = from.searchParams;
  const out = to.searchParams;
  const matches = (key, pattern) => src.getAll(key).length === 1 && pattern.test(src.get(key));
  const view = src.get("view");
  if (src.getAll("view").length > 1) return;
  if (view === "siteReports") {
    if (!matches("devices", devices) || src.has("device") || src.has("kit")) return;
    out.set("devices", src.get("devices"));
  } else {
    if (!matches("device", number) || src.has("devices") || (src.has("kit") && !matches("kit", number))) return;
    out.set("device", src.get("device"));
    if (src.has("kit")) out.set("kit", src.get("kit"));
  }
  if (view === "reports" || view === "siteReports") out.set("view", view);
  else if (allowedViews.has(view)) out.set("view", view);
  if (["graph", "reports", "siteReports"].includes(view)) {
    for (const [key, pattern] of Object.entries(fields)) {
      if (matches(key, pattern)) out.set(key, src.get(key));
    }
  }
}
