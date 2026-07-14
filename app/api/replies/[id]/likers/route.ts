import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, UnauthorizedError } from "@/lib/auth";
import { paginationSchema } from "@/lib/validation";
import { authorToDTO } from "@/lib/dto";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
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

    const { searchParams } = new URL(request.url);
    const parsed = paginationSchema.safeParse({
      cursor: searchParams.get("cursor") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid query params" }, { status: 400 });
    }
    const { cursor, limit } = parsed.data;

    const likes = await prisma.replyLike.findMany({
      where: { replyId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      include: {
        user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      },
    });

    const hasMore = likes.length > limit;
    const page = hasMore ? likes.slice(0, limit) : likes;

    return NextResponse.json({
      likers: page.map((l) => authorToDTO(l.user)),
      nextCursor: hasMore ? page[page.length - 1].id : null,
    });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw err;
  }
}
