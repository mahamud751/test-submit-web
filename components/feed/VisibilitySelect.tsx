"use client";

export type Visibility = "PUBLIC" | "PRIVATE";

export default function VisibilitySelect({
  value,
  onChange,
}: {
  value: Visibility;
  onChange: (value: Visibility) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as Visibility)}
      aria-label="Post visibility"
      style={{
        border: "none",
        background: "transparent",
        color: "#377dff",
        fontSize: "inherit",
        fontFamily: "inherit",
        cursor: "pointer",
      }}
    >
      <option value="PUBLIC">Public</option>
      <option value="PRIVATE">Private</option>
    </select>
  );
}
