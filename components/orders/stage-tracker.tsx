"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  nextStage,
  ORDER_STAGES,
  STAGE_LABELS,
  type OrderStage,
} from "@/lib/domain/stages";
import { enqueueMutation } from "@/lib/sync/queue";

/** Visualizes fixed production progress and advances exactly one stage. */
export function StageTracker({
  orderId,
  stage,
}: {
  orderId: string;
  stage: OrderStage;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const next = nextStage(stage);
  const currentIndex = ORDER_STAGES.indexOf(stage);

  async function advance() {
    setPending(true);
    setError("");
    const idempotencyKey = crypto.randomUUID();
    try {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        await enqueueMutation({
          type: "stage_advance",
          idempotencyKey,
          payload: { orderId, expectedFromStage: stage },
        });
        setError("");
        router.refresh();
        return;
      }
      const response = await fetch(`/api/v1/orders/${orderId}/stage/advance`, {
        method: "POST",
        headers: { "idempotency-key": idempotencyKey },
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) {
        if (!navigator.onLine) {
          await enqueueMutation({
            type: "stage_advance",
            idempotencyKey,
            payload: { orderId, expectedFromStage: stage },
          });
          router.refresh();
          return;
        }
        throw new Error(data.error?.message ?? "Could not update stage.");
      }
      router.refresh();
    } catch (caught) {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        await enqueueMutation({
          type: "stage_advance",
          idempotencyKey,
          payload: { orderId, expectedFromStage: stage },
        });
        router.refresh();
      } else {
        setError(caught instanceof Error ? caught.message : "Could not update stage.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="stack">
      <div className="app-header">
        <h2 className="subtitle">Production stage</h2>
        <span className="meta">
          {currentIndex + 1} / {ORDER_STAGES.length}
        </span>
      </div>
      <hr className="stitch-rule stitch-rule--muted" aria-hidden />
      <ol className="stage-track" style={{ listStyle: "none", margin: 0 }}>
        {ORDER_STAGES.map((item, index) => {
          const complete = index < currentIndex;
          const current = item === stage;
          return (
            <li
              key={item}
              aria-current={current ? "step" : undefined}
              className={`stage-track__step${complete ? " is-complete" : ""}${current ? " is-current" : ""}`}
            >
              <span className="meta" style={{ color: current ? "inherit" : undefined }}>
                Notch {index + 1}
              </span>
              <div>{STAGE_LABELS[item]}</div>
            </li>
          );
        })}
      </ol>
      {next ? (
        <div className="sticky-cta">
          <Button onClick={advance} disabled={pending} style={{ width: "100%" }}>
            {pending ? "Updating…" : `Update Stage · ${STAGE_LABELS[next]}`}
          </Button>
        </div>
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
    </section>
  );
}
