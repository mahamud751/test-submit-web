"use client";

export default function CommentComposer({
  value,
  onChange,
  onSubmit,
  submitting,
  placeholder,
  avatarUrl,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  submitting: boolean;
  placeholder: string;
  avatarUrl?: string | null;
}) {
  return (
    <div className="_feed_inner_comment_box">
      <div className="_feed_inner_comment_box_content">
        {avatarUrl !== undefined && (
          <div className="_feed_inner_comment_box_content_image">
            <img src={avatarUrl ?? "/assets/images/comment_img.png"} alt="" className="_comment_img" />
          </div>
        )}
        <div className="_feed_inner_comment_box_content_txt" style={{ position: "relative" }}>
          <textarea
            className="form-control _comment_textarea"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSubmit();
              }
            }}
            disabled={submitting}
          />
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitting || !value.trim()}
            aria-label="Submit"
            style={{
              position: "absolute",
              right: 8,
              bottom: 8,
              background: "none",
              border: "none",
              padding: 4,
              cursor: value.trim() ? "pointer" : "default",
              color: value.trim() ? "#377dff" : "#999",
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="15" fill="none" viewBox="0 0 14 13">
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M6.37 7.879l2.438 3.955a.335.335 0 00.34.162c.068-.01.23-.05.289-.247l3.049-10.297a.348.348 0 00-.09-.35.341.341 0 00-.34-.088L1.75 4.03a.34.34 0 00-.247.289.343.343 0 00.16.347L5.666 7.17 9.2 3.597a.5.5 0 01.712.703L6.37 7.88zM9.097 13c-.464 0-.89-.236-1.14-.641L5.372 8.165l-4.237-2.65a1.336 1.336 0 01-.622-1.331c.074-.536.441-.96.957-1.112L11.774.054a1.347 1.347 0 011.67 1.682l-3.05 10.296A1.332 1.332 0 019.098 13z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
