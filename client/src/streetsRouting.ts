export function isStreetsPath(path: string): boolean {
  const normalized = path.replace(/\/+$/, '') || '/';
  return normalized === '/streets' || normalized.startsWith('/streets/');
}
