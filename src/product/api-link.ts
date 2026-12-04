export function viewer(path: string) {
  return "/api-viewer?request=" + encodeURIComponent(path);
}
