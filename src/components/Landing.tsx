import { lazy, Suspense, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { MdArrowDownward, MdOutlineFileDownload } from "react-icons/md";
import { useLoading } from "../context/LoadingProvider";
import "./styles/Landing.css";

const Greeting = lazy(() => import("./Greeting"));

const HOLD = 3; // seconds each word stays on screen

// Shown as the pill above the greeting; set to "" to hide it
const AVAILABILITY = "Open to internships";

// Rolls two stacked words through a masked slot: out the top, in from below.
// yPercent keeps the travel equal to the word's own height at every font size.
function rollWords(first: string, second: string) {
  gsap.set(first, { yPercent: 0, autoAlpha: 1 });
  gsap.set(second, { yPercent: 100, autoAlpha: 0 });

  gsap
    .timeline({ repeat: -1, defaults: { duration: 0.7, ease: "power3.inOut" } })
    .to(first, { yPercent: -100, autoAlpha: 0 }, HOLD)
    .to(second, { yPercent: 0, autoAlpha: 1 }, "<")
    .to(second, { yPercent: -100, autoAlpha: 0 }, `+=${HOLD}`)
    // immediateRender: false — otherwise the from-state hides the first word at build time
    .fromTo(
      first,
      { yPercent: 100, autoAlpha: 0 },
      { yPercent: 0, autoAlpha: 1, immediateRender: false },
      "<"
    )
    .set(second, { yPercent: 100 });
}

gsap.registerPlugin(ScrollTrigger);

// Keep the palms together and bow from the waist, then incline the head.
function animateCharacter() {
  const mm = gsap.matchMedia();

  mm.add(
    {
      full: "(prefers-reduced-motion: no-preference)",
      reduced: "(prefers-reduced-motion: reduce)",
    },
    (ctx) => {
      const { full } = ctx.conditions as Record<string, boolean>;

      gsap.fromTo(
        ".landing-character-motion",
        { autoAlpha: 0, y: full ? 40 : 0, scale: full ? 0.96 : 1, filter: full ? "blur(10px)" : "none" },
        { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: full ? 1.6 : 0.6, ease: "expo.out", delay: 0.2 }
      );
      gsap.fromTo(".landing-character-halo", { autoAlpha: 0 }, { autoAlpha: 1, duration: 2, delay: 0.4 });

      if (!full) return;

      // Sink and fade as the hero leaves the screen
      gsap.to(".landing-character-scroll", {
        y: 120,
        scale: 0.94,
        autoAlpha: 0.2,
        ease: "none",
        scrollTrigger: { trigger: ".landing-section", start: "top top", end: "bottom top", scrub: true },
      });

    }
  );
}

const scrollToWork = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  const smoother = ScrollSmoother.get();
  if (smoother) smoother.scrollTo("#work", true, "top top");
  else document.querySelector("#work")?.scrollIntoView({ behavior: "smooth" });
};

const Landing = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isLoading } = useLoading();

  // Runs on every mount (e.g. returning from /Projects) and is reverted on
  // unmount, so the loop never targets stale nodes or stacks up
  useGSAP(
    () => {
      if (isLoading) return;
      animateCharacter();
      // Endless word swap is decorative motion: hold the first word instead
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      rollWords(".landing-h2-info", ".landing-h2-info-1");
      rollWords(".landing-h2-1", ".landing-h2-2");
    },
    { scope: containerRef, dependencies: [isLoading] }
  );

  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-container" ref={containerRef}>
          <div className="landing-intro">
            {AVAILABILITY && (
              <p className="landing-status">
                <span className="landing-status-dot" aria-hidden="true" />
                {AVAILABILITY}
              </p>
            )}
            <p className="landing-hello">
              <span lang="si" className="landing-si">
                ආයුබෝවන්
              </span>{" "}
              · Ayubowan, I'm
            </p>
            <h1>
              Damidu
              <br />
              <span>Abeysinghe</span>
            </h1>
            <p className="landing-greeting-note">
              Ayubowan is the Sri Lankan greeting — “may you live long”
            </p>
            <div className="landing-cta">
              <a href="#work" className="landing-cta-primary" onClick={scrollToWork} data-cursor="disable">
                View my work <MdArrowDownward />
              </a>
              <a
                href="/Damidu_Abeysinghe.pdf"
                download="Damidu_Abeysinghe_Resume.pdf"
                className="landing-cta-secondary"
                data-cursor="disable"
              >
                Download CV <MdOutlineFileDownload />
              </a>
            </div>
          </div>
          <p className="sr-only">A creative designer and developer</p>
          <div className="landing-info" aria-hidden="true">
            <h3>A Creative</h3>
            <h2 className="landing-info-h2">
              <div className="landing-h2-1">Designer</div>
              <div className="landing-h2-2">Developer</div>
            </h2>
            <h2 className="landing-info-words">
              <div className="landing-h2-info">Developer</div>
              <div className="landing-h2-info-1">Designer</div>
            </h2>
          </div>
          <div className="landing-character">
            <div className="landing-character-halo" />
            <div className="landing-character-scroll">
              <div className="landing-character-motion">
                <div className="landing-character-shadow" />
                <Suspense fallback={<img src="/images/ayubowan.webp" alt="" width={893} height={1761} />}>
                  <Greeting ready={!isLoading} />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Landing;
