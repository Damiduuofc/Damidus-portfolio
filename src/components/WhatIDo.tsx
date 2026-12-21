import { useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLoading } from "../context/LoadingProvider";
import { useReducedMotion } from "framer-motion";
import { FaJava } from "react-icons/fa";
import { FiCloud, FiDatabase, FiHash, FiLink, FiRadio, FiServer, FiShield, FiSliders } from "react-icons/fi";
import { SiGnubash, SiNextdotjs, SiVite, SiTailwindcss, SiBootstrap, SiShadcnui,
  SiLucide, SiThreedotjs, SiExpo, SiSocketdotio, SiJsonwebtokens, SiGit,
  SiGithub, SiGithubactions, SiVercel, SiCanva, SiCss, SiExpress, SiFigma, SiHtml5, SiJavascript, SiMongodb,
  SiMysql, SiNodedotjs, SiReact, SiTypescript } from "react-icons/si";
import "./styles/WhatIDo.css";

const groups = [
  {
    title: "Languages",
    description: "I write code for web apps, databases and shell scripts.",
    tools: [
      ["JavaScript", SiJavascript, "#f7df1e"],
      ["TypeScript", SiTypescript, "#539cf0"],
      ["Java", FaJava, "#ff825c"],
      ["SQL", FiDatabase, "#68b9e0"],
      ["HTML5", SiHtml5, "#ff683c"],
      ["CSS3", SiCss, "#ae8aff"],
      ["Bash / Shell", SiGnubash, "#84ce62"],
    ],
  },
  {
    title: "Front end",
    description: "I build responsive interfaces and interactive 3D scenes.",
    tools: [
      ["React.js", SiReact, "#61dafb"],
      ["Next.js", SiNextdotjs, "#fff"],
      ["Vite", SiVite, "#ae8aff"],
      ["Tailwind CSS", SiTailwindcss, "#38bdf8"],
      ["Bootstrap", SiBootstrap, "#ae8aff"],
      ["shadcn/ui", SiShadcnui, "#fff"],
      ["Lucide React", SiLucide, "#ff846a"],
      ["React Three Fiber", SiThreedotjs, "#fff"],
    ],
  },
  {
    title: "Mobile",
    description: "I build mobile apps for iOS and Android with React Native.",
    tools: [
      ["React Native", SiReact, "#61dafb"],
      ["Expo", SiExpo, "#fff"],
    ],
  },
  {
    title: "Back end",
    description: "I connect apps to services and keep data in sync.",
    tools: [
      ["Node.js", SiNodedotjs, "#84ce62"],
      ["Express.js", SiExpress, "#fff"],
      ["REST APIs", FiServer, "#68b9e0"],
      ["Socket.IO", SiSocketdotio, "#fff"],
      ["Real-time communication", FiRadio, "#ae8aff"],
      ["API integration", FiLink, "#ff846a"],
    ],
  },
  {
    title: "Security",
    description: "I manage sign-ins, permissions and app configuration.",
    tools: [
      ["JWT authentication", SiJsonwebtokens, "#ea93ff"],
      ["bcrypt", FiHash, "#68b9e0"],
      ["Role-Based Access Control (RBAC)", FiShield, "#84ce62"],
      ["Environment variable management", FiSliders, "#ae8aff"],
    ],
  },
  {
    title: "Databases",
    description: "I model data with relational tables and document collections.",
    tools: [
      ["MongoDB", SiMongodb, "#55ce70"],
      ["MongoDB Atlas", FiCloud, "#84ce62"],
      ["MySQL", SiMysql, "#68b9e0"],
    ],
  },
  {
    title: "Delivery",
    description: "I track changes, automate checks and deploy web apps.",
    tools: [
      ["Git", SiGit, "#ff683c"],
      ["GitHub", SiGithub, "#fff"],
      ["GitHub Actions", SiGithubactions, "#539cf0"],
      ["Vercel", SiVercel, "#fff"],
    ],
  },
  {
    title: "Design",
    description: "I design interfaces, prototype interactions and edit photos.",
    tools: [
      ["Figma", SiFigma, "#ff846a"],
      ["Photoshop", "/stack/adobephotoshop.svg"],
      ["Canva", SiCanva, "#42d6df"],
      ["Lightroom", "/stack/adobelightroom.svg"],
    ],
  },
] as const;

