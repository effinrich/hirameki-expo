export function colorSchemeName(scheme: string | null | undefined): "light" | "dark" {
  return scheme === "light" ? "light" : "dark"
}
