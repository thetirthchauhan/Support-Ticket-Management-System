import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { formatComment } from "@/lib/format";
import { getNextSequence } from "@/lib/sequence";

async function checkTicketAccess(user, ticket) {
  if (user.role.name === "MANAGER") return true;
  if (user.role.name === "SUPPORT" && ticket.assignedToId === user.id) return true;
  if (user.role.name === "USER" && ticket.createdById === user.id) return true;
  return false;
}

export async function POST(request, { params }) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ticketId = parseInt(params.id);
  if (isNaN(ticketId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

  if (!(await checkTicketAccess(user, ticket))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { comment } = body;

  if (!comment || comment.trim().length === 0) {
    return NextResponse.json({ error: "Comment is required" }, { status: 400 });
  }

  const nextId = await getNextSequence("ticketComment");
  const newComment = await prisma.ticketComment.create({
    data: { id: nextId, ticketId, userId: user.id, comment },
    include: { user: { include: { role: true } } },
  });

  return NextResponse.json(formatComment(newComment), { status: 201 });
}

export async function GET(request, { params }) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ticketId = parseInt(params.id);
  if (isNaN(ticketId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

  if (!(await checkTicketAccess(user, ticket))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const comments = await prisma.ticketComment.findMany({
    where: { ticketId },
    include: { user: { include: { role: true } } },
  });

  return NextResponse.json(comments.map(formatComment));
}
