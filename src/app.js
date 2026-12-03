import { createCameraStore, renderCameraLayers } from "./cameras.js";
import { connectToNomad } from "./nomad-link.js";
import { createSceneViewer } from "./scene.js";

const status = document.querySelector("#connection-status");
const message = document.querySelector("#connection-message");
const hostInput = document.querySelector("#host");
const portInput = document.querySelector("#port");
const connectButton = document.querySelector("#connect");
const list = document.querySelector("#camera-list");
const viewer = createSceneViewer(document.querySelector("#viewport"));
const cameras = createCameraStore();
let link = null;

function setStatus(state, text) {
  status.dataset.state = state;
  status.textContent = text;
}
function refreshCameras() {
  renderCameraLayers(list, cameras.getAll(), cameras.getActiveId(), id => {
    cameras.activate(id);
    viewer.setCamera(cameras.getActive());
    refreshCameras();
  });
}

document.querySelector("#add-camera").addEventListener("click", () => {
  cameras.add(viewer.captureCamera(`Camera ${cameras.getAll().length + 1}`));
  refreshCameras();
});

connectButton.addEventListener("click", async () => {
  const host = hostInput.value.trim();
  const port = Number(portInput.value);
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
    message.textContent = "Enter a valid IP address and port.";
    return;
  }
  link?.close();
  connectButton.disabled = true;
  setStatus("connecting", "Connecting");
  message.textContent = `Connecting to ${host}:${port}…`;
  try {
    link = await connectToNomad({
      host, port,
      onState: (state, detail) => {
        setStatus(state, state === "connected" ? "Connected" : state === "pairing" ? "Pairing pending" : state === "error" ? "Error" : "Disconnected");
        message.textContent = detail || "";
        connectButton.disabled = state === "connecting" || state === "pairing";
      },
      onMessage: packet => viewer.updateScene(packet)
    });
  } catch (error) {
    setStatus("error", "Connection failed");
    message.textContent = error.message || "Could not connect to Nomad.";
    connectButton.disabled = false;
  }
});

refreshCameras();