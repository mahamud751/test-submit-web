"use client";

import { useRef, useState } from "react";
import type { AuthorDTO, PostDTO } from "@/lib/dto";
import { apiDelete, apiPatch } from "@/lib/api-client";
import { useClickOutside } from "@/lib/use-click-outside";
import LikeButton from "./LikeButton";
import LikersModal from "./LikersModal";
import CommentList from "./CommentList";

function timeAgo(iso: string) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export default function PostCard({
  post,
  currentUser,
  onDeleted,
  onUpdated,
}: {
  post: PostDTO;
  currentUser: AuthorDTO;
  onDeleted: (id: string) => void;
  onUpdated: (post: PostDTO) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.text);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useClickOutside(menuRef, () => setMenuOpen(false));

  const isOwner = post.author.id === currentUser.id;

  async function handleDelete() {
    if (!confirm("Delete this post?")) return;
    setDeleting(true);
    try {
      await apiDelete(`/api/posts/${post.id}`);
      onDeleted(post.id);
    } finally {
      setDeleting(false);
    }
  }

  async function handleSaveEdit() {
    if (!editText.trim()) return;
    setSaving(true);
    try {
      const updated = await apiPatch<PostDTO>(`/api/posts/${post.id}`, {
        text: editText.trim(),
      });
      onUpdated(updated);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
      <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
        <div className="_feed_inner_timeline_post_top">
          <div className="_feed_inner_timeline_post_box">
            <div className="_feed_inner_timeline_post_box_image">
              <img
                src={post.author.avatarUrl ?? "/assets/images/post_img.png"}
                alt=""
                className="_post_img"
              />
            </div>
            <div className="_feed_inner_timeline_post_box_txt">
              <h4 className="_feed_inner_timeline_post_box_title">
                {post.author.firstName} {post.author.lastName}
              </h4>
              <p className="_feed_inner_timeline_post_box_para">
                {timeAgo(post.createdAt)} ·{" "}
                <span>{post.visibility === "PUBLIC" ? "Public" : "Only me"}</span>
              </p>
            </div>
          </div>
          {isOwner && (
            <div className="_feed_inner_timeline_post_box_dropdown" ref={menuRef}>
              <div className="_feed_timeline_post_dropdown">
                <button
                  type="button"
                  className="_feed_timeline_post_dropdown_link"
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="4" height="17" fill="none" viewBox="0 0 4 17">
                    <circle cx="2" cy="2" r="2" fill="#C4C4C4" />
                    <circle cx="2" cy="8" r="2" fill="#C4C4C4" />
                    <circle cx="2" cy="15" r="2" fill="#C4C4C4" />
                  </svg>
                </button>
              </div>
              {menuOpen && (
                <div className="_feed_timeline_dropdown _timeline_dropdown show">
                  <ul className="_feed_timeline_dropdown_list">
                    <li className="_feed_timeline_dropdown_item">
                      <button
                        type="button"
                        className="_feed_timeline_dropdown_link"
                        onClick={() => {
                          setEditing(true);
                          setMenuOpen(false);
                        }}
                        style={{ background: "none", border: "none", width: "100%", textAlign: "left" }}
                      >
                        Edit Post
                      </button>
                    </li>
                    <li className="_feed_timeline_dropdown_item">
                      <button
                        type="button"
                        className="_feed_timeline_dropdown_link"
                        onClick={handleDelete}
                        disabled={deleting}
                        style={{ background: "none", border: "none", width: "100%", textAlign: "left" }}
                      >
                        Delete Post
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {editing ? (
          <div style={{ marginBottom: 16 }}>
            <textarea
              className="form-control _textarea"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              style={{ width: "100%", marginBottom: 8 }}
            />
            <button
              type="button"
              className="_feed_inner_text_area_btn_link"
              onClick={handleSaveEdit}
              disabled={saving}
              style={{ marginRight: 8 }}
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button type="button" onClick={() => setEditing(false)} disabled={saving}>
              Cancel
            </button>
          </div>
        ) : (
          post.text && <h4 className="_feed_inner_timeline_post_title">{post.text}</h4>
        )}

        {post.imageUrl && (
          <div className="_feed_inner_timeline_image">
            <img src={post.imageUrl} alt="" className="_time_img" />
          </div>
        )}
      </div>

      <div className="_feed_inner_timeline_total_reacts _padd_r24 _padd_l24 _mar_b26">
        <div className="_feed_inner_timeline_total_reacts_image">
          <LikersModal targetType="posts" targetId={post.id} count={likeCount} />
        </div>
        <div className="_feed_inner_timeline_total_reacts_txt">
          <p className="_feed_inner_timeline_total_reacts_para1">
            <button
              type="button"
              onClick={() => setCommentsOpen((v) => !v)}
              style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "inherit", font: "inherit" }}
            >
              <span>{commentCount}</span> Comment
            </button>
          </p>
        </div>
      </div>

      <div className="_feed_inner_timeline_reaction">
        <LikeButton
          targetType="posts"
          targetId={post.id}
          initialLiked={post.likedByMe}
          initialCount={post.likeCount}
          onCountChange={setLikeCount}
        />
        <button
          className="_feed_inner_timeline_reaction_comment _feed_reaction"
          onClick={() => setCommentsOpen((v) => !v)}
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span>Comment</span>
          </span>
        </button>
      </div>

      {commentsOpen && (
        <CommentList
          postId={post.id}
          currentUserAvatarUrl={currentUser.avatarUrl}
          onCommentCountChange={(delta) => setCommentCount((c) => c + delta)}
        />
      )}
    </div>
  );
}
