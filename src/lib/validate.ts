// Mirrors the server's rules so people see problems before they submit.
export function validateUsername(u: string): string | null {
  const v = u.trim();
  if (v.length < 3) return "Username must be at least 3 characters";
  if (v.length > 20) return "Username can be at most 20 characters";
  if (!/^[a-zA-Z0-9_.]+$/.test(v)) return "Use only letters, numbers, _ and .";
  return null;
}

export function validatePassword(p: string): string | null {
  if (p.length < 8) return "Password must be at least 8 characters";
  if (p.length > 72) return "Password can be at most 72 characters";
  return null;
}
