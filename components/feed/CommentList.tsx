"use client";

import { useState } from "react";
import useSWRInfinite from "swr/infinite";
import type { CommentDTO } from "@/lib/dto";
import { fetcher, apiPost } from "@/lib/api-client";
import CommentItem from "./CommentItem";

const PAGE_SIZE = 5;

type CommentsPage = { comments: CommentDTO[]; nextCursor: string | null };

export default function CommentList({
  postId,
  currentUserAvatarUrl,
  onCommentCountChange,
}: {
  postId: string;
  currentUserAvatarUrl: string | null;
  onCommentCountChange?: (delta: number) => void;
}) {
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data, size, setSize, mutate, isLoading } = useSWRInfinite<CommentsPage>(
    (pageIndex, previousPageData: CommentsPage | null) => {
      if (previousPageData && !previousPageData.nextCursor) return null;
      const cursor = previousPageData?.nextCursor;
      return `/api/posts/${postId}/comments?limit=${PAGE_SIZE}${cursor ? `&cursor=${cursor}` : ""}`;
    },
    fetcher,
  );

  const comments = data ? data.flatMap((page) => page.comments) : [];
  const hasMore = Boolean(data && data[data.length - 1]?.nextCursor);

  async function submitComment() {
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const comment = await apiPost<CommentDTO>(`/api/posts/${postId}/comments`, {
        text: commentText.trim(),
      });
      setCommentText("");
      mutate(
        (pages) => {
          if (!pages || pages.length === 0) return [{ comments: [comment], nextCursor: null }];
          const [first, ...rest] = pages;
          return [{ ...first, comments: [comment, ...first.comments] }, ...rest];
        },
        { revalidate: false },
      );
      onCommentCountChange?.(1);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="_feed_inner_timeline_cooment_area">
      <div className="_feed_inner_comment_box">
        <div className="_feed_inner_comment_box_content">
          <div className="_feed_inner_comment_box_content_image">
            <img
              src={currentUserAvatarUrl ?? "/assets/images/comment_img.png"}
              alt=""
              className="_comment_img"
            />
          </div>
          <div className="_feed_inner_comment_box_content_txt">
            <textarea
              className="form-control _comment_textarea"
              placeholder="Write a comment"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submitComment();
                }
              }}
              disabled={submitting}
            />
          </div>
        </div>
      </div>

      <div className="_timline_comment_main">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}

        {hasMore && (
          <div className="_previous_comment">
            <button
              type="button"
              className="_previous_comment_txt"
              onClick={() => setSize(size + 1)}
              disabled={isLoading}
            >
              View more comments
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
