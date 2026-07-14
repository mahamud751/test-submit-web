import type { Post, Comment, Reply, User } from "@prisma/client";

export type AuthorDTO = {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
};

export function authorToDTO(user: Pick<User, "id" | "firstName" | "lastName" | "avatarUrl">): AuthorDTO {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    avatarUrl: user.avatarUrl,
  };
}

export type PostDTO = {
  id: string;
  text: string;
  imageUrl: string | null;
  visibility: "PUBLIC" | "PRIVATE";
  createdAt: string;
  author: AuthorDTO;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
};

export function postToDTO(
  post: Post & {
    author: Pick<User, "id" | "firstName" | "lastName" | "avatarUrl">;
    _count: { likes: number; comments: number };
  },
  likedByMe: boolean,
): PostDTO {
  return {
    id: post.id,
    text: post.text,
    imageUrl: post.imageUrl,
    visibility: post.visibility,
    createdAt: post.createdAt.toISOString(),
    author: authorToDTO(post.author),
    likeCount: post._count.likes,
    likedByMe,
    commentCount: post._count.comments,
  };
}

export type CommentDTO = {
  id: string;
  text: string;
  createdAt: string;
  author: AuthorDTO;
  likeCount: number;
  likedByMe: boolean;
  replyCount: number;
};

export function commentToDTO(
  comment: Comment & {
    author: Pick<User, "id" | "firstName" | "lastName" | "avatarUrl">;
    _count: { likes: number; replies: number };
  },
  likedByMe: boolean,
): CommentDTO {
  return {
    id: comment.id,
    text: comment.text,
    createdAt: comment.createdAt.toISOString(),
    author: authorToDTO(comment.author),
    likeCount: comment._count.likes,
    likedByMe,
    replyCount: comment._count.replies,
  };
}

export type ReplyDTO = {
  id: string;
  text: string;
  createdAt: string;
  author: AuthorDTO;
  likeCount: number;
  likedByMe: boolean;
};

export function replyToDTO(
  reply: Reply & {
    author: Pick<User, "id" | "firstName" | "lastName" | "avatarUrl">;
    _count: { likes: number };
  },
  likedByMe: boolean,
): ReplyDTO {
  return {
    id: reply.id,
    text: reply.text,
    createdAt: reply.createdAt.toISOString(),
    author: authorToDTO(reply.author),
    likeCount: reply._count.likes,
    likedByMe,
  };
}
