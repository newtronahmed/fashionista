export const ORDER_STAGES = [
  "new_order",
  "materials_bought",
  "cutting_started",
  "sewing_in_progress",
  "fitting",
  "completed",
  "delivered",
] as const;

export type OrderStage = (typeof ORDER_STAGES)[number];

export const STAGE_LABELS: Record<OrderStage, string> = {
  new_order: "New Order",
  materials_bought: "Materials Bought",
  cutting_started: "Cutting Started",
  sewing_in_progress: "Sewing in Progress",
  fitting: "Fitting",
  completed: "Completed",
  delivered: "Delivered",
};

/** Returns the one allowed next stage, or null after delivery. */
export function nextStage(current: OrderStage): OrderStage | null {
  const index = ORDER_STAGES.indexOf(current);
  return index < ORDER_STAGES.length - 1 ? ORDER_STAGES[index + 1] : null;
}

/** Determines whether an undelivered order is past its local due date. */
export function isOverdue(
  dueDate: string,
  stage: OrderStage,
  today = new Date().toISOString().slice(0, 10),
): boolean {
  return stage !== "delivered" && dueDate < today;
}
