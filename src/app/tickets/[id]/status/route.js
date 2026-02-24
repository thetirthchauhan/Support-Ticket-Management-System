import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { formatTicket } from "@/lib/format";
import { getNextSequence } from "@/lib/sequence";

const VALID_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
const STATUS_ORDER = { OPEN: 0, IN_PROGRESS: 1, RESOLVED: 2, CLOSED: 3 };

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
  const { status } = body;

  if (!status || !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  // only allow one step forward: OPEN->IN_PROGRESS->RESOLVED->CLOSED
  if (STATUS_ORDER[status] !== STATUS_ORDER[ticket.status] + 1) {
    return NextResponse.json({ error: "Invalid status transition" }, { status: 400 });
  }

  // log the status change
  const logId = await getNextSequence("ticketStatusLog");
  await prisma.ticketStatusLog.create({
    data: {
      id: logId,
      ticketId,
      oldStatus: ticket.status,
      newStatus: status,
      changedById: user.id,
    },
  });

  const updated = await prisma.ticket.update({
    where: { id: ticketId },
    data: { status },
    include: {
      createdBy: { include: { role: true } },
      assignedTo: { include: { role: true } },
    },
  });

  return NextResponse.json(formatTicket(updated));
}
