import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { formatTicket } from "@/lib/format";
import { getNextSequence } from "@/lib/sequence";

// Valid priority options for tickets
const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export async function POST(request) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!["USER", "MANAGER"].includes(user.role.name)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { title, description, priority } = body;

  if (!title || title.length < 5) {
    return NextResponse.json({ error: "Title must be at least 5 characters" }, { status: 400 });
  }
  if (!description || description.length < 10) {
    return NextResponse.json({ error: "Description must be at least 10 characters" }, { status: 400 });
  }
  if (!priority || !VALID_PRIORITIES.includes(priority)) {
    return NextResponse.json({ error: "Priority must be LOW, MEDIUM, or HIGH" }, { status: 400 });
  }

  const nextId = await getNextSequence("ticket");
  const ticket = await prisma.ticket.create({
    data: { id: nextId, title, description, priority, createdById: user.id },
    include: {
      createdBy: { include: { role: true } },
      assignedTo: { include: { role: true } },
    },
  });

  return NextResponse.json(formatTicket(ticket), { status: 201 });
}

export async function GET(request) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let where = {};
  if (user.role.name === "SUPPORT") {
    where = { assignedToId: user.id };
  } else if (user.role.name === "USER") {
    where = { createdById: user.id };
  }

  const tickets = await prisma.ticket.findMany({
    where,
    include: {
      createdBy: { include: { role: true } },
      assignedTo: { include: { role: true } },
    },
  });

  return NextResponse.json(tickets.map(formatTicket));
}
