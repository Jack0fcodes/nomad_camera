/** Receives Nomad's working-camera stream. No geometry or rendering yet. */
export function createSceneViewer(container) {
  let latestCamera = null;
  const placeholder = container.querySelector(".placeholder");

  function showValue(label, value) {
    const row = document.createElement("div");
    row.className = "camera-value";
    const name = document.createElement("span");
    name.className = "camera-value-label";
    name.textContent = label;
    const output = document.createElement("code");
    output.textContent = value;
    row.append(name, output);
    return row;
  }

  function renderCamera() {
    if (!latestCamera) return;
    container.replaceChildren();
    const heading = document.createElement("div");
    heading.className = "camera-stream-heading";
    heading.textContent = "Nomad working camera · Live data";
    container.append(heading);
    container.append(showValue("Projection", latestCamera.orthographic ? "Orthographic" : "Perspective"));
    container.append(showValue("Field of view", latestCamera.fov_y == null ? "—" : `${latestCamera.fov_y}°`));
    if (latestCamera.orthographic) container.append(showValue("Ortho scale", latestCamera.ortho_scale == null ? "—" : String(latestCamera.ortho_scale)));
    container.append(showValue("Pivot", formatVector(latestCamera.pivot)));
    container.append(showValue("World from view", formatMatrix(latestCamera.world_from_view)));
    container.append(showValue("Coordinate system", latestCamera.coordinate_system || "nomad_y_up"));
    container.append(showValue("Last update", new Date().toLocaleTimeString()));
  }

  return {
    updateScene(packet) {
      const { json } = packet;
      if (json.type !== "camera") return;
      latestCamera = json;
      renderCamera();
      container.dataset.lastMessage = "camera";
    },
    getCamera() { return latestCamera; }
  };
}

function formatVector(value) {
  return Array.isArray(value) ? value.map(n => Number(n).toFixed(3)).join(", ") : "Not supplied";
}
function formatMatrix(value) {
  return Array.isArray(value) ? value.map(n => Number(n).toFixed(3)).join(", ") : "Waiting for camera data";
}
