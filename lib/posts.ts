import { prisma } from "@/lib/prisma";
import { postToDTO, type PostDTO } from "@/lib/dto";

const AUTHOR_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  avatarUrl: true,
} as const;

const DEFAULT_LIMIT = 10;

export async function getFeedPage(
  userId: string,
  opts: { cursor?: string; limit?: number } = {},
): Promise<{ posts: PostDTO[]; nextCursor: string | null }> {
  const limit = opts.limit ?? DEFAULT_LIMIT;

  const posts = await prisma.post.findMany({
    where: {
      OR: [{ visibility: "PUBLIC" }, { authorId: userId }],
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    include: {
      author: { select: AUTHOR_SELECT },
      _count: { select: { likes: true, comments: true } },
    },
  });

  const hasMore = posts.length > limit;
  const page = hasMore ? posts.slice(0, limit) : posts;

  const likedPostIds =
    page.length > 0
      ? await prisma.postLike.findMany({
          where: { userId, postId: { in: page.map((p) => p.id) } },
          select: { postId: true },
        })
      : [];
  const likedSet = new Set(likedPostIds.map((l) => l.postId));

  return {
    posts: page.map((p) => postToDTO(p, likedSet.has(p.id))),
    nextCursor: hasMore ? page[page.length - 1].id : null,
  };
}
