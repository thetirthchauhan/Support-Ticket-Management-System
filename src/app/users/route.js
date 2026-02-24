import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { formatUser } from "@/lib/format";
import { getNextSequence } from "@/lib/sequence";

export async function POST(request) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role.name !== "MANAGER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const { name, email, password, role } = body;

  if (!name || !email || !password || !role) {
    return NextResponse.json({ error: "All fields required" }, { status: 400 });
  }

  const validRoles = ["MANAGER", "SUPPORT", "USER"];
  if (!validRoles.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already exists" }, { status: 400 });
  }

  const roleRecord = await prisma.role.findUnique({ where: { name: role } });
  if (!roleRecord) {
    return NextResponse.json({ error: "Role not found" }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const nextId = await getNextSequence("user");

  const newUser = await prisma.user.create({
    data: { id: nextId, name, email, password: hashedPassword, roleId: roleRecord.id },
    include: { role: true },
  });

  return NextResponse.json(formatUser(newUser), { status: 201 });
}

export async function GET(request) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role.name !== "MANAGER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const users = await prisma.user.findMany({ include: { role: true } });
  return NextResponse.json(users.map(formatUser));
}
