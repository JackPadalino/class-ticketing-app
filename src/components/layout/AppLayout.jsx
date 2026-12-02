/**
 * Page chrome shared by every signed-in screen: scanlines overlay, falling pixel
 * snow, top bar (brand, a row of pixel characters, notification bell, user menu) with a zigzag band
 * and string lights along its bottom edge, the routed page content (<Outlet />), and the footer.
 *   - AppLayout: also subscribes to the user's notifications (useNotifications).
 *   - openNotification(n): what happens when a notification is clicked. Navigates
 *     to the ticket's board with { openTicketId, studentId } in router state so
 *     the board can open the ticket modal (and, for the lead, filter to that
 *     student). Students go to the right phase board; the lead to the project.
 *
 * Appears in the following files:
 *   - AppLayout: App.jsx
 */

import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import { useNotifications } from "../../features/notifications/useNotifications";
import { NotificationBell } from "../../features/notifications/NotificationBell";
import { UserMenu } from "./UserMenu";
import { SnowFloaters } from "../effects/SnowFloaters";

export function AppLayout() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const isLead = profile.role === "lead";
  const notifications = useNotifications({ role: profile.role, uid: user.uid, alertPrefs: profile.alertPrefs });

  const base = isLead ? "/lead" : "/student";

  const openNotification = (n) => {
    if (!n.projectId) return;
    // The lead's board isn't split by phase, but a student's is - route
    // straight to the right phase board so the ticket can actually be found.
    const path = isLead || !n.phase ? `${base}/${n.projectId}` : `${base}/${n.projectId}/${n.phase}`;
    // For the lead, actorId is the student who triggered the alert - used to
    // filter the board down to that student's tickets.
    navigate(path, { state: { openTicketId: n.ticketId, studentId: isLead ? n.actorId : null } });
  };

  return (
    <div className="app-shell">
      <div className="scanlines" aria-hidden="true" />
      <SnowFloaters />
      <nav className="topbar">
        <button type="button" className="brand" onClick={() => navigate(base)}>
          🎄 AMS SWE WINTERLAND 🎁
        </button>
        <div className="topbar-scene" aria-hidden="true" />
        <div className="topbar-right">
          <NotificationBell notifications={notifications} onSelectNotification={openNotification} />
          <UserMenu displayName={profile.displayName} email={user.email} isLead={isLead} onSignOut={logout} />
        </div>
      </nav>
      <div className="app-content">
        <Outlet />
      </div>
      <footer className="site-footer">
        <span className="footer-flakes">❄ ❄ ❄</span>
        <span>AMS SWE 2026-2027</span>
        <span className="footer-flakes">❄ ❄ ❄</span>
      </footer>
    </div>
  );
}
