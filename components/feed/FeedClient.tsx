"use client";

import { useState } from "react";
import useSWRInfinite from "swr/infinite";
import type { AuthorDTO, PostDTO } from "@/lib/dto";
import { fetcher } from "@/lib/api-client";
import PostComposer from "./PostComposer";
import PostCard from "./PostCard";

const PAGE_SIZE = 10;

type PostsPage = { posts: PostDTO[]; nextCursor: string | null };

export default function FeedClient({
  currentUser,
  initialData,
}: {
  currentUser: AuthorDTO;
  initialData: PostsPage;
}) {
  const [newPosts, setNewPosts] = useState<PostDTO[]>([]);

  const { data, size, setSize, mutate, isLoading } = useSWRInfinite<PostsPage>(
    (pageIndex, previousPageData: PostsPage | null) => {
      if (previousPageData && !previousPageData.nextCursor) return null;
      const cursor = previousPageData?.nextCursor;
      return `/api/posts?limit=${PAGE_SIZE}${cursor ? `&cursor=${cursor}` : ""}`;
    },
    fetcher,
    { fallbackData: [initialData] },
  );

  const pages = data ?? [initialData];
  const posts = pages.flatMap((page) => page.posts);
  const hasMore = Boolean(pages[pages.length - 1]?.nextCursor);

  function handleCreated(post: PostDTO) {
    setNewPosts((prev) => [post, ...prev]);
  }

  function handleDeleted(id: string) {
    setNewPosts((prev) => prev.filter((p) => p.id !== id));
    mutate(
      (pages) => pages?.map((page) => ({ ...page, posts: page.posts.filter((p) => p.id !== id) })),
      { revalidate: false },
    );
  }

  function handleUpdated(updated: PostDTO) {
    setNewPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    mutate(
      (pages) =>
        pages?.map((page) => ({
          ...page,
          posts: page.posts.map((p) => (p.id === updated.id ? updated : p)),
        })),
      { revalidate: false },
    );
  }

  const allPosts = [...newPosts, ...posts];

  return (
    <div>
      <PostComposer user={currentUser} onCreated={handleCreated} />

      {allPosts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUser={currentUser}
          onDeleted={handleDeleted}
          onUpdated={handleUpdated}
        />
      ))}

      {hasMore && (
        <div style={{ textAlign: "center", margin: "16px 0" }}>
          <button
            type="button"
            className="_feed_inner_text_area_btn_link"
            onClick={() => setSize(size + 1)}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Load more posts"}
          </button>
        </div>
      )}
    </div>
  );
}
