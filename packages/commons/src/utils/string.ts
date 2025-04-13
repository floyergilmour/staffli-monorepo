export function prettyName(name: string | null | undefined): string {
  if (name === null || name === undefined) {
    return "null"
  }
  return name
    .replace(/_/g, " ")
    .split(" ")
    .map((substr) => {
      return substr.charAt(0).toUpperCase() + substr.slice(1).toLowerCase()
    })
    .join(" ")
}
