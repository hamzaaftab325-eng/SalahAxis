// Strict gate evaluation is independent of the network and prayer engine.
export function referenceFailures(summary, fieldCount, fieldCountPerRequest) {
  const failures = [];
  if (summary.errors || summary.captured !== summary.requests)
    failures.push("Incomplete reference capture");
  if (fieldCount !== summary.requests * fieldCountPerRequest)
    failures.push("Incomplete field coverage");
  if (summary.differences)
    failures.push(`Raw timestamp differences: ${summary.differences}`);
  if (summary.requiresReview)
    failures.push(`Unresolved event comparisons: ${summary.requiresReview}`);
  if (summary.wireDifferences)
    failures.push(`Reference-format differences: ${summary.wireDifferences}`);
  if (summary.wireUnresolved)
    failures.push(`Unresolved reference formats: ${summary.wireUnresolved}`);
  return failures;
}
