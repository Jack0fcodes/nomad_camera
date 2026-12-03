/** Temporary protocol packet receiver. Three.js scene decoding comes next. */
export function createSceneViewer(container) {
  const objects = new Map();
  let activeCamera = null;

  return {
    updateScene(packet) {
      const { json, binary } = packet;
      if (json.type === "mesh_full") objects.set(json.mesh_id, { json, binary });
      else if (json.type === "object_state") {
        const current = objects.get(json.link_id) || {};
        objects.set(json.link_id, { ...current, state: json });
      } else if (json.type === "object_delete") objects.delete(json.link_id);
      container.dataset.lastMessage = json.type || "unknown";
      container.dataset.objectCount = String(objects.size);
      const placeholder = container.querySelector(".placeholder");
      if (placeholder) placeholder.textContent = `Link active · ${objects.size} mesh object(s) received · renderer pending`;
    },
    setCamera(cameraState) { activeCamera = cameraState; },
    captureCamera(name) {
      return { id: crypto.randomUUID(), name, position: [0, 0, 5], target: [0, 0, 0], projection: "perspective", fov: 50, locked: true };
    },
    getActiveCamera() { return activeCamera; },
    getObjects() { return objects; }
  };
}