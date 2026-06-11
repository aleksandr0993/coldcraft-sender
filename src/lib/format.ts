export const VARIANT_LABELS: Record<string, string> = {
  direct_pain: "Direct pain-based",
  trigger_based: "Trigger / research-based",
  soft_networking: "Soft networking",
};

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-600 bg-green-50";
  if (score >= 60) return "text-yellow-600 bg-yellow-50";
  return "text-red-600 bg-red-50";
}

export function getConfidenceColor(confidence: number): string {
  if (confidence >= 0.8) return "text-green-600";
  if (confidence >= 0.5) return "text-yellow-600";
  return "text-red-600";
}
