export function homeForRole(role: unknown): string {
  if (role === "kitchen") return "/kitchen";
  if (role === "delivery") return "/delivery";
  if (role === "admin") return "/admin";
  return "/plan";
}
