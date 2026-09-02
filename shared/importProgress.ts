export function importProgressValue(stage: number, totalStages = 3) {
  if (stage <= 0 || totalStages <= 0) return 0;
  return Math.min(100, Math.round((stage / totalStages) * 100));
}

export type ImportFlowState = "idle" | "reading" | "validating" | "ready" | "cancelled";
export type ImportFlow = { state: ImportFlowState };
export type ImportFlowEvent = "read" | "validate" | "ready" | "cancel";

export function createImportFlow(): ImportFlow {
  return { state: "idle" };
}

export function transitionImportFlow(flow: ImportFlow, event: ImportFlowEvent): ImportFlow {
  if (flow.state === "cancelled" || event === "cancel") return { state: event === "cancel" ? "cancelled" : flow.state };
  if (event === "read" && flow.state === "idle") return { state: "reading" };
  if (event === "validate" && flow.state === "reading") return { state: "validating" };
  if (event === "ready" && flow.state === "validating") return { state: "ready" };
  return flow;
}

export function canContinueImport(cancelled: boolean) {
  return !cancelled;
}

export function canSubmitImport(flow: ImportFlow) {
  return flow.state === "ready";
}
