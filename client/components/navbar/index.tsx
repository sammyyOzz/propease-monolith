"use client";

import Link from "next/link";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import AuthButtons from "./auth-buttons";
import ThemeToggle from "@/components/theme-toggle";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Vision", href: "#vision" },
  { label: "Values", href: "#values" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
  { label: "Browse Listings", href: "/listings" },
];

/**
 * Where the dark hero photo starts, in px from the left of the screen.
 * The photo is a cut-out drawn with object-cover, so its edge moves with the screen size;
 * `data-nav-edge` on the image says where the building starts as a fraction of the picture's width.
 */
function heroPhotoEdge(): number {
  const img = document.querySelector<HTMLImageElement>("img[data-nav-edge]");
  if (!img?.naturalWidth) return 0;
  const box = img.getBoundingClientRect();
  const drawnWidth = img.naturalWidth * Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
  return Math.max(0, box.left + (box.width - drawnWidth) / 2 + Number(img.dataset.navEdge) * drawnWidth);
}

/** The site header for every public page. Section links scroll on the landing page and navigate there from elsewhere. */
export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Off the landing page, "#about" means "/#about"
  const resolve = (href: string) => (href.startsWith("#") && !isHome ? `/${href}` : href);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("#home");
  const [scrolled, setScrolled] = useState(false);
  const [photoEdge, setPhotoEdge] = useState(0);
  const isManualScrolling = useRef(false);
  const manualScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);

      // Don't update active link while a click-triggered smooth scroll is in progress
      if (!isHome || isManualScrolling.current) return;

      // Find which landing section is currently most visible (section links only)
      const offsets = NAV_LINKS.filter(({ href }) => href.startsWith("#")).map(({ href }) => {
        const el = document.querySelector(href);
        if (!el) return { href, top: Infinity };
        return { href, top: Math.abs(el.getBoundingClientRect().top - 80) };
      });

      const closest = offsets.reduce((a, b) => (a.top < b.top ? a : b));
      setActiveLink(closest.href);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  // On the landing hero the bar is see-through over yellow (left) and a dark photo (right)
  useEffect(() => {
    if (!isHome) return;
    const measure = () => setPhotoEdge(heroPhotoEdge());
    const img = document.querySelector("img[data-nav-edge]");
    measure();
    img?.addEventListener("load", measure);
    window.addEventListener("resize", measure);
    return () => {
      img?.removeEventListener("load", measure);
      window.removeEventListener("resize", measure);
    };
  }, [isHome]);

  const handleNavClick = (href: string) => {
    setActiveLink(href);
    setMenuOpen(false);

    // Lock scroll-based updates while smooth scrolling completes (~800ms)
    isManualScrolling.current = true;
    if (manualScrollTimer.current) clearTimeout(manualScrollTimer.current);
    manualScrollTimer.current = setTimeout(() => {
      isManualScrolling.current = false;
    }, 800);

    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // Floating pill once the page moves (or the mobile menu opens); see-through bar at the very top
  const floating = scrolled || menuOpen;
  // Text is dark over the yellow part of the hero and white over the photo
  const onHero = isHome && !floating && photoEdge > 0;
  const ink = onHero ? "nav-ink nav-ink-text" : "";

  const linkClass = (active: boolean) =>
    `relative block px-3 py-2 text-sm font-medium transition-colors duration-200 ${
      onHero ? `${ink} hover:opacity-70` : active ? "text-yellow-400" : "text-white/75 hover:text-white"
    }`;

  const drawerLinkClass = (active: boolean) =>
    `flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium transition-colors ${
      active ? "bg-yellow-400 text-black" : "text-white/85 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <header
      // Over the landing hero the bar keeps dark-theme colours in both themes (the hero looks the same in both)
      className={`fixed inset-x-0 top-0 z-50 ${isHome && !floating ? "theme-dark" : ""}`}
      style={{ "--nav-split": onHero ? `${photoEdge}px` : "0px" } as CSSProperties}
    >
      <div
        className={`mx-auto transition-all duration-500 ease-out ${
          floating ? "mt-3 w-[calc(100%-1.5rem)] max-w-6xl" : "mt-0 w-full max-w-full"
        }`}
      >
        <nav
          className={`flex items-center justify-between border transition-all duration-500 ease-out ${
            floating
              ? "h-14 rounded-full border-white/15 bg-neutral-950/80 pl-5 pr-2 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl"
              : "h-16 rounded-none border-transparent bg-transparent px-4 sm:px-6 lg:px-10 2xl:px-16"
          }`}
        >
          {/* Logo (drawn as a mask so it can take the same colours as the text) */}
          <a
            href={resolve("#home")}
            onClick={(e) => {
              if (!isHome) return;
              e.preventDefault();
              handleNavClick("#home");
            }}
            className="shrink-0 select-none"
            aria-label="PropEase home"
          >
            <span
              aria-hidden="true"
              className={`block h-7 w-[93px] ${onHero ? "nav-ink" : "bg-white"}`}
              style={{ mask: "url(/logo-transparent.png) center / contain no-repeat" }}
            />
          </a>

          {/* Desktop Links */}
          <ul className="hidden lg:flex items-center">
            {NAV_LINKS.map(({ label, href }) => {
              const isActive = isHome ? activeLink === href : pathname.startsWith(href);
              const isExternal = resolve(href).startsWith("/");
              const indicator = isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full ${onHero ? "nav-ink" : "bg-yellow-400"}`}
                />
              );
              return (
                <li key={href}>
                  {isExternal ? (
                    <Link href={resolve(href)} className={linkClass(isActive)} aria-current={isActive ? "page" : undefined}>
                      {label}
                      {indicator}
                    </Link>
                  ) : (
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(href);
                      }}
                      className={linkClass(isActive)}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {label}
                      {indicator}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1">
            <ThemeToggle />

            {/* Desktop Auth Buttons */}
            <AuthButtons />

            {/* Mobile Hamburger */}
            <button
              className="lg:hidden flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full transition-colors hover:bg-white/10"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <span className={`block h-0.5 w-5 rounded-full bg-white transition-all duration-300 origin-center ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
              <span className={`block h-0.5 rounded-full bg-yellow-400 transition-all duration-300 ${menuOpen ? "w-0 opacity-0" : "w-3.5"}`} />
              <span className={`block h-0.5 w-5 rounded-full bg-white transition-all duration-300 origin-center ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
            </button>
          </div>
        </nav>

        {/* Mobile Menu Drawer */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${menuOpen ? "mt-2 max-h-[34rem] opacity-100" : "max-h-0 opacity-0"}`}
          aria-hidden={!menuOpen}
        >
          <ul className="flex flex-col gap-1 rounded-3xl border border-white/15 bg-neutral-950/95 p-2 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl">
            {NAV_LINKS.map(({ label, href }) => {
              const isActive = isHome ? activeLink === href : pathname.startsWith(href);
              const isExternal = resolve(href).startsWith("/");
              return (
                <li key={href}>
                  {isExternal ? (
                    <Link href={resolve(href)} onClick={() => setMenuOpen(false)} className={drawerLinkClass(isActive)}>
                      {label}
                    </Link>
                  ) : (
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(href);
                      }}
                      className={drawerLinkClass(isActive)}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {label}
                    </a>
                  )}
                </li>
              );
            })}
            <li className="mt-1 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              <Link
                href="/auth/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-full border border-white/20 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Login
              </Link>
              <Link
                href="/auth/signup"
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-yellow-400 py-2.5 text-center text-sm font-semibold text-black transition-colors hover:bg-yellow-300"
              >
                Sign Up
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}
