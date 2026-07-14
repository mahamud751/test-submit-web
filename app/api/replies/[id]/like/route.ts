import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, UnauthorizedError, assertSameOrigin } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const { id: replyId } = await params;

    const reply = await prisma.reply.findUnique({
      where: { id: replyId },
      include: {
        comment: { include: { post: { select: { visibility: true, authorId: true } } } },
      },
    });
    if (
      !reply ||
      (reply.comment.post.visibility === "PRIVATE" &&
        reply.comment.post.authorId !== user.id)
    ) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const existing = await prisma.replyLike.findUnique({
      where: { replyId_userId: { replyId, userId: user.id } },
    });

    if (existing) {
      await prisma.replyLike.delete({ where: { id: existing.id } });
    } else {
      await prisma.replyLike.create({ data: { replyId, userId: user.id } });
    }

    const likeCount = await prisma.replyLike.count({ where: { replyId } });

    return NextResponse.json({ liked: !existing, likeCount });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw err;
  }
}
