"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api-client";

export type LikeTargetType = "posts" | "comments" | "replies";

export default function LikeButton({
  targetType,
  targetId,
  initialLiked,
  initialCount,
  variant = "post",
  onCountChange,
}: {
  targetType: LikeTargetType;
  targetId: string;
  initialLiked: boolean;
  initialCount: number;
  variant?: "post" | "compact";
  onCountChange?: (count: number) => void;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);

  async function toggle() {
    if (pending) return;
    setPending(true);

    const prevLiked = liked;
    const prevCount = count;
    const nextLiked = !liked;
    const nextCount = prevCount + (nextLiked ? 1 : -1);
    setLiked(nextLiked);
    setCount(nextCount);
    onCountChange?.(nextCount);

    try {
      const result = await apiPost<{ liked: boolean; likeCount: number }>(
        `/api/${targetType}/${targetId}/like`,
      );
      setLiked(result.liked);
      setCount(result.likeCount);
      onCountChange?.(result.likeCount);
    } catch {
      setLiked(prevLiked);
      setCount(prevCount);
      onCountChange?.(prevCount);
    } finally {
      setPending(false);
    }
  }

  if (variant === "compact") {
    return (
      <span>
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
            font: "inherit",
            fontWeight: liked ? 700 : 400,
            color: liked ? "#377dff" : "inherit",
          }}
        >
          Like.
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      className={`_feed_inner_timeline_reaction_emoji _feed_reaction${liked ? " _feed_reaction_active" : ""}`}
      onClick={toggle}
      disabled={pending}
    >
      <span className="_feed_inner_timeline_reaction_link">
        <span>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill={liked ? "#377dff" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
          </svg>{" "}
          Like{count > 0 ? ` (${count})` : ""}
        </span>
      </span>
    </button>
  );
}
