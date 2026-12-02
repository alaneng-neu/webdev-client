// Mirrors the server's requireFaculty guard; TAs get the student view
export const isFaculty = (user: { role?: string } | null | undefined) =>
  user?.role === "FACULTY" || user?.role === "ADMIN";
