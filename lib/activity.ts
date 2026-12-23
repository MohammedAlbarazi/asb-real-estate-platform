import { getDb } from "./db";
import type { AdminIdentity } from "./admin-policy";

export async function recordActivity(actor: AdminIdentity | null, action: string,
  outcome: string, targetId?: string, details?: unknown, operationId = crypto.randomUUID()) {
  return (await getDb()).adminActivity.create({ data: {
    operationId, actorId: actor?.id, actorUsername: actor?.sub ?? "unknown",
    action, outcome, targetId, details: details === undefined ? null : JSON.stringify(details),
  } });
}

// No generic request/FormData serialization: callers supply allowlisted values.
// STARTED is persisted before work. Events are never updated or deleted here.
export async function auditChange<T>(actor: AdminIdentity, action: string,
  targetId: string | undefined, before: unknown, work: () => Promise<T>,
  after: (result: T) => Promise<unknown> = async () => undefined): Promise<T> {
  const operationId = crypto.randomUUID();
  await recordActivity(actor, action, "STARTED", targetId, { before }, operationId);
  let result: T;
  try {
    result = await work();
  } catch (error) {
    await recordActivity(actor, action, "FAILED", targetId, undefined, operationId);
    throw error;
  }
  const rejected = typeof result === "object" && result !== null && "status" in result && result.status === "error";
  const snapshot = await after(result);
  await recordActivity(actor, action, rejected ? "REJECTED" : "COMPLETED",
    targetId, { before, after: snapshot }, operationId);
  return result;
}
