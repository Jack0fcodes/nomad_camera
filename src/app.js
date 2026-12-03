import { createCameraStore, renderCameraLayers } from "./cameras.js";
import { connectToNomad } from "./nomad-link.js";
import { createSceneViewer } from "./scene.js";
const status = document.querySelector("#connection-status");
const list = document.querySelector("#camera-list");
const viewer = createSceneViewer(document.querySelector("#viewport"));
const cameras = createCameraStore();
function refresh() {
  renderCameraLayers(list, cameras.getAll(), cameras.getActiveId(), id => {
    cameras.activate(id); viewer.setCamera(cameras.getActive()); refresh();
  });
}
document.querySelector("#add-camera").addEventListener("click", () => {
  cameras.add(viewer.captureCamera(`Camera ${cameras.getAll().length + 1}`)); refresh();
});
refresh();
connectToNomad({
  onStatus: connected => { status.textContent = connected ? "Connected" : "Disconnected"; },
  onSceneUpdate: scene => viewer.updateScene(scene)
}).catch(error => console.warn("Nomad Link adapter not implemented yet", error));