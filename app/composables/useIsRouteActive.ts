/** `true` on `path` itself and on every route below it (e.g. `/teacher/qr` for `/teacher`). */
export function useIsRouteActive() {
  const route = useRoute();
  return (path: string) => route.path === path || route.path.startsWith(`${path}/`);
}
