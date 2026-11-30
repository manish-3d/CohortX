import { useLocation } from "react-router-dom";
import LeftSidebar from "./components/LeftSidebar";
import RightSidebar from "./components/RightSidebar";
import MobileNav from "./components/MobileNav";

export default function AppLayout({ children, hideRightSidebar = false }) {
  const location = useLocation();
  const isExpanded =
    location.pathname.startsWith("/chat") ||
    location.pathname.startsWith("/story/create") ||
    hideRightSidebar;

  return (
    <div className={`x-layout ${isExpanded ? "x-layout-chat" : ""}`}>
      <div className={`x-layout-inner ${isExpanded ? "is-chat-layout" : ""}`}>
        {/* LEFT SIDEBAR */}
        <nav className="x-sidebar">
          <LeftSidebar />
        </nav>

        {/* CENTER / MAIN */}
        <main className={`x-main ${isExpanded ? "is-chat-main" : ""}`}>
          {children}
        </main>

        {/* RIGHT SIDEBAR (Hidden on Chat & Story Create Studio) */}
        {!isExpanded && (
          <aside className="x-right-sidebar">
            <RightSidebar />
          </aside>
        )}
      </div>

      {/* MOBILE BOTTOM NAV */}
      <MobileNav />
    </div>
  );
}
