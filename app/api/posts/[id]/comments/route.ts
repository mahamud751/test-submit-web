import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, UnauthorizedError, assertSameOrigin } from "@/lib/auth";
import { createCommentSchema, paginationSchema } from "@/lib/validation";
import { commentToDTO } from "@/lib/dto";

const AUTHOR_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  avatarUrl: true,
} as const;

async function assertPostVisible(postId: string, userId: string) {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post || (post.visibility === "PRIVATE" && post.authorId !== userId)) {
    return null;
  }
  return post;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser();
    const { id: postId } = await params;

    const post = await assertPostVisible(postId, user.id);
    if (!post) {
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

    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      include: {
        author: { select: AUTHOR_SELECT },
        _count: { select: { likes: true, replies: true } },
      },
    });

    const hasMore = comments.length > limit;
    const page = hasMore ? comments.slice(0, limit) : comments;

    const likedIds =
      page.length > 0
        ? await prisma.commentLike.findMany({
            where: { userId: user.id, commentId: { in: page.map((c) => c.id) } },
            select: { commentId: true },
          })
        : [];
    const likedSet = new Set(likedIds.map((l) => l.commentId));

    return NextResponse.json({
      comments: page.map((c) => commentToDTO(c, likedSet.has(c.id))),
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
    const { id: postId } = await params;

    const post = await assertPostVisible(postId, user.id);
    if (!post) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = createCommentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const comment = await prisma.comment.create({
      data: { text: parsed.data.text, postId, authorId: user.id },
      include: {
        author: { select: AUTHOR_SELECT },
        _count: { select: { likes: true, replies: true } },
      },
    });

    return NextResponse.json(commentToDTO(comment, false), { status: 201 });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw err;
  }
}
