import ProjectBanner from "./ProjectBanner";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MdArrowForward, MdArrowOutward } from "react-icons/md";
import { workData, type WorkItem } from "../util/Data";
import "./styles/Work.css";

function ProjectRow({ projects, reverse = false }: { projects: WorkItem[]; reverse?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let hovered = false;
    let touching = false;
    let resumeAt = 0;
    const track = row.querySelector<HTMLElement>(".work-track")!;
    let animation: Animation | undefined;
    const speed = reverse ? 48 : 54;
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      if (!animation) return;
      if (!visible || hovered || touching || row.matches(":focus-within")) {
        // Hold the current frame instead of advancing to the pending pause frame.
        const time = animation.currentTime;
        animation.pause();
        if (time !== null) animation.currentTime = time;
        return;
      }
      const wait = resumeAt - performance.now();
      if (wait > 0) {
        timer = window.setTimeout(update, wait);
        return;
      }
      // Fold native keyboard scrolling into the animation before resuming.
      if (row.scrollLeft) {
        const time = Number(animation.currentTime);
        const duration = Number(animation.effect?.getTiming().duration);
        const delta = row.scrollLeft * 1000 / speed;
        animation.currentTime = (time + (reverse ? -delta : delta) + duration) % duration;
        row.scrollLeft = 0;
      }
      animation.play();
    };
    const measure = () => {
      const width = track.getBoundingClientRect().width / 2;
      const duration = width / speed * 1000;
      if (!motion.matches && animation?.effect?.getTiming().duration === duration) return;
      const progress = animation?.effect?.getComputedTiming().progress ?? 0;
      animation?.cancel();
      if (motion.matches) {
        animation = undefined;
        return;
      }
      if (!duration) return;
      animation = track.animate(
        [{ transform: "translate3d(0,0,0)" }, { transform: "translate3d(-50%,0,0)" }],
        { duration, iterations: Infinity, direction: reverse ? "reverse" : "normal" }
      );
      animation.currentTime = (reverse ? 1 - progress : progress) * duration;
      update();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(row);
    const events = new AbortController();
    const { signal } = events;
    motion.addEventListener("change", measure, { signal });
    row.addEventListener("focusin", update, { signal });
    row.addEventListener("focusout", () => queueMicrotask(update), { signal });
    row.addEventListener("pointerenter", e => { hovered = e.pointerType === "mouse"; update(); }, { signal });
    row.addEventListener("pointerleave", () => { hovered = false; update(); }, { signal });
    // Scrub the same timeline during horizontal swipes. Vertical page
    // scrolling must not rebase the track onto rounded native scroll offsets.
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    row.addEventListener("touchstart", e => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { signal, passive: true });
    row.addEventListener("touchmove", e => {
      if (!animation || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - startX;
      if (!touching) {
        if (Math.abs(dx) < Math.max(6, Math.abs(e.touches[0].clientY - startY))) return;
        touching = true;
        update();
        startTime = Number(animation.currentTime);
      }
      const duration = Number(animation.effect?.getTiming().duration);
      const delta = dx * 1000 / speed;
      animation.currentTime = (startTime + (reverse ? delta : -delta) + duration) % duration;
    }, { signal, passive: true });
    const release = () => {
      if (!touching) return;
      touching = false;
      resumeAt = performance.now() + 2000;
      update();
    };
    row.addEventListener("touchend", release, { signal });
    row.addEventListener("touchcancel", release, { signal });
    return () => {
      observer.disconnect();
      events.abort();
      resize.disconnect();
      window.clearTimeout(timer);
      animation?.cancel();
    };
  }, [reverse]);

  return (
    <div className="work-row" ref={ref}>
      <div className="work-track">
        {[false, true].map(clone => (
          <div className="work-lap" key={String(clone)} aria-hidden={clone || undefined}>
            {projects.map(project => (
              <a key={project.id} className="work-cover" href={project.link}
                target="_blank" rel="noopener noreferrer" tabIndex={clone ? -1 : 0}
                aria-label={project.title} data-cursor="disable">
                <ProjectBanner project={project} />
                <div className="work-caption">
                  <h3>{project.title}</h3>
                  <small>{project.tools}</small>
                </div>
                <div className="work-go" aria-hidden="true"><MdArrowOutward /></div>
              </a>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Work() {
  return (
    <section className="work-section" id="work" aria-labelledby="work-title">
      <div className="work-header section-container" data-reveal="up">
        <h2 id="work-title">My <span>Work</span></h2>
        <Link className="work-cta" to="/projects" data-cursor="disable">All projects <MdArrowForward /></Link>
      </div>
      <ProjectRow projects={workData.slice(0, 4)} />
      <ProjectRow projects={workData.slice(4)} reverse />
    </section>
  );
}
