# Nomad Camera

A small PWA companion for receiving Nomad Sculpt's working-camera state. It does not render the sculpt or send edits.

## Simple same-Wi-Fi setup

This version avoids Cloudflare Tunnel, a hosted relay, WebSocket bridge dependencies, and `npm install`.

- The Mac serves the app locally over Wi-Fi.
- The browser connects directly to Nomad Sculpt using Nomad Link.
- The Mac/iPad running the browser and the device running Nomad Sculpt must be on the same Wi-Fi network.
- GitHub remains the place where the project code is stored. Open the local address printed by the server rather than the GitHub Pages URL.

## Mac setup

1. Install Node.js LTS once from https://nodejs.org/.
2. Download or clone this repository to the Mac.
3. Open Terminal in the repository folder and run:

```sh
npm start
```

4. The Terminal prints a local address such as `http://192.168.1.10:8787`.
5. Open that address in Safari on the Mac or iPad. Keep the Terminal window running.

No `npm install` is needed. If macOS asks whether Node may accept incoming connections, allow it on your private network.

## Nomad Sculpt setup

1. On the device running Nomad Sculpt, enable Nomad Link Host mode.
2. Note the host IP address and port shown by Nomad (default port: `48312`).
3. On the Nomad Camera page, enter that IP and port, then tap Connect.
4. Approve the pairing request in Nomad Sculpt.
5. Enable the camera/view synchronization option in Nomad.

The pairing token is stored in the browser's local storage for that host and port.

## Important

- Do not open the GitHub Pages HTTPS URL for this local-only setup. Browsers block an HTTPS page from connecting to Nomad's plain `ws://` local endpoint. Use the local `http://` address printed by the Mac server.
- Both devices must remain on the same Wi-Fi. Guest networks or router client isolation can prevent devices from communicating.
- If Nomad runs on the same iPad as Safari, use the host IP shown by Nomad, not `localhost`.

## Current scope

Implemented: local static web server, direct Nomad Link connection, pairing, ping/pong, and receiving camera messages.

Not implemented: 3D mesh rendering, mesh decoding, camera-layer capture/restore, automatic host discovery, or background syncing.