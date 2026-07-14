"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { AuthorDTO } from "@/lib/dto";
import { apiPost } from "@/lib/api-client";
import { useClickOutside } from "@/lib/use-click-outside";

export default function Navbar({ user }: { user: AuthorDTO & { email: string } }) {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useClickOutside(containerRef, () => setDropdownOpen(false));

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await apiPost("/api/auth/logout");
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light _header_nav _padd_t10">
      <div className="container _custom_container">
        <div className="_logo_wrap">
          <Link className="navbar-brand" href="/feed">
            <img src="/assets/images/logo.svg" alt="Image" className="_nav_logo" />
          </Link>
        </div>
        <div
          ref={containerRef}
          className="_header_nav_profile"
          style={{ marginLeft: "auto", position: "relative" }}
        >
          <div className="_header_nav_profile_image">
            <img
              src={user.avatarUrl ?? "/assets/images/profile.png"}
              alt="Image"
              className="_nav_profile_img"
            />
          </div>
          <div className="_header_nav_dropdown">
            <p className="_header_nav_para">
              {user.firstName} {user.lastName}
            </p>
            <button
              type="button"
              className="_header_nav_dropdown_btn _dropdown_toggle"
              onClick={() => setDropdownOpen((v) => !v)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="6" fill="none" viewBox="0 0 10 6">
                <path
                  fill="#112032"
                  d="M5 5l.354.354L5 5.707l-.354-.353L5 5zm4.354-3.646l-4 4-.708-.708 4-4 .708.708zm-4.708 4l-4-4 .708-.708 4 4-.708.708z"
                />
              </svg>
            </button>
          </div>
          {dropdownOpen && (
            <div className="_nav_profile_dropdown _profile_dropdown show">
              <div className="_nav_profile_dropdown_info">
                <div className="_nav_profile_dropdown_image">
                  <img
                    src={user.avatarUrl ?? "/assets/images/profile.png"}
                    alt="Image"
                    className="_nav_drop_img"
                  />
                </div>
                <div className="_nav_profile_dropdown_info_txt">
                  <h4 className="_nav_dropdown_title">
                    {user.firstName} {user.lastName}
                  </h4>
                  <span className="_nav_drop_profile">{user.email}</span>
                </div>
              </div>
              <hr />
              <ul className="_nav_dropdown_list">
                <li className="_nav_dropdown_list_item">
                  <button
                    type="button"
                    className="_nav_dropdown_link"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    style={{ width: "100%", textAlign: "left", background: "none", border: "none" }}
                  >
                    <div className="_nav_drop_info">
                      <span>Log Out</span>
                    </div>
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