export default function WhatIDo() {
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const { isLoading } = useLoading();

  useGSAP(() => {
    if (isLoading || reduced) return;
    const root = section.current!;
    const panels = Array.from(root.querySelectorAll(".stack-group"));
    const media = gsap.matchMedia();
    media.add({
      fits: "(min-height: 560px) and (min-width: 320px)",
      compact: "(max-width: 900px), (pointer: coarse)",
    }, ({ conditions }) => {
      if (!conditions?.fits) return;
      const mobile = conditions.compact;
      root.classList.add("stack-story");
      const last = panels.length - 1;
      const story = gsap.timeline({ paused: true });
      // Each handoff shares a time window so the headings pass in one motion.
      if (!mobile) story.from(panels[0].querySelectorAll("li"), {
        y: 22, opacity: 0, stagger: 0.05, duration: 0.5, ease: "power2.out",
      });
      panels.slice(1).forEach((next, index) => {
        const current = panels[index];
        // On phones the animation spans the full swipe, without a pause at either end.
        const at = (mobile ? 0 : 1.25) + index * 2;
        const slide = { duration: mobile ? 1.6 : 1, ease: "sine.inOut" };
        story
          .to(current.querySelectorAll("li"), {
            y: -26, opacity: 0, scale: 0.92, duration: mobile ? 0.85 : 0.55, stagger: { amount: 0.16 }, ease: "sine.inOut",
          }, at)
          .to(current.querySelector("p"), {
            y: -24, opacity: 0, duration: mobile ? 0.85 : 0.55, ease: "sine.inOut",
          }, at + 0.08)
          .to(current.querySelector("h3"), { ...slide, yPercent: -105 }, at)
          .from(next.querySelector("h3"), { ...slide, yPercent: 105 }, at)
          .from(next.querySelector("p"), {
            y: 28, opacity: 0, duration: mobile ? 1 : 0.65, ease: "sine.out",
          }, at + (mobile ? 0.86 : 0.55))
          .from(next.querySelectorAll("li"), {
            y: 36, opacity: 0, scale: 0.9, stagger: { amount: 0.24 }, duration: mobile ? 0.86 : 0.5, ease: mobile ? "sine.out" : "power2.out",
          }, at + (mobile ? 0.9 : 0.6));
      });
      story.to(".stack-progress", {
        scaleX: 1, ease: "none", duration: mobile ? last * 2 : story.duration() + 0.55,
      }, 0);
      const events = new AbortController();
      let glide: gsap.core.Tween | undefined;
      let index = 0;
      // Animate only the content on touch screens. Moving the page on every
      // frame also moves the pin and can fight the browser's scroll momentum.
      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        pin: true,
        end: () => "+=" + root.clientHeight * panels.length * (mobile ? 0.62 : 1),
        anticipatePin: 1,
        animation: mobile ? undefined : story,
        scrub: mobile ? false : 0.38,
        onUpdate: mobile ? self => {
          const next = Math.round(self.progress * last);
          if (index === next) return;
          index = next;
          glide?.kill();
          glide = gsap.to(story, {
            progress: next / last,
            duration: 0.56,
            ease: "none", // Individual layers already have their own easing.
          });
        } : undefined,
      });
      if (mobile) {
        let origin: Touch | undefined;
        let dragging = false;
        let startPosition = 0;
        let travel = 0;
        let distance = 0;
        const { signal } = events;

        const settle = (cancelled: boolean) => {
          origin = undefined;
          if (!dragging) return;
          dragging = false;
          const step = cancelled || Math.abs(distance) < 36 ? 0 : Math.sign(distance);
          index = gsap.utils.clamp(0, last, index + step);
          // Commit the scroll position once, keeping the preview under the finger.
          trigger.scroll(trigger.start + (trigger.end - trigger.start) * index / last);
          ScrollTrigger.update();
          const remaining = Math.abs(index - story.progress() * last);
          glide = gsap.to(story, {
            progress: index / last,
            duration: 0.18 + 0.32 * Math.min(1, remaining),
            ease: "power1.out",
          });
        };

        root.addEventListener("touchstart", e => {
          if (e.touches.length !== 1) return settle(true);
          const y = trigger.scroll();
          if (y < trigger.start - 1 || y > trigger.end + 1) return;
          origin = e.touches[0];
          travel = gsap.utils.clamp(180, 320, root.clientHeight * 0.34);
        }, { passive: true, signal });

        root.addEventListener("touchmove", e => {
          if (!origin) return;
          if (e.touches.length !== 1 || !e.cancelable) return settle(true);
          const dy = origin.clientY - e.touches[0].clientY;
          const dx = origin.clientX - e.touches[0].clientX;
          if (!dragging) {
            // Allow horizontal gestures and native scrolling out of the section.
            const next = index + Math.sign(dy);
            if (Math.abs(dx) > Math.abs(dy) || next < 0 || next > last) {
              origin = undefined;
              return;
            }
            glide?.kill();
            startPosition = story.progress() * last;
            dragging = true;
          }
          e.preventDefault();
          distance = dy;
          const position = gsap.utils.clamp(index - 1, index + 1, startPosition + dy / travel);
          story.progress(gsap.utils.clamp(0, 1, position / last));
        }, { passive: false, signal });
        root.addEventListener("touchend", () => settle(false), { passive: true, signal });
        root.addEventListener("touchcancel", () => settle(true), { passive: true, signal });
      }
      return () => {
        events.abort();
        glide?.kill();
        root.classList.remove("stack-story");
      };
    });
  }, { scope: section, dependencies: [isLoading, reduced], revertOnUpdate: true });

  return (
    <section ref={section} className="whatIDO" aria-labelledby="what-title">
      <h2 id="what-title">What I do</h2>
      <div className="stack-scenes">
        {groups.map(({ title, description, tools }) => (
          <div className="stack-group" key={title}>
            <div className="stack-heading"><h3>{title}</h3></div>
            <p>{description}</p>
            <ul className={tools.length === 6 ? "stack-services" : tools.length > 6 ? "stack-languages" : ""}>
              {tools.map(([name, Logo, color]) => (
                <li key={name}>
                  {typeof Logo === "string"
                    ? <img src={Logo} alt="" />
                    : <Logo color={color} aria-hidden="true" />}
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="stack-track" aria-hidden="true"><div className="stack-progress" /></div>
    </section>
  );
}
