# WebSocket Sync Events (Scaffold)

Endpoint: `ws://localhost:4000/ws`

## Client -> Server
- `sync.hello` `{ token, deviceId }`
- `sync.subscribe` `{ scopes: ["tasks","notes","sheets","finance","time","settings"] }`
- `sync.push_ack` `{ eventIds: [] }`
- `ping` `{ ts }`

## Server -> Client
- `sync.hello` `{ ok: true, serverTime }`
- `sync.event` `{ event: SyncEvent }` (entity changed on another device/session)
- `sync.conflict` `{ entityType, entityId, serverVersion, serverRecord, clientMutationId }`
- `sync.error` `{ code, message }`
- `pong` `{ ts }`

## Conflict Strategy (recommended)
- Default: Last-write-wins by `updatedAt` + monotonic `version` check.
- Reject stale writes (`baseVersion` mismatch) and return server record.
- For notes/sheets: keep version snapshots and allow manual merge/restore.
- Financial ledger: never merge by field blindly; validate balance impact transactionally.
