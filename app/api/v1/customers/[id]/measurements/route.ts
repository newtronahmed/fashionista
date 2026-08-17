import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/json";
import { requireRole } from "@/lib/auth/guards";
import {
  createLocalMeasurement,
  listCustomerMeasurements,
} from "@/lib/db/queries/measurements";

const schema = z.object({
  label: z.string().trim().min(1).max(120),
  unit: z.enum(["cm", "in"]).default("cm"),
  standardFields: z.record(z.string(), z.number()),
  customFields: z
    .array(z.object({ name: z.string().trim().min(1), value: z.number() }))
    .default([]),
  notes: z.string().trim().max(2000).nullable().optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

/** Lists CRM-local measurement sets for one designer-owned customer. */
export async function GET(_: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    const items = await listCustomerMeasurements(user.id, (await params).id);
    return jsonOk({ items });
  } catch (error) {
    return jsonError(error);
  }
}

/** Creates a CRM-local measurement set. */
export async function POST(request: Request, { params }: RouteContext) {
  try {
    const user = await requireRole("designer");
    const parsed = schema.parse(await request.json());
    const set = await createLocalMeasurement(user.id, (await params).id, parsed);
    return jsonOk({ set }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
