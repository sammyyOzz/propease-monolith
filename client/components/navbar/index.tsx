"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Vision", href: "#vision" },
  { label: "Values", href: "#values" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
  { label: "Browse Listings", href: "/listings" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("#home");
  const [scrolled, setScrolled] = useState(false);
  const isManualScrolling = useRef(false);
  const manualScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);

      // Don't update active link while a click-triggered smooth scroll is in progress
      if (isManualScrolling.current) return;

      // Find which section is currently most visible in the viewport
      const offsets = NAV_LINKS.map(({ href }) => {
        const el = document.querySelector(href);
        if (!el) return { href, top: Infinity };
        return { href, top: Math.abs(el.getBoundingClientRect().top - 80) };
      });

      const closest = offsets.reduce((a, b) => (a.top < b.top ? a : b));
      setActiveLink(closest.href);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  return (
    <header
      className={`
        fixed top-0 left-0 right-0 z-50
        bg-black
        transition-shadow duration-300
        ${scrolled ? "shadow-[0_4px_32px_0_rgba(250,204,21,0.12)]" : ""}
      `}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("#home");
          }}
          className="flex items-center gap-2 group select-none"
          aria-label="Go to home"
        >
          <Image src="/logo.png" alt="Logo" width={124} height={124} />
        </a>

        {/* Desktop Links */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ label, href }) => {
            const isActive = activeLink === href;
            const isExternal = href.startsWith('/');
            return (
              <li key={href}>
                {isExternal ? (
                  <Link
                    href={href}
                    className={`
                      relative px-4 py-1.5 text-sm font-semibold tracking-wide uppercase
                      transition-colors duration-150 rounded-sm
                      ${isActive ? "text-black bg-yellow-400" : "text-white hover:text-yellow-400"}
                    `}
                    style={{ fontFamily: "'Syne', sans-serif", fontSize: "0.75rem", letterSpacing: "0.08em" }}
                  >
                    {label}
                  </Link>
                ) : (
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(href);
                    }}
                    className={`
                      relative px-4 py-1.5 text-sm font-semibold tracking-wide uppercase
                      transition-colors duration-150 rounded-sm
                      ${isActive ? "text-black bg-yellow-400" : "text-white hover:text-yellow-400"}
                    `}
                    style={{ fontFamily: "'Syne', sans-serif", fontSize: "0.75rem", letterSpacing: "0.08em" }}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/auth/login"
            className="text-sm font-semibold text-white hover:text-yellow-400 transition-colors uppercase tracking-wide"
            style={{ fontFamily: "'Syne', sans-serif", fontSize: "0.75rem", letterSpacing: "0.08em" }}
          >
            Login
          </Link>
          <Link
            href="/auth/signup"
            className="px-4 py-1.5 text-sm font-semibold text-black bg-yellow-400 hover:bg-yellow-300 rounded-sm transition-colors uppercase tracking-wide"
            style={{ fontFamily: "'Syne', sans-serif", fontSize: "0.75rem", letterSpacing: "0.08em" }}
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden flex flex-col justify-center items-center w-10 h-10 gap-1.5 group"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <span className={`block h-0.5 bg-white transition-all duration-300 origin-center ${menuOpen ? "w-6 rotate-45 translate-y-2" : "w-6"}`} />
          <span className={`block h-0.5 bg-yellow-400 transition-all duration-300 ${menuOpen ? "w-0 opacity-0" : "w-4"}`} />
          <span className={`block h-0.5 bg-white transition-all duration-300 origin-center ${menuOpen ? "w-6 -rotate-45 -translate-y-2" : "w-6"}`} />
        </button>
      </nav>

      {/* Mobile Menu Drawer */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${menuOpen ? "max-h-100 opacity-100" : "max-h-0 opacity-0"}`}
        aria-hidden={!menuOpen}
      >
        <ul className="bg-black border-t border-yellow-400/30 px-4 py-3 flex flex-col gap-1">
          {NAV_LINKS.map(({ label, href }) => {
            const isActive = activeLink === href;
            const isExternal = href.startsWith('/');
            return (
              <li key={href}>
                {isExternal ? (
                  <Link
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-sm
                      text-sm font-semibold uppercase tracking-widest
                      transition-colors duration-150
                      ${isActive ? "text-black bg-yellow-400" : "text-white hover:text-yellow-400 hover:bg-white/5"}
                    `}
                    style={{ fontFamily: "'Syne', sans-serif", fontSize: "0.72rem", letterSpacing: "0.1em" }}
                  >
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-black shrink-0" aria-hidden="true" />}
                    {label}
                  </Link>
                ) : (
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(href);
                    }}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-sm
                      text-sm font-semibold uppercase tracking-widest
                      transition-colors duration-150
                      ${isActive ? "text-black bg-yellow-400" : "text-white hover:text-yellow-400 hover:bg-white/5"}
                    `}
                    style={{ fontFamily: "'Syne', sans-serif", fontSize: "0.72rem", letterSpacing: "0.1em" }}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-black shrink-0" aria-hidden="true" />}
                    {label}
                  </a>
                )}
              </li>
            );
          })}
          <li className="border-t border-white/10 mt-2 pt-2">
            <Link
              href="/auth/login"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-semibold uppercase tracking-widest text-white hover:text-yellow-400 hover:bg-white/5 transition-colors duration-150"
              style={{ fontFamily: "'Syne', sans-serif", fontSize: "0.72rem", letterSpacing: "0.1em" }}
            >
              Login
            </Link>
          </li>
          <li>
            <Link
              href="/auth/signup"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-semibold uppercase tracking-widest text-black bg-yellow-400 hover:bg-yellow-300 transition-colors duration-150"
              style={{ fontFamily: "'Syne', sans-serif", fontSize: "0.72rem", letterSpacing: "0.1em" }}
            >
              Sign Up
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}