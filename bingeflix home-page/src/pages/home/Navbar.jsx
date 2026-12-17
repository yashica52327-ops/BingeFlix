import React, { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Search, Bookmark, Home, Compass, User as UserIcon,
  LogIn, Settings, LogOut
} from "lucide-react";
import { getUserKey } from "../../utils/helpers";
import { signOut } from "../../store/bingeflixSlice";

/* ============================== NAVBAR & PROFILE DROPDOWN ============================== */

export function Navbar({ view, onNavigate, searchQuery, onSearchChange, onOpenAuth }) {
  const dispatch = useDispatch();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);
  const watchlistCount = useSelector((state) =>
    state.bingeflix.userActivity[userKey]?.watchlist?.length || 0
  );

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button className="brand" onClick={() => onNavigate("home")} aria-label="BingeFlix home">
          <span className="brand-mark">Binge<em>Flix</em></span>
          <span className="brand-tag">movies &amp; series</span>
        </button>

        <nav className="nav-links" aria-label="Primary">
          {[["home", "Home"], ["discover", "Discover"], ["watchlist", "Watchlist"]].map(([key, label]) => (
            <button key={key} className={`nav-link ${view === key ? "active" : ""}`} onClick={() => onNavigate(key)}>
              {label}
            </button>
          ))}
        </nav>

        <div className="navbar-actions">
          <div className={`search-box ${searchOpen ? "open" : ""}`}>
            <button className="icon-btn" onClick={() => setSearchOpen((s) => !s)} aria-label="Search">
              <Search size={18} />
            </button>
            <input
              type="text"
              placeholder="Search movies, shows, anime…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              aria-label="Search titles"
            />
          </div>

          <button className="icon-btn" onClick={() => onNavigate("watchlist")} aria-label={`Watchlist, ${watchlistCount} titles`}>
            <Bookmark size={18} />
            {watchlistCount > 0 && <span className="badge">{watchlistCount}</span>}
          </button>

          {user ? (
            <div className="profile-menu-wrap" ref={menuRef}>
              <button
                className="user-chip"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="user-avatar">{user.firstName.charAt(0).toUpperCase()}</span>
                <span className="user-name">{user.firstName}</span>
              </button>

              {menuOpen && (
                <div className="profile-dropdown" role="menu">
                  <div className="dropdown-header">
                    <strong>{user.firstName} {user.lastName || ""}</strong>
                    <span>@{user.username}</span>
                  </div>
                  <button
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate("profile");
                    }}
                  >
                    <UserIcon size={15} /> My Profile
                  </button>
                  <button
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate("settings");
                    }}
                  >
                    <Settings size={15} /> Settings
                  </button>
                  <button
                    className="dropdown-item danger"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      dispatch(signOut());
                      onNavigate("home");
                    }}
                  >
                    <LogOut size={15} /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn-signin" onClick={onOpenAuth}><LogIn size={16} /> Sign In</button>
          )}
        </div>
      </div>
    </header>
  );
}

export function MobileTabBar({ view, onNavigate }) {
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);
  const watchlistCount = useSelector((state) =>
    state.bingeflix.userActivity[userKey]?.watchlist?.length || 0
  );

  const items = [
    { key: "home", label: "Home", icon: Home },
    { key: "discover", label: "Discover", icon: Compass },
    { key: "watchlist", label: "Watchlist", icon: Bookmark },
    { key: "profile", label: "Profile", icon: UserIcon },
  ];
  return (
    <nav className="mobile-tabbar" aria-label="Primary">
      {items.map(({ key, label, icon: Icon }) => (
        <button key={key} className={`tab-btn ${view === key ? "active" : ""}`} onClick={() => onNavigate(key)}>
          <span className="tab-icon-wrap">
            <Icon size={20} />
            {key === "watchlist" && watchlistCount > 0 && <span className="tab-badge">{watchlistCount}</span>}
          </span>
          <span className="tab-label">{label}</span>
        </button>
      ))}
    </nav>
  );
}

