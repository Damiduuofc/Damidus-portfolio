import { Fragment, useEffect, useRef, useState, type MouseEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { useLoading } from "../context/LoadingProvider";
import "./styles/About.css";

gsap.registerPlugin(ScrollTrigger);

const ease = [0.16, 1, 0.3, 1] as const;

// Splits copy into word spans for the scroll-read reveal.
// *text* renders as <strong>, _text_ as a highlighted <mark>.
const Words = ({ text }: { text: string }) => (
  <>
    {text
      .split(/(\*[^*]+\*|_[^_]+_)/)
      .filter(Boolean)
      .map((part, i) => {
        const words = part
          .replace(/^[*_]|[*_]$/g, "")
          .split(/(\s+)/)
          .map((w, j) => (!w || /^\s+$/.test(w) ? w : <span key={j} className="about-rw">{w}</span>));
        if (part.startsWith("*")) return <strong key={i}>{words}</strong>;
        if (part.startsWith("_")) return <mark key={i}>{words}</mark>;
        return <Fragment key={i}>{words}</Fragment>;
      })}
  </>
);

const CHAPTERS = [
{
  title: "Beyond the classroom",
  icon: "book",
  companion: "spark",
  text: "I’m pursuing a *BSc (Hons) in Information Systems* at *KDU,* exploring how technology and research can solve real-world problems.",
},
  {
    title: "Hackathons", icon: "idea", companion: "smile",
    text: "At *hackathons,* I work with teammates to turn ideas into apps. I enjoy *planning projects* and designing interfaces.",
  },
  {
    title: "What I build", icon: "health", companion: "code",
    text: "I build *web, mobile and AI* tools. One of them, *Care101,* helps patients and healthcare teams coordinate care.",
  },
  {
    title: "My ambition", icon: "goal", companion: "laptop",
    text: "My goal is to *lead teams* that understand what a business needs and design software around *the people who use it.*",
  },
];

const PHOTOS = [
  {
    src: "/images/about/damidu-evening.webp",
    alt: "Damidu Abeysinghe sitting on a bench in front of tall wooden slats",
  },
  {
    src: "/images/about/damidu-portrait.webp",
    alt: "Damidu Abeysinghe smiling, standing against a light wall",
  },
];

// Photo card: cycling photos and a name plate. Tilts gently toward the cursor;
// its scroll reveal lives in the section's GSAP setup.
const PosterCard = () => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), { stiffness: 120, damping: 20 });

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % PHOTOS.length), 4500);
    return () => window.clearInterval(id);
  }, [reduce, paused, active]);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
    setPaused(false);
  };

  return (
    <motion.div
      className="about-poster"
      onMouseMove={onMove}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={onLeave}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
    >
      <div className="about-poster-border">
        <div className="about-poster-frame">
          <div className="about-poster-head">
            <span>&lt;DA/&gt;</span>
            <span>About · 01</span>
          </div>

          <div className="about-poster-media">
            <AnimatePresence initial={false}>
            <motion.img
              key={active}
              src={PHOTOS[active].src}
              alt={PHOTOS[active].alt}
              width={1200}
              height={1600}
              loading="lazy"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease }}
            />
            </AnimatePresence>
          </div>
          <div className="about-poster-fade" />

          <div className="about-poster-name">
            <span className="about-poster-kicker">Information Systems</span>
            <strong>Damidu Abeysinghe</strong>
          </div>
        </div>
      </div>

      <div className="about-poster-foot">
        <div className="about-poster-dots" role="group" aria-label="Choose photo">
          {PHOTOS.map((p, i) => (
            <button
              key={p.src}
              type="button"
              aria-pressed={i === active}
              aria-label={`Photo ${i + 1}`}
              className={i === active ? "is-active" : ""}
              onClick={() => setActive(i)}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { isLoading } = useLoading();

  useGSAP(
    () => {
      if (isLoading) return;
      const mm = gsap.matchMedia();
      const motionQuery = "(prefers-reduced-motion: no-preference)";
      mm.add({ motion: motionQuery, desktop: "(min-width: 768px)" }, ({ conditions }) => {
        if (!conditions?.motion) return;
        const track = sectionRef.current!.querySelector<HTMLElement>(".about-story")!;
        const stage = track.querySelector<HTMLElement>(".about-stage")!;
        const desktop = conditions.desktop;
        const nativeScroll = ScrollTrigger.isTouch === 1;
        const scrub = nativeScroll ? 0.38 : 0.26;
        const travel = () => track.offsetHeight - stage.offsetHeight;
        // Native touch scrolling can advance before JS runs. Let the browser
        // hold the panels in place there, and follow ScrollSmoother elsewhere.
        const hold = (panels: HTMLElement[], trigger: HTMLElement, distance: () => number) => {
          if (nativeScroll) {
            gsap.set(panels, { position: "sticky", top: 0 });
            return;
          }
          gsap.to(panels, {
            y: distance, ease: "none",
            scrollTrigger: {
              trigger, start: "top top", end: () => "+=" + distance(),
              scrub: true, invalidateOnRefresh: true,
            },
          });
        };
        hold([stage], track, travel);
        // The arc crosses the seam while the first words and icons enter.
        gsap.timeline({
          scrollTrigger: { trigger: track, start: "top bottom", end: "top top", scrub: true },
        })
          .fromTo(".about-horizon", { opacity: 0, scaleX: 0.62 },
            { opacity: 1, scaleX: 1, duration: 0.44, ease: "sine.out" }, 0)
          .to(".about-horizon", { opacity: 0, scaleX: 1.25, duration: 0.48, ease: "sine.in" }, 0.52)
          .fromTo(".about-horizon i", { rotation: -90, scale: 0.5 },
            { rotation: 90, scale: 1.15, duration: 1, ease: "sine.inOut" }, 0)
          .from(".about-stage .about-story-label", { opacity: 0, y: 22, duration: 0.34 }, 0.43)
          .from(".about-statement", { opacity: 0, scale: 0.93, y: 36, duration: 0.49 }, 0.4)
          .from(".about-stage .about-float", { opacity: 0, duration: 0.34, stagger: 0.12 }, 0.14);

        gsap.timeline({
          scrollTrigger: {
            trigger: track, start: "top 48%", end: () => "+=" + (travel() + stage.offsetHeight * 0.38),
            scrub, invalidateOnRefresh: true,
          },
        })
          .from(".about-statement .about-rw", {
            opacity: 0.16, y: 12, stagger: 0.09, duration: 0.18, ease: "sine.out",
          }, 0)
          .fromTo(".about-stage .about-float", {
            xPercent: (i) => [36, -50, 45, -18][i],
            yPercent: (i) => [-18, 14, 18, -24][i],
            rotation: (i) => i % 2 ? 25 : -25, scale: 0.76,
          }, {
            xPercent: (i) => [-4, -5, -3, -12][i],
            yPercent: (i) => [22, -8, -5, 20][i],
            rotation: (i) => i % 2 ? -12 : 16, scale: 1,
            duration: 1.36, ease: "sine.inOut",
          }, 0);

        gsap.from(".about-poster-border", {
          opacity: 0.2, scale: 0.92, y: 28, ease: "sine.out",
          scrollTrigger: { trigger: ".about-poster", start: "center 96%", end: "center 54%", scrub },
        });
        // One shared viewport lets each chapter take over without long gaps.
        const summary = sectionRef.current!.querySelector<HTMLElement>(".about-summary")!;
        const viewport = summary.querySelector<HTMLElement>(".about-viewport")!;
        const distance = () => summary.offsetHeight - viewport.offsetHeight;
        const panels = [viewport];
        if (desktop) panels.push(sectionRef.current!.querySelector<HTMLElement>(".about-portrait-track")!);
        hold(panels, summary, distance);
        const chapters = gsap.utils.toArray<HTMLElement>(".about-chapter");
        const sequence = gsap.timeline({
          scrollTrigger: {
            trigger: summary, start: "top top", end: () => "+=" + distance(),
            scrub, invalidateOnRefresh: true,
          },
        });
        chapters.forEach((chapter, i) => {
          const direction = i % 2 ? -1 : 1;
          if (i) {
            sequence.from(chapter, { autoAlpha: 0, y: 24, duration: 0.23, ease: "sine.inOut" }, i - 0.18);
          }
          sequence
            .from(chapter.querySelectorAll(".about-rw"), {
              opacity: 0.18, y: 4, duration: 0.13, stagger: { amount: 0.44 }, ease: "sine.out",
            }, i + 0.06)
            .fromTo(chapter.querySelectorAll(".about-float"), {
              xPercent: (n) => direction * (n ? -1 : 1) * (desktop ? 120 : 54),
              yPercent: (n) => n ? -12 : 12,
              rotation: direction * 24, scale: 0.76,
            }, {
              xPercent: (n) => direction * (n ? 1 : -1) * 14,
              yPercent: (n) => n ? 8 : -8,
              rotation: -direction * 16, scale: 1, duration: 0.95, ease: "sine.inOut",
            }, Math.max(0, i - 0.06))
            .from(chapter.querySelector(".about-progress-fill"), {
              scaleX: 0, duration: 0.85, ease: "none",
            }, i);
          if (i < chapters.length - 1) {
            sequence.to(chapter, { autoAlpha: 0, y: -24, duration: 0.22, ease: "sine.inOut" }, i + 0.78);
          }
        });
      });
    },
    { scope: sectionRef, dependencies: [isLoading] }
  );

  return (
    <section className="about-section" id="about" ref={sectionRef}>
      <div className="about-glow" aria-hidden="true" />

      <div className="about-horizon" aria-hidden="true"><i>✳</i></div>
      <div className="about-story">
        <div className="about-stage">
          {["code", "spark", "laptop", "smile"].map((icon) => (
            <div key={icon} className={`about-float about-float--${icon}`} aria-hidden="true">
              <img src={`/images/about/${icon}.webp`} alt="" width="256" height="256" />
            </div>
          ))}
          <div className="about-story-label">01 / About me</div>
          <h2 className="about-statement">
            <Words text="Hi, I’m *Damidu.*" /><br /> <Words text="I study *Information Systems,* lead teams and build *apps* for people." />
          </h2>
        </div>
      </div>

      <div className="about-grid">
        <div className="about-portrait-track">
          <PosterCard />
        </div>
        <div className="about-summary">
          <div className="about-viewport">
            {CHAPTERS.map(({ title, text, icon, companion }, index) => (
              <div className="about-chapter" key={title}>
                {[icon, companion].map((name) => (
                  <div className="about-float" key={name} aria-hidden="true">
                    <img src={`/images/about/${name}.webp`} width="256" height="256" alt="" />
                  </div>
                ))}
                <h3 className="about-story-label">{title}</h3>
                <p><Words text={text} /></p>
                <div className="about-progress" aria-hidden="true">
                  0{index + 1}
                  <span><span className="about-progress-fill" /></span>
                  0{CHAPTERS.length}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
