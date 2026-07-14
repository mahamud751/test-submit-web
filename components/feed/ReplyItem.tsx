"use client";

import type { ReplyDTO } from "@/lib/dto";
import LikeButton from "./LikeButton";
import LikersModal from "./LikersModal";
import { formatCompactTime } from "@/lib/format-time";

export default function ReplyItem({ reply }: { reply: ReplyDTO }) {
  return (
    <div className="_comment_main">
      <div className="_comment_image">
        <img
          src={reply.author.avatarUrl ?? "/assets/images/txt_img.png"}
          alt=""
          className="_comment_img1"
        />
      </div>
      <div className="_comment_area">
        <div className="_comment_details">
          <div className="_comment_details_top">
            <div className="_comment_name">
              <h4 className="_comment_name_title">
                {reply.author.firstName} {reply.author.lastName}
              </h4>
            </div>
          </div>
          <div className="_comment_status">
            <p className="_comment_status_text">
              <span>{reply.text}</span>
            </p>
          </div>
          <div className="_total_reactions">
            <LikersModal targetType="replies" targetId={reply.id} count={reply.likeCount} />
          </div>
          <div className="_comment_reply">
            <div className="_comment_reply_num">
              <ul className="_comment_reply_list">
                <li>
                  <LikeButton
                    targetType="replies"
                    targetId={reply.id}
                    initialLiked={reply.likedByMe}
                    initialCount={reply.likeCount}
                    variant="compact"
                  />
                </li>
                <li>
                  <span className="_time_link">
                    {formatCompactTime(reply.createdAt)}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
