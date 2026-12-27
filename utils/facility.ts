const files = import.meta.glob<string>("../assets/facility/*.{png,webp,jpg}", {
  eager: true,
  query: "?url",
  import: "default",
});
const portraits = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [
    Number(path.split("/").pop()!.split(".")[0]),
    url,
  ]),
);
export function portrait(k: number): string | undefined {
  return (
    portraits[k + 1] ??
    (k === 5 ? portraits[1] : k === 6 ? portraits[2] : undefined)
  );
}
export function building(k: number, state: number) {
  if (k === 0) return "welcome-gate";
  const index = k === 1 ? 2 : k === 2 ? 1 : k;
  return "site" + index + "-" + (k <= 2 ? Math.max(2, state) : state);
}
