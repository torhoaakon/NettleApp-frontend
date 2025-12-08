import React, { useState, useRef, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";

const TopBar = ({ widget }) => {
  const { user, isAuthenticated, logout } = useAuth0();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef();

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="flex items-center justify-between bg-surface2 px-4 py-2 shadow-sm ring-1 ring-border/70">
      <button
        className="inline-flex items-center justify-center rounded-md p-2 text-muted hover:bg-border/60 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface"
        aria-label="Open menu"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <rect y="4" width="24" height="2" rx="1" fill="currentColor" />
          <rect y="11" width="24" height="2" rx="1" fill="currentColor" />
          <rect y="18" width="24" height="2" rx="1" fill="currentColor" />
        </svg>
      </button>

      <div className="flex flex-1 items-center justify-center px-4">
        {widget}
      </div>

      <div className="relative" ref={menuRef}>
        {isAuthenticated && user && (
          <>
            <img
              src={user.picture}
              alt={user.name}
              className="h-10 w-10 cursor-pointer rounded-full border-2 border-surface object-cover shadow-sm transition hover:brightness-95"
              onClick={() => setMenuOpen((open) => !open)}
            />
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-border/80 bg-surface shadow-lg ring-1 ring-border/80">
                <div className="px-4 py-3">
                  <div className="text-sm font-semibold text-muted">
                    {user.name || 'Your Profile'}
                  </div>
                  <div className="text-xs text-muted/70 truncate">{user.email}</div>
                </div>
                <div className="border-t border-border/70">
                  <button className="user-menu-item w-full px-4 py-3 text-left text-sm text-muted hover:bg-border/50">
                    Your Profile
                  </button>
                  <button className="user-menu-item w-full px-4 py-3 text-left text-sm text-muted hover:bg-border/50">
                    Settings
                  </button>
                  <button
                    className="user-menu-item w-full px-4 py-3 text-left text-sm font-semibold text-primary hover:bg-border/50"
                    onClick={() =>
                      logout({
                        logoutParams: { returnTo: window.location.origin },
                      })
                    }
                  >
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </header>
  );
};

export default TopBar;
