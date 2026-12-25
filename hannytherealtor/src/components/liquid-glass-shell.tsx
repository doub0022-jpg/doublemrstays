"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Heart, CalendarDays, MessageCircle, UserRound, Moon, Sun, MessageCircleMore } from "lucide-react";

const tabs = [
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/wishlist", label: "Saved", icon: Heart },
  { href: "/bookings", label: "Trips", icon: CalendarDays },
  { href: "/messages", label: "Inbox", icon: MessageCircle },
  { href: "/login", label: "Profile", icon: UserRound }
];

export default function LiquidGlassShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const root = document.documentElement;
    let stored: string | null = null;
    try { stored = window.localStorage.getItem("hanny-theme"); } catch { /* Storage may be disabled. */ }
    const initial = stored === "dark" ? "dark" : "light";
    setTheme(initial);
    root.dataset.theme = initial;

    const updateScroll = () => {
      document.querySelectorAll<HTMLElement>(".header").forEach((header) => {
        header.classList.toggle("is-scrolled", window.scrollY > 24);
      });
    };

    const updateReflection = (event: PointerEvent) => {
      const target = event.target instanceof Element
        ? event.target.closest<HTMLElement>('.glass-surface, .header, .search-shell, .panel, .listing-card, .cta, .pill, .field, .admin-input, .mobile-nav, .footer, [class*="rounded-xl"][class*="border"], [class*="rounded-2xl"][class*="border"], [class*="rounded-3xl"][class*="border"]')
        : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--glass-x", `${event.clientX - rect.left}px`);
      target.style.setProperty("--glass-y", `${event.clientY - rect.top}px`);
    };

    document.querySelectorAll<HTMLElement>('.header, .search-shell, .panel, .listing-card, .cta, .pill, .field, .admin-input, .mobile-nav, .footer, [class*="rounded-xl"][class*="border"], [class*="rounded-2xl"][class*="border"], [class*="rounded-3xl"][class*="border"]').forEach((node) => {
      node.classList.add("glass-surface");
    });

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", updateReflection, { passive: true });
    updateScroll();

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pointermove", updateReflection);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { window.localStorage.setItem("hanny-theme", next); } catch { /* Theme still works for this session. */ }
  };

  return (
    <>
      <div className="liquid-ambient" aria-hidden="true" />
      {children}
      <a
        className="whatsapp-float glass-surface"
        href="https://wa.me/2347030715611"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with HANNYTHEREALTOR on WhatsApp"
      >
        <MessageCircleMore size={21} />
        <span>WhatsApp</span>
      </a>
      <button
        type="button"
        className="theme-toggle glass-surface"
        onClick={toggleTheme}
        aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        title={theme === "light" ? "Dark mode" : "Light mode"}
      >
        {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
      </button>
      <nav className="app-bottom-nav glass-surface" aria-label="Main mobile navigation">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href === "/explore" && pathname === "/");
          return (
            <Link key={href} href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
              <Icon size={19} strokeWidth={active ? 2.3 : 1.8} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
