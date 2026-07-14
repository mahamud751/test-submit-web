import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, UnauthorizedError, assertSameOrigin } from "@/lib/auth";
import { createReplySchema, paginationSchema } from "@/lib/validation";
import { replyToDTO } from "@/lib/dto";

const AUTHOR_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  avatarUrl: true,
} as const;

async function assertCommentVisible(commentId: string, userId: string) {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { post: { select: { visibility: true, authorId: true } } },
  });
  if (
    !comment ||
    (comment.post.visibility === "PRIVATE" && comment.post.authorId !== userId)
  ) {
    return null;
  }
  return comment;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser();
    const { id: commentId } = await params;

    const comment = await assertCommentVisible(commentId, user.id);
    if (!comment) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const parsed = paginationSchema.safeParse({
      cursor: searchParams.get("cursor") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid query params" }, { status: 400 });
    }
    const { cursor, limit } = parsed.data;

    const replies = await prisma.reply.findMany({
      where: { commentId },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      include: {
        author: { select: AUTHOR_SELECT },
        _count: { select: { likes: true } },
      },
    });

    const hasMore = replies.length > limit;
    const page = hasMore ? replies.slice(0, limit) : replies;

    const likedIds =
      page.length > 0
        ? await prisma.replyLike.findMany({
            where: { userId: user.id, replyId: { in: page.map((r) => r.id) } },
            select: { replyId: true },
          })
        : [];
    const likedSet = new Set(likedIds.map((l) => l.replyId));

    return NextResponse.json({
      replies: page.map((r) => replyToDTO(r, likedSet.has(r.id))),
      nextCursor: hasMore ? page[page.length - 1].id : null,
    });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw err;
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const { id: commentId } = await params;

    const comment = await assertCommentVisible(commentId, user.id);
    if (!comment) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = createReplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const reply = await prisma.reply.create({
      data: { text: parsed.data.text, commentId, authorId: user.id },
      include: {
        author: { select: AUTHOR_SELECT },
        _count: { select: { likes: true } },
      },
    });

    return NextResponse.json(replyToDTO(reply, false), { status: 201 });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw err;
  }
}
