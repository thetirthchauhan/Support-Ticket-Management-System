import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authenticate } from "@/lib/auth";

export async function DELETE(request, { params }) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role.name !== "MANAGER") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const ticketId = parseInt(params.id);
  if (isNaN(ticketId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

  // cascade delete related records
  await prisma.ticketComment.deleteMany({ where: { ticketId } });
  await prisma.ticketStatusLog.deleteMany({ where: { ticketId } });
  await prisma.ticket.delete({ where: { id: ticketId } });

  return new NextResponse(null, { status: 204 });
}
