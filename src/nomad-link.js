/** Nomad Link adapter placeholder. Implement protocol handshake and scene decoding here. */
export async function connectToNomad({ onStatus } = {}) {
  // No socket is opened until the official protocol transport is implemented.
  onStatus?.(false);
  return { connected: false, close() {} };
}