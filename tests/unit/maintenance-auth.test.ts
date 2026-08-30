import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { authorizeMaintenanceRequest } from "@/lib/media/maintenance-auth";

function requestWith(headers: HeadersInit): Request {
  return new Request("http://localhost/api/v1/media/gc", { headers });
}

describe("authorizeMaintenanceRequest", () => {
  it("rejects when no maintenance secret is configured", () => {
    expect(() => authorizeMaintenanceRequest(requestWith({}), {})).toThrow(ApiError);
    try {
      authorizeMaintenanceRequest(requestWith({}), {});
    } catch (error) {
      expect((error as ApiError).code).toBe("MAINTENANCE_DISABLED");
    }
  });

  it("accepts x-maintenance-token", () => {
    expect(() =>
      authorizeMaintenanceRequest(requestWith({ "x-maintenance-token": "ops-secret" }), {
        maintenanceToken: "ops-secret",
      }),
    ).not.toThrow();
  });

  it("accepts Vercel Cron bearer CRON_SECRET", () => {
    expect(() =>
      authorizeMaintenanceRequest(requestWith({ Authorization: "Bearer cron-secret" }), {
        cronSecret: "cron-secret",
      }),
    ).not.toThrow();
  });

  it("rejects a mismatched token", () => {
    try {
      authorizeMaintenanceRequest(requestWith({ "x-maintenance-token": "nope" }), {
        maintenanceToken: "ops-secret",
      });
    } catch (error) {
      expect((error as ApiError).status).toBe(401);
      expect((error as ApiError).code).toBe("UNAUTHORIZED");
    }
  });
});
