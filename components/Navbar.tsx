
"use client";

import { useState } from "react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="relative z-50 flex items-center justify-between bg-[#f7f7f5] px-6 py-7 text-[#171717] md:px-16">

      {/* Logo */}
      <a
        href="#"
        onClick={closeMenu}
        className="text-xl font-black tracking-tight text-[#171717]"
      >
        ME<span className="text-neutral-400">.</span>
      </a>

      {/* Desktop Navigation */}
      <div className="hidden items-center gap-8 text-sm text-[#171717] md:flex">
        <a href="#about" className="text-[#171717] transition hover:text-neutral-500">
          About
        </a>
        <a href="#work" className="text-[#171717] transition hover:text-neutral-500">
          Work
        </a>
        <a href="#contact" className="text-[#171717] transition hover:text-neutral-500">
          Contact
        </a>
      </div>

      {/* Contact Button */}
      <a
        href="#contact"
        className="hidden rounded-full border border-neutral-300 px-5 py-2 text-sm text-[#171717] transition-colors hover:bg-black hover:text-white md:block"
      >
        Let's talk ↗
      </a>

      {/* Mobile Menu Button */}
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 text-black md:hidden"
      >
        <span
          className={`h-0.5 w-6 bg-black transition-transform ${
            menuOpen ? "translate-y-2 rotate-45" : ""
          }`}
        />
        <span
          className={`h-0.5 w-6 bg-black transition-opacity ${
            menuOpen ? "opacity-0" : ""
          }`}
        />
        <span
          className={`h-0.5 w-6 bg-black transition-transform ${
            menuOpen ? "-translate-y-2 -rotate-45" : ""
          }`}
        />
      </button>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="absolute left-0 top-full flex w-full flex-col gap-6 border-t border-neutral-200 bg-[#f7f7f5] px-6 py-8 text-[#171717] shadow-lg md:hidden">
          <a href="#about" onClick={closeMenu} className="text-lg text-[#171717]">
            About
          </a>
          <a href="#work" onClick={closeMenu} className="text-lg text-[#171717]">
            Work
          </a>
          <a href="#contact" onClick={closeMenu} className="text-lg text-[#171717]">
            Contact
          </a>
          <a
            href="#contact"
            onClick={closeMenu}
            className="w-fit rounded-full bg-black px-6 py-3 text-sm text-white"
          >
            Let's talk ↗
          </a>
        </div>
      )}
    </nav>
  );
}
