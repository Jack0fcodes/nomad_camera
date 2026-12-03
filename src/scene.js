/** Independent viewer placeholder. TODO: add Three.js renderer and Nomad scene decoding. */
export function createSceneViewer(container) {
  let activeCamera = null;
  return {
    updateScene(scene) { container.dataset.sceneReady = String(Boolean(scene)); },
    setCamera(camera) { activeCamera = camera; /* Apply to the viewer's own camera, not Nomad's. */ },
    captureCamera(name) {
      return { id: crypto.randomUUID(), name, position: [0,0,5], target: [0,0,0], projection: "perspective", fov: 50, locked: true };
    },
    getActiveCamera() { return activeCamera; }
  };
}