import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authenticate } from "@/lib/auth";
import { formatComment } from "@/lib/format";

export async function PATCH(request, { params }) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const commentId = parseInt(params.id);
  if (isNaN(commentId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  const existing = await prisma.ticketComment.findUnique({
    where: { id: commentId },
    include: { user: { include: { role: true } } },
  });

  if (!existing) return NextResponse.json({ error: "Comment not found" }, { status: 404 });

  if (user.role.name !== "MANAGER" && existing.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { comment } = body;

  if (!comment || comment.trim().length === 0) {
    return NextResponse.json({ error: "Comment is required" }, { status: 400 });
  }

  const updated = await prisma.ticketComment.update({
    where: { id: commentId },
    data: { comment },
    include: { user: { include: { role: true } } },
  });

  return NextResponse.json(formatComment(updated));
}

export async function DELETE(request, { params }) {
  const user = await authenticate(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const commentId = parseInt(params.id);
  if (isNaN(commentId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  const existing = await prisma.ticketComment.findUnique({ where: { id: commentId } });
  if (!existing) return NextResponse.json({ error: "Comment not found" }, { status: 404 });

  if (user.role.name !== "MANAGER" && existing.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.ticketComment.delete({ where: { id: commentId } });
  return new NextResponse(null, { status: 204 });
}
