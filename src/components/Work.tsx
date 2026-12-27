import { useEffect, useRef, useState } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MdArrowOutward, MdClose } from "react-icons/md";
import { workData, type WorkItem } from "../util/Data";
import "./styles/Work.css";

const count = workData.length;
const cardScrollVh = 48;
const finaleHoldVh = 96;
const totalScrollVh = count * cardScrollVh + finaleHoldVh;
const turns = Array.from({ length: count + 10 }, (_, i) => i - 5);

function ProjectSpiral({ preview }: { preview: (project: WorkItem) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const hold = useRef<number>();
  const cancel = () => window.clearTimeout(hold.current);
  useEffect(() => cancel, []);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      compact: "(max-width: 900px), (pointer: coarse)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const mobile = conditions.compact;
      const gallery = stage.current!;
      const track = gallery.parentElement!;
      // Native sticky positioning follows touch momentum without JS pin corrections.
      if (mobile) {
        track.classList.add("work-sticky");
        track.style.height = (100 + totalScrollVh) + "svh";
      }
      const cards = [...gallery.querySelectorAll<HTMLElement>(".work-cover")];
      let current = -1;
      const draw = (progress: number) => {
        const step = Math.min(count, progress * totalScrollVh / cardScrollVh);
        const position = Math.min(step, count - 1);
        const next = Math.round(step);
        if (next !== current) {
          current = next;
          setActive(next);
        }
        cards.forEach((card, i) => {
          const distance = turns[i] - position;
          const offset = Math.abs(distance);
          if (card.hidden !== (offset >= 5)) card.hidden = offset >= 5;
          if (card.hidden) return;
          const angle = distance * .93;
          const depth = (1 + Math.cos(angle)) / 2;
          const x = 105 * Math.sin(angle);
          const y = -distance * 35;
          card.style.transform = `translate(-50%, -50%) translate(${x}%, ${y}%) perspective(1000px) rotateY(${-50 * Math.sin(angle)}deg) scale(${.51 + .49 * depth})`;
          card.style.zIndex = String(Math.round(100 * depth));
          card.style.opacity = String(Math.min(1, 5 - offset) * (.52 + depth * .48));
        });
      };
      draw(0);
      if (mobile) {
        const playhead = { progress: 0 };
        gsap.to(playhead, {
          progress: 1,
          ease: "none",
          onUpdate: () => draw(playhead.progress),
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: () => "+=" + (track.clientHeight - gallery.clientHeight),
            scrub: 0.16,
          },
        });
      } else {
        ScrollTrigger.create({
          trigger: gallery,
          pin: true,
          start: "top top",
          end: () => "+=" + totalScrollVh * window.innerHeight / 100,
          onUpdate: self => draw(self.progress),
          onRefresh: self => draw(self.progress),
        });
      }
      return () => {
        if (mobile) {
          track.classList.remove("work-sticky");
          track.style.removeProperty("height");
        }
        setActive(null);
        cards.forEach(card => {
          card.hidden = false;
          card.removeAttribute("style");
        });
      };
    });
    return () => media.revert();
  }, { scope: stage });

  return (
    <div className="work-stage" ref={stage}>
      <svg className="work-light" viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {Array.from({length: 22}, (_, i) => (
          <path key={i} d={`M${-200+i*14} 960 Q 130 220 ${1180+i*18} -100 M${-60+i*9} -100 Q 300 780 ${1440+i*28} 670 M${680+i*13} 1040 Q 780 350 1550 ${100+i*14}`} />
        ))}
      </svg>
      <h2 id="work-title">My <span>Work</span></h2>
      {turns.map(index => {
        const project = workData[(index + count) % count];
        const clone = index < 0 || index >= count;
        return (
          <button type="button" key={index} className="work-cover"
            data-copy={clone || undefined}
            aria-hidden={clone || undefined}
            tabIndex={clone || (active !== null && index !== active) ? -1 : 0}
            aria-label={project.title} aria-haspopup="dialog"
            onPointerDown={e => {
              cancel();
              if (e.button === 0) hold.current = window.setTimeout(() => preview(project), 420);
            }}
            onPointerLeave={cancel} onPointerCancel={cancel} onPointerUp={cancel}
            onClick={() => preview(project)}>
            <img src={project.image} alt={project.alt ?? project.title}
              width={project.width} height={project.height} loading="lazy" draggable={false} />
          </button>
        );
      })}
      <Link className="work-finale" to="/projects" aria-label="View all projects"
        data-visible={active === count}>
        <span>View all</span>
      </Link>
    </div>
  );
}

export default function Work() {
  const [selected, setSelected] = useState<WorkItem>();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!selected) return;
    const modal = dialog.current!;
    const smoother = ScrollSmoother.get();
    smoother?.paused(true);
    modal.showModal();
    return () => {
      modal.close();
      smoother?.paused(false);
    };
  }, [selected]);
  return (
    <section className="work-section" id="work" aria-labelledby="work-title">
      <ProjectSpiral preview={setSelected} />
      <dialog className="project-preview" ref={dialog} aria-labelledby="preview-title"
        onClose={() => setSelected(undefined)}
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        {selected && <article>
          <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}><MdClose /></button>
          <img src={selected.image} alt={selected.alt ?? selected.title} />
          <div>
            <small>{selected.category}</small>
            <h3 id="preview-title">{selected.title}</h3>
            <p>{selected.description}</p>
            <p>{selected.tools}</p>
            <a className="work-cta" href={selected.link} target="_blank" rel="noopener noreferrer">
              {selected.link?.includes("github.com") ? "View code" : selected.link?.includes("figma.com") ? "View design" : "Visit website"} <MdArrowOutward />
            </a>
          </div>
        </article>}
      </dialog>
    </section>
  );
}
