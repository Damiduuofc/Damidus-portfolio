import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLoading } from "../context/LoadingProvider";
import { motion, useReducedMotion } from "framer-motion";
import { FaJava } from "react-icons/fa";
import { SiCss, SiExpress, SiFigma, SiHtml5, SiJavascript, SiMongodb,
  SiMysql, SiNodedotjs, SiReact, SiTypescript } from "react-icons/si";
import "./styles/WhatIDo.css";

const groups = [
  {
    title: "Development",
    description: "I build responsive interfaces, APIs and databases for web apps.",
    tools: [
      ["React", SiReact, "#61dafb"],
      ["TypeScript", SiTypescript, "#539cf0"],
      ["JavaScript", SiJavascript, "#f7df1e"],
      ["HTML", SiHtml5, "#ff683c"],
      ["CSS", SiCss, "#ae8aff"],
      ["Node.js", SiNodedotjs, "#84ce62"],
      ["Express.js", SiExpress, "#fff"],
      ["Java", FaJava, "#ff825c"],
      ["MySQL", SiMysql, "#68b9e0"],
      ["MongoDB", SiMongodb, "#55ce70"],
    ],
  },
  {
    title: "Design",
    description: "I design interfaces, prototype interactions and edit photos.",
    tools: [
      ["Figma", SiFigma, "#ff846a"],
      ["Photoshop", "/stack/adobephotoshop.svg"],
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
    const headline = gsap.timeline({
      scrollTrigger: {
        trigger: section.current?.querySelector("header") ?? undefined,
        start: "top 95%",
        end: "top 55%",
        scrub: 0.45,
      },
    });
    headline
      .from("h2", { yPercent: 105, rotation: 5, transformOrigin: "left bottom" })
      .from("header p", { opacity: 0, x: 32 }, "<0.1")
      .from(".stack-line", { scaleX: 0, transformOrigin: "left" }, "<");

    // Measure each tile separately so the timing follows wrapped rows on mobile.
    section.current?.querySelectorAll<HTMLElement>(".stack-group li").forEach((tile) => {
      const delay = () => Math.round(10 * tile.offsetLeft / tile.parentElement!.clientWidth);
      gsap.from(tile, {
        opacity: 0,
        y: 56,
        scale: 0.82,
        rotationX: 48,
        transformPerspective: 900,
        transformOrigin: "center bottom",
        ease: "power2.out",
        scrollTrigger: {
          trigger: tile,
          start: () => `top ${98 - delay()}%`,
          end: () => `top ${68 - delay()}%`,
          scrub: 0.35,
        },
      });
    });
  }, { scope: section, dependencies: [isLoading, reduced], revertOnUpdate: true });

  return (
    <section ref={section} className="whatIDO" aria-labelledby="what-title">
      <header>
        <h2 id="what-title">What I <span>do</span></h2>
        <p>My stack</p>
        <div className="stack-line" aria-hidden="true" />
      </header>
      {groups.map(({ title, description, tools }) => (
        <div className="stack-group" key={title}>
          <div data-reveal="up">
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
          <ul>
            {tools.map(([name, Logo, color]) => (
              <li key={name}>
                <motion.div
                  initial={reduced ? false : { scale: 0.75 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 170, damping: 18 }}
                  aria-hidden="true"
                >
                  {typeof Logo === "string"
                    ? <img src={Logo} alt="" />
                    : <Logo color={color} />}
                </motion.div>
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
