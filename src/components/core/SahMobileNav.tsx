"use client";
import { AppIcon } from "@/components/ui/AppIcon";
import { navigationItems } from "./SahSidebar";
import polish from "./SahAppPolish.module.css";

export default function SahMobileNav({
  view,
  navigate,
}: {
  view: string;
  navigate: (view: string) => void;
}) {
  return (
    <nav className={`mobile-nav ${polish.mobileNavFive}`} aria-label="Mobil navigasyon">
      {navigationItems.map((item) => (
        <button
          key={item.id}
          data-tour-id={`nav-${item.id}`}
          className={`${view === item.id ? "active" : ""} ${polish.mobileNavBtn}`}
          onClick={() => navigate(item.id)}
          aria-current={view === item.id ? "page" : undefined}
        >
          <AppIcon name={item.icon} />
          <span className={polish.mobileNavLabel}>
            {item.mobileLabel ?? item.label}
          </span>
        </button>
      ))}
    </nav>
  );
}
