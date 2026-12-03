# Nomad Camera

A minimal PWA companion for receiving Nomad Sculpt's working-camera state. The current milestone is camera data synchronization only; it does not render the sculpt or send edits.

## Nomad Link connection

- WebSocket transport: `ws://HOST:48312/`
- Protocol version: 1
- Framing: 4-byte big-endian JSON length, 4-byte big-endian binary length, UTF-8 JSON, then binary payload.
- The client advertises only the `camera` capability. This asks Nomad to expose its working-view sync toggle and send `camera` messages.
- Approve the first pairing request in Nomad. The returned pair token is stored in localStorage for that host and port.

## Using it

1. Put the Nomad device's local IP address into the app and connect on port 48312.
2. Approve the pairing request in Nomad if prompted.
3. Enable the camera/view synchronization option for this peer in Nomad.
4. Move the working camera in Nomad. The app displays the latest `world_from_view`, pivot, FOV, projection mode, and orthographic scale when supplied.

## Browser note

A PWA served over HTTPS cannot normally open an insecure `ws://` connection because browsers block mixed content. A local secure WebSocket bridge/proxy or a trusted local origin may be needed depending on where the PWA is hosted.

## Current scope

Implemented: protocol v1 WebSocket framing, hello/pairing, saved pair token, ping/pong, advertising the `camera` capability, and displaying incoming working-camera packets.

Not implemented: 3D rendering, mesh reception/decoding, camera-layer capture/restore, automatic discovery, or reconnect logic.
