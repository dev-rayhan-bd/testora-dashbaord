// Section 14.3 – image replace/delete. One editable image = the URL the backend last
// returned plus the admin's pending change (a new file, or a removal request).

export type ImageFieldState = {
  /** URL from the latest backend response; null when the entity has no image. */
  serverUrl: string | null;
  /** Newly picked file to upload (replaces serverUrl on save). */
  file: File | null;
  /** True when the admin asked to delete the existing image. */
  remove: boolean;
};

export const MB = 1024 * 1024;

/** Fresh state from a backend value: no pending changes, so no local preview survives. */
export function imageFromServer(url: string | null | undefined): ImageFieldState {
  return { serverUrl: url || null, file: null, remove: false };
}

export function hasPendingImageChange(state: ImageFieldState): boolean {
  return state.file !== null || (state.remove && state.serverUrl !== null);
}

/** Whether the entity will have an image after saving. */
export function willHaveImage(state: ImageFieldState): boolean {
  return state.file !== null || (!state.remove && state.serverUrl !== null);
}
