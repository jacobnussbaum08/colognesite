export function formatCurrencyRange(value) {
  return value;
}

export function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function average(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function scoreLabel(score) {
  if (score >= 90) return "Instant buy";
  if (score >= 80) return "Easy yes";
  if (score >= 70) return "Worth trying";
  return "Try before buying";
}

export function matchFilter(value, selected) {
  if (!selected || selected === "All") return true;
  if (Array.isArray(value)) return value.includes(selected);
  return value === selected;
}
