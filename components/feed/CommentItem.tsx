"use client";

import { useState } from "react";
import useSWR from "swr";
import type { CommentDTO, ReplyDTO } from "@/lib/dto";
import { fetcher, apiPost } from "@/lib/api-client";
import LikeButton from "./LikeButton";
import LikersModal from "./LikersModal";
import ReplyItem from "./ReplyItem";

export default function CommentItem({ comment }: { comment: CommentDTO }) {
  const [repliesOpen, setRepliesOpen] = useState(false);
  const [replyBoxOpen, setReplyBoxOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localReplies, setLocalReplies] = useState<ReplyDTO[]>([]);
  const [replyCount, setReplyCount] = useState(comment.replyCount);

  const { data, mutate } = useSWR<{ replies: ReplyDTO[]; nextCursor: string | null }>(
    repliesOpen ? `/api/comments/${comment.id}/replies?limit=20` : null,
    fetcher,
  );

  async function submitReply() {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      const reply = await apiPost<ReplyDTO>(`/api/comments/${comment.id}/replies`, {
        text: replyText.trim(),
      });
      setReplyText("");
      setReplyBoxOpen(false);
      setReplyCount((c) => c + 1);
      if (repliesOpen) {
        mutate();
      } else {
        setLocalReplies((prev) => [...prev, reply]);
        setRepliesOpen(true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const replies = data?.replies ?? localReplies;

  return (
    <div className="_comment_main">
      <div className="_comment_image">
        <img
          src={comment.author.avatarUrl ?? "/assets/images/txt_img.png"}
          alt=""
          className="_comment_img1"
        />
      </div>
      <div className="_comment_area">
        <div className="_comment_details">
          <div className="_comment_details_top">
            <div className="_comment_name">
              <h4 className="_comment_name_title">
                {comment.author.firstName} {comment.author.lastName}
              </h4>
            </div>
          </div>
          <div className="_comment_status">
            <p className="_comment_status_text">
              <span>{comment.text}</span>
            </p>
          </div>
          <div className="_total_reactions">
            <LikersModal targetType="comments" targetId={comment.id} count={comment.likeCount} />
          </div>
          <div className="_comment_reply">
            <div className="_comment_reply_num">
              <ul className="_comment_reply_list">
                <li>
                  <LikeButton
                    targetType="comments"
                    targetId={comment.id}
                    initialLiked={comment.likedByMe}
                    initialCount={comment.likeCount}
                    variant="compact"
                  />
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setReplyBoxOpen((v) => !v)}
                    style={{ background: "none", border: "none", padding: 0, cursor: "pointer", font: "inherit" }}
                  >
                    Reply.
                  </button>
                </li>
                <li>
                  <span className="_time_link">
                    {new Date(comment.createdAt).toLocaleString()}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {replyBoxOpen && (
          <div className="_feed_inner_comment_box">
            <div className="_feed_inner_comment_box_content">
              <div className="_feed_inner_comment_box_content_txt">
                <textarea
                  className="form-control _comment_textarea"
                  placeholder="Write a reply"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      submitReply();
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {replyCount > 0 && !repliesOpen && (
          <div className="_previous_comment">
            <button
              type="button"
              className="_previous_comment_txt"
              onClick={() => setRepliesOpen(true)}
            >
              View {replyCount} {replyCount === 1 ? "reply" : "replies"}
            </button>
          </div>
        )}

        {repliesOpen && replies.map((reply) => <ReplyItem key={reply.id} reply={reply} />)}
      </div>
    </div>
  );
}
