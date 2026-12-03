# Nomad Camera

Minimal PWA companion viewer for Nomad Sculpt with independent camera layers.

## Nomad Link connection

- WebSocket transport: `ws://HOST:48312/`
- Protocol framing: 4-byte big-endian JSON length, 4-byte big-endian binary length, UTF-8 JSON, then binary payload.
- Protocol version: 1
- Pairing: approve the first connection in Nomad. The returned pair token is stored in localStorage for that host and port.
- Viewer capabilities advertised: `mesh_full`, `object_state`, `mesh_instance`.

## Important browser limitation

A PWA served over HTTPS cannot normally open an insecure `ws://` connection because browsers block mixed content. For a hosted HTTPS PWA, use a local secure WebSocket bridge/proxy or serve the app from a trusted local origin on the same network. This app currently connects directly to Nomad's WebSocket endpoint.

## Current scope

Implemented: socket connection, protocol v1 handshake, pairing-pending state, token reuse, frame parsing, ping/pong keepalive, and receipt of mesh/object packets.

Not yet implemented: full mesh decoding/rendering, scene transfer requests, camera rendering, automatic device discovery, and reconnect logic.