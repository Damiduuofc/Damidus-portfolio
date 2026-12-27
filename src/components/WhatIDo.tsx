import { useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLoading } from "../context/LoadingProvider";
import { useReducedMotion } from "framer-motion";
import { FiCloud, FiDatabase, FiLink, FiRadio, FiServer } from "react-icons/fi";
import { SiGnubash, SiShadcnui, SiLucide, SiExpo, SiSocketdotio, SiGithub, SiGithubactions, SiExpress, SiJavascript } from "react-icons/si";
import "./styles/WhatIDo.css";

const groups = [
  {
    title: "Languages",
    description: "I write code for web apps, databases and shell scripts.",
    tools: [
      ["JavaScript", SiJavascript, "#f7df1e"],
      ["TypeScript", "/stack/typescript.svg"],
      ["Java", "/stack/java.svg"],
      ["SQL", FiDatabase, "#68b9e0"],
      ["HTML5", "/stack/html5.svg"],
      ["CSS3", "/stack/css3.svg"],
      ["Bash / Shell", SiGnubash, "#84ce62"],
    ],
  },
  {
    title: "Front end",
    description: "I build responsive interfaces and interactive 3D scenes.",
    tools: [
      ["React.js", "/stack/react.svg"],
      ["Next.js", "/stack/next.svg"],
      ["Vite", "/stack/vitejs.svg"],
      ["Tailwind CSS", "/stack/tailwind.svg"],
      ["Bootstrap", "/stack/bootstrap.svg"],
      ["shadcn/ui", SiShadcnui, "#fff"],
      ["Lucide React", SiLucide, "#ff846a"],
      ["React Three Fiber", "/stack/three.svg"],
    ],
  },
  {
    title: "Mobile",
    description: "I build mobile apps for iOS and Android with React Native.",
    tools: [
      ["React Native", "/stack/react.svg"],
      ["Expo", SiExpo, "#fff"],
    ],
  },
  {
    title: "Back end",
    description: "I connect apps to services and keep data in sync.",
    tools: [
      ["Node.js", "/stack/node.svg"],
      ["Express.js", SiExpress, "#fff"],
      ["REST APIs", FiServer, "#68b9e0"],
      ["Socket.IO", SiSocketdotio, "#fff"],
      ["Real-time communication", FiRadio, "var(--accentColor)"],
      ["API integration", FiLink, "#ff846a"],
    ],
  },
  {
    title: "Databases",
    description: "I model data with relational tables and document collections.",
    tools: [
      ["MongoDB", "/stack/mongodb.svg"],
      ["MongoDB Atlas", FiCloud, "#84ce62"],
      ["MySQL", "/stack/mysql.svg"],
    ],
  },
  {
    title: "Delivery",
    description: "I track changes, automate checks and deploy web apps.",
    tools: [
      ["Git", "/stack/git.svg"],
      ["GitHub", SiGithub, "#fff"],
      ["GitHub Actions", SiGithubactions, "#539cf0"],
      ["Vercel", "/stack/vercel.svg"],
    ],
  },
  {
    title: "Design",
    description: "I design interfaces, prototype interactions and edit photos.",
    tools: [
      ["Figma", "/stack/figma.svg"],
      ["Photoshop", "/stack/adobephotoshop.svg"],
      ["Canva", "/stack/canva.png"],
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
      const track = root.parentElement!;
      // Native sticky positioning stays in sync with compositor scrolling on touch.
      if (mobile) {
        track.classList.add("stack-sticky");
        track.style.height = (100 + 72 * panels.length) + "svh";
      }
      const story = gsap.timeline({ paused: true });
      // Each handoff shares a time window so the headings pass in one motion.
      if (!mobile) story.from(panels[0].querySelectorAll("li"), {
        y: 22, opacity: 0, stagger: 0.05, duration: 0.5, ease: "power2.out",
      });
      panels.slice(1).forEach((next, index) => {
        const current = panels[index];
        if (mobile) {
          // One continuous handoff per scroll interval. Keep the icons together
          // so a fast swipe only has to move two lists at a time.
          const slide = { duration: 1, ease: "sine.inOut" };
          story
            .to(current.querySelector("h3"), { ...slide, yPercent: -105 }, index)
            .from(next.querySelector("h3"), { ...slide, yPercent: 105 }, index)
            .to(current.querySelectorAll("p, ul"), {
              y: -20, opacity: 0, duration: 0.48, ease: "sine.inOut",
            }, index)
            .from(next.querySelectorAll("p, ul"), {
              y: 20, opacity: 0, duration: 0.52, ease: "sine.inOut",
            }, index + 0.48);
          return;
        }
        const at = 1.25 + index * 2;
        const slide = { duration: 1, ease: "sine.inOut" };
        story
          .to(current.querySelectorAll("li"), {
            y: -26, opacity: 0, scale: 0.92, duration: 0.55, stagger: { amount: 0.16 }, ease: "sine.inOut",
          }, at)
          .to(current.querySelector("p"), {
            y: -24, opacity: 0, duration: 0.55, ease: "sine.inOut",
          }, at + 0.08)
          .to(current.querySelector("h3"), { ...slide, yPercent: -105 }, at)
          .from(next.querySelector("h3"), { ...slide, yPercent: 105 }, at)
          .from(next.querySelector("p"), {
            y: 28, opacity: 0, duration: 0.65, ease: "sine.out",
          }, at + 0.55)
          .from(next.querySelectorAll("li"), {
            y: 36, opacity: 0, scale: 0.9, stagger: { amount: 0.24 }, duration: 0.5, ease: "power2.out",
          }, at + 0.6);
      });
      story.to(".stack-progress", {
        scaleX: 1, ease: "none", duration: story.duration() + (mobile ? 0 : 0.55),
      }, 0);
      ScrollTrigger.create({
        trigger: mobile ? track : root,
        start: "top top",
        pin: !mobile,
        end: () => "+=" + (mobile ? track.clientHeight - root.clientHeight : root.clientHeight * panels.length),
        anticipatePin: mobile ? 0 : 1,
        animation: story,
        // Follow native momentum continuously, including mid-swipe reversals.
        scrub: mobile ? 0.14 : 0.38,
      });
      return () => {
        track.classList.remove("stack-sticky");
        track.style.removeProperty("height");
        root.classList.remove("stack-story");
      };
    });
  }, { scope: section, dependencies: [isLoading, reduced], revertOnUpdate: true });

  return (
    <div>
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
    </div>
  );
}
