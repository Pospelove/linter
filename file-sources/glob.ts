export function matchGlob(pattern: string, filePath: string): boolean {
  const p = pattern.replace(/\\/g, "/");
  const f = filePath.replace(/\\/g, "/");
  let regex = "";
  let i = 0;
  while (i < p.length) {
    if (p.charAt(i) === "*" && p.charAt(i + 1) === "*") {
      if (p.charAt(i + 2) === "/") {
        regex += "(?:.+/)?"; // **/ = zero or more path segments
        i += 3;
      } else {
        regex += ".*"; // ** at end
        i += 2;
      }
    } else if (p.charAt(i) === "*") {
      regex += "[^/]*";
      i++;
    } else {
      regex += p.charAt(i).replace(/[.+^${}()|[\]\\]/g, "\\$&");
      i++;
    }
  }
  return new RegExp(`^${regex}$`).test(f);
}
