# Nomad Camera

A PWA companion for receiving Nomad Sculpt's working-camera state. It does not render the sculpt or send edits.

## Architecture
- GitHub Pages hosts the web interface.
- A Node.js bridge runs on the Mac on the same Wi-Fi as Nomad Sculpt.
- The bridge connects locally to Nomad at `ws://NOMAD_HOST:48312/`.
- Cloudflare Quick Tunnel exposes the bridge over HTTPS/WSS for the GitHub Pages app.
- The bridge advertises only the Nomad Link `camera` capability.

## Mac setup
In the repository folder run:
```sh
npm install
NOMAD_HOST=192.168.1.4 npm run bridge
```
Replace the IP with the one shown by Nomad Sculpt. The bridge prints a random access token; keep it private.

Install Cloudflare Tunnel (`cloudflared`) on the Mac. In a second Terminal window run:
```sh
cloudflared tunnel --url http://localhost:8787
```
Cloudflare prints a temporary `https://….trycloudflare.com` URL. Enter that URL and the bridge access token in the GitHub Pages app. The app converts the HTTPS URL to secure WSS automatically.

Keep both Terminal processes running. A Quick Tunnel URL can change after restart.

## Nomad setup
1. Put Nomad Sculpt in Host mode and note its local IP.
2. Start the bridge on the Mac with that IP.
3. Open GitHub Pages, enter the tunnel URL and bridge token, then connect.
4. Approve the first pairing request in Nomad.
5. Enable camera/view synchronization for the connected peer.

The Nomad pairing token is stored in `bridge/.pair-token` and excluded from Git.

## Security
The tunnel makes the bridge reachable from the internet. A random access token is required before it opens a Nomad connection. Do not share the token or commit it. Stop the bridge and tunnel when finished.

## Current scope
Implemented: Node.js WebSocket bridge, token-gated browser connection, Nomad pairing and ping/pong, and forwarding incoming camera messages.
Not implemented: 3D rendering, mesh decoding, camera-layer capture/restore, automatic discovery/reconnect, or a permanent hosted relay. Cloudflare Quick Tunnel is a temporary development tunnel.
