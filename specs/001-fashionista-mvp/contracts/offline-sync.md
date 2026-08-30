# Offline Sync Contract

**Feature**: `001-fashionista-mvp`  
**Related**: [http-api.md](./http-api.md) `POST /sync/mutations`, [data-model.md](../data-model.md)

## Client responsibilities

1. Persist recently fetched Customers, Orders, MeasurementSets (metadata + values the user opened) in IndexedDB.
2. On mutation while offline or request failure, enqueue `SyncQueueItem` with:
   - `id` (client UUID)
   - `type`: `stage_advance` | `note_update` | `payment_create`
   - `idempotencyKey` (stable for retries)
   - `payload` matching server expectations
   - `status`: `pending`
3. Show pending/synced/failed in UI on affected Order rows.
4. On reconnect (online event / app focus), flush queue via `POST /sync/mutations` in FIFO order per entity, then mark results.
5. Do **not** queue measurement share approvals or contact imports offline (require online for consent clarity).

## Server responsibilities

1. Treat `idempotencyKey` as unique per designer for payments and per order for stage advances.
2. For `stage_advance`, if `expectedFromStage` mismatches current stage:
   - If current already equals desired next from that expected → return `synced` (no-op success).
   - Else return `failed` with code `STAGE_CONFLICT`.
3. Never skip stages.
4. Emit notifications only on first successful apply (not on idempotent replay).

## Payload schemas

### stage_advance
```json
{
  "orderId": "uuid",
  "expectedFromStage": "sewing_in_progress"
}
```

### note_update
```json
{
  "orderId": "uuid",
  "notes": "string"
}
```

### payment_create
```json
{
  "orderId": "uuid",
  "amountMinor": 1000,
  "method": "cash",
  "paidAt": "ISO-8601",
  "notes": null
}
```
