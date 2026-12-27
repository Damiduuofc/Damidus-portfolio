import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HoverLinks from "./HoverLinks";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import "./styles/Navbar.css";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#volunteering", label: "Volunteering" },
  { href: "#work", label: "Work" },
  { href: "#publications", label: "Publications" },
  { href: "#hackathons", label: "Hackathons" },
  { href: "/contact", label: "Contact" },
];

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);
// Mobile address-bar show/hide changes the viewport height; don't re-measure for it
ScrollTrigger.config({ ignoreMobileResize: true });
export let smoother: ScrollSmoother;

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const header = headerRef.current!;
    const update = () => {
      if (!desktop.matches) return;
      const progress = Math.min(1, Math.max(0, (window.scrollY / window.innerHeight - .7) / .6));
      header.style.setProperty("--compact", String(progress));
      header.classList.toggle("has-scroll", window.scrollY > 16);
    };
    const resize = () => {
      if (desktop.matches) setMenuOpen(false);
      update();
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Freeze page scroll behind the mobile menu; move focus into it, keep Tab
  // cycling between the menu and its close button, Escape closes it and hands
  // focus back to the toggle
  useEffect(() => {
    const activeSmoother = ScrollSmoother.get();
    if (!menuOpen) return;
    activeSmoother?.paused(true);
    const menu = menuRef.current;
    const toggle = toggleRef.current;
    menu?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        toggle?.focus();
        return;
      }
      if (e.key !== "Tab" || !menu || !toggle) return;
      const items = [toggle, ...menu.querySelectorAll<HTMLElement>("a")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      activeSmoother?.paused(false);
    };
  }, [menuOpen]);

  useGSAP(() => {
    let activeSmoother = ScrollSmoother.get();
    if (!activeSmoother) {
      activeSmoother = ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        // 1:1 wheel distance with a short glide; higher values feel heavy
        smooth: 1,
        speed: 1,
        effects: false,
        autoResize: true,
        ignoreMobileResize: true,
      });
      smoother = activeSmoother;
    } else {
      smoother = activeSmoother;
    }

    // Only pause if the loading screen is actively present
    const loadingEl = document.querySelector(".loading-screen");
    if (loadingEl && activeSmoother) {
      activeSmoother.scrollTop(0);
      activeSmoother.paused(true);
    } else if (activeSmoother && activeSmoother.paused()) {
      activeSmoother.paused(false);
    }

    // ScrollTrigger already re-measures (debounced) on real resizes. A manual
    // refresh on every resize event also fired when a phone's address bar slid
    // in or out mid-scroll, making the page jump and shake.
  }, []);

  const scrollToSection = (targetSelector: string | number) => {
    const activeSmoother = ScrollSmoother.get() || smoother;

    if (typeof targetSelector === "number") {
      if (activeSmoother) {
        if (activeSmoother.paused()) {
          activeSmoother.paused(false);
        }
        activeSmoother.scrollTo(targetSelector, true);
      } else {
        window.scrollTo({ top: targetSelector, behavior: "smooth" });
      }
      return;
    }

    const targetEl = document.querySelector(targetSelector) as HTMLElement | null;
    if (!targetEl) return;

    if (activeSmoother) {
      if (activeSmoother.paused()) {
        activeSmoother.paused(false);
      }
      ScrollTrigger.refresh();
      activeSmoother.scrollTo(targetEl, true, "top top");
    } else {
      targetEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetSelector: string
  ) => {
    e.preventDefault();
    setMenuOpen(false);

    if (targetSelector === "/contact") {
      if (location.pathname === "/contact") scrollToSection(0);
      else navigate("/contact");
      return;
    }

    if (location.pathname !== "/") {
      navigate(`/${targetSelector}`);
      return;
    }

    // Update URL hash without forcing hard scroll
    if (window.history.pushState) {
      window.history.pushState(null, "", targetSelector);
    }

    scrollToSection(targetSelector);
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMenuOpen(false);

    if (location.pathname !== "/") {
      navigate("/");
      return;
    }

    if (window.history.pushState) {
      window.history.pushState(null, "", "/");
    }

    scrollToSection(0);
  };

  useEffect(() => {
    if (!location.hash) ScrollSmoother.get()?.scrollTop(0);
  }, [location.pathname, location.hash]);

  // Scroll to target hash if arriving from another page or direct link
  useEffect(() => {
    if (location.pathname === "/" && location.hash) {
      const timer = setTimeout(() => {
        scrollToSection(location.hash);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.hash]);

  return (
    <>
      <header ref={headerRef} className="header">
        {/* Fixed Logo Section */}
        <a
          href="/#"
          className="navbar-logo-text"
          data-cursor="disable"
          onClick={handleLogoClick}
          aria-label="Damidu Abeysinghe Home"
        >
          <span style={{ color: "#ffffff", fontSize: "1.5rem", fontWeight: "bold" }}>{"<D"}</span>
          <span style={{ color: "var(--accentColor)", fontSize: "1.5rem", fontWeight: "bold" }}>{"A/>"}</span>
        </a>

        <nav aria-label="Main" className="desktop-nav">
          <ul className="nav-links">
            <li><a href="/" onClick={handleLogoClick} aria-label="Home"><HoverLinks text="Home" /></a></li>
            {navLinks.filter(link => link.href !== "/contact").map(link => (
              <li key={link.href}>
                <a data-href={link.href} href={`/${link.href}`} aria-label={link.label}
                  onClick={e => handleNavClick(e, link.href)}>
                  <HoverLinks text={link.label} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="/contact" className="navbar-connect" data-cursor="disable"
          onClick={e => handleNavClick(e, "/contact")}>
          Let’s connect
        </a>

        <button
          ref={toggleRef}
          type="button"
          className={`nav-toggle ${menuOpen ? "is-open" : ""}`}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <span />
          <span />
        </button>
      </header>

      {/* Lives outside .header: its transform would trap a fixed overlay */}
      <nav
        ref={menuRef}
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? "is-open" : ""}`}
        aria-label="Mobile"
      >
        <ol className="mobile-menu-links">
          {navLinks.map((link, index) => (
            <li key={link.href} style={{ transitionDelay: menuOpen ? `${0.08 + index * 0.05}s` : "0s" }}>
              <a href={link.href} onClick={(e) => handleNavClick(e, link.href)}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {link.label}
              </a>
            </li>
          ))}
        </ol>

        <div className="mobile-menu-footer">
          <a href="mailto:hi@damiduuofc.dev">hi@damiduuofc.dev</a>
          <a href="/Damidu_Abeysinghe.pdf" download="Damidu_Abeysinghe_Resume.pdf">
            Download résumé
          </a>
          <div className="mobile-menu-social">
            <a href="https://github.com/Damiduuofc" target="_blank" rel="noreferrer" aria-label="GitHub">
              <FaGithub />
            </a>
            <a
              href="https://www.linkedin.com/in/damidu-abeysinghe/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <FaLinkedinIn />
            </a>
            <a
              href="https://www.instagram.com/damiduuofc"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <FaInstagram />
            </a>
          </div>
        </div>
      </nav>

      <div className="landing-circle1"></div>
      <div className="landing-circle2"></div>
      <div className="nav-fade"></div>
    </>
  );
};

export default Navbar;
