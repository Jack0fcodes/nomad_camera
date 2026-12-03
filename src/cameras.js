/** In-memory saved camera layers for the independent companion viewer. */
export function createCameraStore() {
  const cameras = []; let activeId = null;
  return {
    add(camera) { cameras.push(camera); activeId ??= camera.id; },
    getAll() { return [...cameras]; },
    getActiveId() { return activeId; },
    getActive() { return cameras.find(camera => camera.id === activeId) ?? null; },
    activate(id) { if (cameras.some(camera => camera.id === id)) activeId = id; }
  };
}
export function renderCameraLayers(container, cameras, activeId, onSelect) {
  container.replaceChildren();
  if (!cameras.length) { const p = document.createElement("p"); p.textContent = "No saved cameras yet."; container.append(p); return; }
  for (const camera of cameras) {
    const button = document.createElement("button");
    button.type = "button"; button.textContent = camera.name;
    button.dataset.active = String(camera.id === activeId);
    button.addEventListener("click", () => onSelect(camera.id));
    container.append(button);
  }
}