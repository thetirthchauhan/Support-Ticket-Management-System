import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { formatTicket } from "@/lib/format";

export async function PATCH(request, { params }) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!["MANAGER", "SUPPORT"].includes(user.role.name)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ticketId = parseInt(params.id);
  if (isNaN(ticketId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

  const body = await request.json();
  const { userId } = body;

  if (userId === undefined || userId === null) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  const assignee = await prisma.user.findUnique({
    where: { id: userId },
    include: { role: true },
  });

  if (!assignee) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (assignee.role.name === "USER") {
    return NextResponse.json({ error: "Cannot assign ticket to USER role" }, { status: 400 });
  }

  const updated = await prisma.ticket.update({
    where: { id: ticketId },
    data: { assignedToId: userId },
    include: {
      createdBy: { include: { role: true } },
      assignedTo: { include: { role: true } },
    },
  });

  return NextResponse.json(formatTicket(updated));
}
