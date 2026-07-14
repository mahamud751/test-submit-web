"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/api-client";
import type { AuthorDTO } from "@/lib/dto";
import type { LikeTargetType } from "./LikeButton";

export default function LikersModal({
  targetType,
  targetId,
  count,
}: {
  targetType: LikeTargetType;
  targetId: string;
  count: number;
}) {
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useSWR<{ likers: AuthorDTO[]; nextCursor: string | null }>(
    open ? `/api/${targetType}/${targetId}/likers?limit=20` : null,
    fetcher,
  );

  if (count === 0) {
    return <span className="_total">0 likes</span>;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "inherit", font: "inherit" }}
      >
        <span className="_total">{count} {count === 1 ? "like" : "likes"}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: 8,
              padding: 20,
              minWidth: 280,
              maxWidth: "90vw",
              maxHeight: "70vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h4 className="_nav_dropdown_title">Liked by</h4>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18 }}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            {isLoading && <p>Loading...</p>}
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {data?.likers.map((liker) => (
                <li
                  key={liker.id}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0" }}
                >
                  <img
                    src={liker.avatarUrl ?? "/assets/images/profile.png"}
                    alt=""
                    width={32}
                    height={32}
                    style={{ borderRadius: "50%", objectFit: "cover" }}
                  />
                  <span>
                    {liker.firstName} {liker.lastName}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
