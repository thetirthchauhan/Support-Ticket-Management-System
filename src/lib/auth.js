import jwt from "jsonwebtoken";
import prisma from "./prisma";

// JWT secret key - using env variable for security
const JWT_SECRET = process.env.JWT_SECRET || "secret";

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "24h" });
}

export async function authenticate(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { role: true },
    });
    return user;
  } catch {
    return null;
  }
}
