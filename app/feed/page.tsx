import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getFeedPage } from "@/lib/posts";
import Navbar from "@/components/feed/Navbar";
import LeftSidebar from "@/components/feed/LeftSidebar";
import RightSidebar from "@/components/feed/RightSidebar";
import StoriesRow from "@/components/feed/StoriesRow";
import FeedClient from "@/components/feed/FeedClient";

export default async function FeedPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      avatarUrl: true,
    },
  });
  if (!user) redirect("/login");

  const initialData = await getFeedPage(user.id, { limit: 10 });

  return (
    <div className="_layout _layout_main_wrapper">
      <div className="_main_layout">
        <Navbar user={user} />
        <div className="container _custom_container">
          <div className="_layout_inner_wrap">
            <div className="row">
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <LeftSidebar />
              </div>
              <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
                <div className="_layout_middle_wrap">
                  <div className="_layout_middle_inner">
                    <StoriesRow />
                    <FeedClient currentUser={user} initialData={initialData} />
                  </div>
                </div>
              </div>
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <RightSidebar />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
