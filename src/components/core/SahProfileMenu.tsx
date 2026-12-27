"use client";
import { AppIcon } from "@/components/ui/AppIcon";
import AvatarImage from "@/components/ui/AvatarImage";
import type { Profile } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import polish from "./SahAppPolish.module.css";

type Props = {
  view: string;
  avatarUrl: string;
  activeProfile: Profile | null;
  store: { streak: { current: number } };
  level: { name: string };
  navigate: (view: string) => void;
  setProfileOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  onOpenTour: () => void;
  toggleTheme: () => void;
  theme: "light" | "dark";
  activeUser: User | null;
  openPage: (path: string) => void;
  isSigningOut: boolean;
  signOut: () => unknown;
  signOutError: string | null;
};

export default function SahProfileMenu({
  view,
  avatarUrl,
  activeProfile,
  store,
  level,
  navigate,
  setProfileOpen,
  setSettingsOpen,
  onOpenTour,
  toggleTheme,
  theme,
  activeUser,
  openPage,
  isSigningOut,
  signOut,
  signOutError,
}: Props) {
  return (
    <div className={`profile-popover ${polish.profilePopover}`} role="menu">
      <div className="profile-summary">
        <AvatarImage src={avatarUrl} size={48} />
        <span>
          <strong>{activeProfile?.display_name || "Yolcu"}</strong>
          <small>
            {store.streak.current} günlük seri · {level.name}
          </small>
        </span>
      </div>

      <button
        role="menuitem"
        className={view === "dashboard" ? polish.profileItemActive : undefined}
        aria-current={view === "dashboard" ? "page" : undefined}
        onClick={() => navigate("dashboard")}
      >
        <AppIcon name="leaf" /> Fidanım
      </button>

      <button
        role="menuitem"
        className={view === "profile" ? polish.profileItemActive : undefined}
        aria-current={view === "profile" ? "page" : undefined}
        onClick={() => navigate("profile")}
      >
        <AppIcon name="user-circle" /> Profilim ve rozetlerim
      </button>

      <button
        role="menuitem"
        className={view === "reports" ? polish.profileItemActive : undefined}
        aria-current={view === "reports" ? "page" : undefined}
        onClick={() => navigate("reports")}
      >
        <AppIcon name="chart-histogram" /> Gelişim Raporlarım
      </button>

      <hr className={polish.profileDivider} />

      <button
        role="menuitem"
        onClick={() => {
          setProfileOpen(false);
          onOpenTour();
        }}
      >
        <AppIcon name="compass" /> Uygulama Rehberi
      </button>

      <button
        role="menuitem"
        onClick={() => {
          setProfileOpen(false);
          setSettingsOpen(true);
        }}
      >
        <AppIcon name="settings" /> Hesap ve gizlilik
      </button>

      <button role="menuitem" onClick={toggleTheme}>
        <AppIcon name={theme === "light" ? "moon" : "sun"} />{" "}
        {theme === "light" ? "Gece görünümü" : "Aydınlık görünüm"}
      </button>

      <button role="menuitem" onClick={() => openPage("/feedback")}>
        <AppIcon name="message-heart" /> Görüş ve Öneri
      </button>

      {activeUser?.app_metadata?.role === "admin" && (
        <button role="menuitem" onClick={() => openPage("/admin/feedback")}>
          <AppIcon name="shield-check" /> Geri bildirim yönetimi
        </button>
      )}

      <button
        className="signout"
        role="menuitem"
        disabled={isSigningOut}
        onClick={() => void signOut()}
      >
        <AppIcon name="logout" />{" "}
        {isSigningOut ? "Çıkış yapılıyor…" : "Oturumu kapat"}
      </button>
      {signOutError && <p role="alert">{signOutError}</p>}
    </div>
  );
}
