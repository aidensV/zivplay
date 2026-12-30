export function setPageMeta(title: string, description: string): void {
  if (typeof document === 'undefined') return;
  document.title = title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) {
    meta.setAttribute('content', description);
  }
}
