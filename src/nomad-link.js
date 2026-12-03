const PROTOCOL_VERSION = 1;
const BRIDGE_VERSION = "0.1.0";
const CLIENT_NAME = "Nomad Camera";
const CAPABILITIES = ["mesh_full", "object_state", "mesh_instance"];

function tokenKey(host, port) { return `nomad-link-token:${host}:${port}`; }

function decodeFrame(buffer) {
  const bytes = buffer instanceof ArrayBuffer ? new Uint8Array(buffer) : new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  if (bytes.byteLength < 8) throw new Error("Invalid Nomad Link frame: header is incomplete.");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const jsonSize = view.getUint32(0, false);
  const binarySize = view.getUint32(4, false);
  if (jsonSize > 50 * 1024 * 1024) throw new Error("Nomad Link JSON frame exceeds 50 MiB.");
  if (8 + jsonSize + binarySize !== bytes.byteLength) throw new Error("Nomad Link frame size does not match its header.");
  const jsonBytes = bytes.subarray(8, 8 + jsonSize);
  const json = JSON.parse(new TextDecoder().decode(jsonBytes));
  const binary = bytes.slice(8 + jsonSize);
  if (json.binary_size !== undefined && json.binary_size !== binary.byteLength) {
    throw new Error("Nomad Link binary_size does not match the binary payload.");
  }
  return { json, binary };
}

function encodeFrame(json, binary = new Uint8Array()) {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(json));
  const payload = binary instanceof Uint8Array ? binary : new Uint8Array(binary);
  const frame = new Uint8Array(8 + jsonBytes.byteLength + payload.byteLength);
  const view = new DataView(frame.buffer);
  view.setUint32(0, jsonBytes.byteLength, false);
  view.setUint32(4, payload.byteLength, false);
  frame.set(jsonBytes, 8);
  frame.set(payload, 8 + jsonBytes.byteLength);
  return frame.buffer;
}

export function connectToNomad({ host, port = 48312, onState = () => {}, onMessage = () => {} }) {
  return new Promise((resolve, reject) => {
    const url = `ws://${host}:${port}/`;
    let socket;
    let settled = false;
    let keepAlive = null;
    let closedByUser = false;
    const setState = (state, detail = "") => onState(state, detail);

    try {
      socket = new WebSocket(url);
      socket.binaryType = "arraybuffer";
    } catch (error) {
      reject(error);
      return;
    }

    const fail = error => {
      setState("error", error.message || "Nomad Link connection error.");
      if (!settled) { settled = true; reject(error); }
    };

    socket.addEventListener("open", () => {
      const pairToken = localStorage.getItem(tokenKey(host, port)) || "";
      socket.send(encodeFrame({
        type: "hello",
        protocol: PROTOCOL_VERSION,
        pair_token: pairToken,
        bridge_version: BRIDGE_VERSION,
        client_name: CLIENT_NAME,
        device_name: navigator.userAgent.includes("iPad") ? "iPad" : "Web Device",
        capabilities: CAPABILITIES
      }));
      setState("connecting", "Connected to socket; waiting for Nomad pairing approval.");
    });

    socket.addEventListener("message", async event => {
      try {
        const data = event.data instanceof Blob ? await event.data.arrayBuffer() : event.data;
        const packet = decodeFrame(data);
        const msg = packet.json;

        if (msg.type === "pairing_pending") {
          setState("pairing", "Approve the pairing request in Nomad Sculpt. Keep this page open.");
          return;
        }
        if (msg.type === "hello") {
          if (msg.protocol !== PROTOCOL_VERSION) throw new Error(`Protocol mismatch: Nomad uses ${msg.protocol}, app supports ${PROTOCOL_VERSION}.`);
          if (msg.pair_token) localStorage.setItem(tokenKey(host, port), msg.pair_token);
          clearInterval(keepAlive);
          keepAlive = setInterval(() => {
            if (socket.readyState === WebSocket.OPEN) socket.send(encodeFrame({ type: "ping" }));
          }, 15000);
          setState("connected", `Paired with Nomad ${msg.nomad_version || ""}. Scene updates will appear when available.`);
          if (!settled) { settled = true; resolve({ close }); }
          return;
        }
        if (msg.type === "pong") return;
        if (msg.type === "error") {
          const detail = msg.message || msg.error || "Nomad Link reported an error.";
          setState("error", detail);
          return;
        }
        onMessage(packet);
      } catch (error) {
        fail(error);
      }
    });

    socket.addEventListener("error", () => {
      const error = new Error("WebSocket connection failed. Check the IP, port, Wi-Fi network, and browser security restrictions.");
      if (!settled) { settled = true; reject(error); }
      setState("error", error.message);
    });

    socket.addEventListener("close", event => {
      clearInterval(keepAlive);
      if (!closedByUser) setState("disconnected", event.reason || "Connection closed.");
      if (!settled) {
        settled = true;
        reject(new Error("Nomad closed the connection before pairing completed."));
      }
    });

    function close() {
      closedByUser = true;
      clearInterval(keepAlive);
      if (socket.readyState < WebSocket.CLOSING) socket.close(1000, "User disconnected");
      setState("disconnected", "Disconnected.");
    }
  });
}

export { decodeFrame, encodeFrame };