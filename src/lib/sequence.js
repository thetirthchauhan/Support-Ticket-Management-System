import prisma from "./prisma";

export async function getNextSequence(name) {
  try {
    const updated = await prisma.counter.update({
      where: { id: name },
      data: { seq: { increment: 1 } },
    });
    return updated.seq;
  } catch {
    const created = await prisma.counter.create({ data: { id: name, seq: 1 } });
    return created.seq;
  }
}
