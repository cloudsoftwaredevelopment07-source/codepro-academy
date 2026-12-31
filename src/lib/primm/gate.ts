export function canRunAfterPredict(prediction: string): boolean {
  return prediction.trim().length >= 3;
}

export function nextPrimmStage(
  current: "predict" | "run" | "investigate" | "modify" | "make",
): "predict" | "run" | "investigate" | "modify" | "make" {
  const order = ["predict", "run", "investigate", "modify", "make"] as const;
  const index = order.indexOf(current);
  return order[Math.min(index + 1, order.length - 1)] ?? "make";
}
