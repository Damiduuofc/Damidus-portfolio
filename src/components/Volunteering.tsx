import { useEffect, useRef } from "react";
import "./styles/Volunteering.css";
import { volunteeringData } from "../util/volunteeringData";

// Five cards including gaps span 1320px, wider than the 1300px container.
const cards = [...volunteeringData, ...volunteeringData];
const RESUME_MS = 400;
const SPEED = 60;
const REDUCED_SPEED = 15;

function useMarquee() {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const marquee = marqueeRef.current;
    const track = trackRef.current;
    if (!marquee || !track) return;

    const speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? REDUCED_SPEED
      : SPEED;
    let hovered = false;
    let keyboardFocused = false;
    let selected: HTMLElement | null = null;
    let animation: Animation | undefined;
    let rampFrame = 0;
    let visible = false;

    const syncPlayback = () => {
      if (!animation) return;
      if (!visible || hovered || keyboardFocused || selected) {
        cancelAnimationFrame(rampFrame);
        rampFrame = 0;
        if (animation.playState !== "paused") {
          const time = animation.currentTime;
          animation.pause();
          animation.currentTime = time;
        }
        return;
      }
      if (rampFrame || animation.playState !== "paused") return;

      // Integrate a smoothstep velocity curve. Position and speed both
      // match the linear animation when it takes over at the end of the ramp.
      const timeline = animation;
      const from = Number(timeline.currentTime);
      const start = performance.now();
      const accelerate = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / RESUME_MS));
        timeline.currentTime = from + RESUME_MS * t ** 3 * (1 - t / 2);
        if (t < 1) {
          rampFrame = requestAnimationFrame(accelerate);
        } else {
          rampFrame = 0;
          // Anchor playback to this frame so play() cannot insert a hold frame.
          timeline.startTime = start + RESUME_MS / 2 - from;
        }
      };
      rampFrame = requestAnimationFrame(accelerate);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    visibility.observe(marquee);

    // Keep one continuous timeline across hover, touch and keyboard pauses.
    const ro = new ResizeObserver(([entry]) => {
      const duration = entry.contentRect.width / 2 / speed * 1000;
      if (!duration || animation?.effect?.getTiming().duration === duration) return;
      const progress = animation?.effect?.getComputedTiming().progress ?? 0;
      cancelAnimationFrame(rampFrame);
      rampFrame = 0;
      animation?.cancel();
      animation = track.animate(
        [{ transform: "translate3d(0,0,0)" }, { transform: "translate3d(-50%,0,0)" }],
        { duration, iterations: Infinity, easing: "linear" }
      );
      animation.currentTime = progress * duration;
      syncPlayback();
    });
    ro.observe(track);

    // Touch browsers can keep :hover and focus after the finger lifts.
    const onHover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hovered = event.type === "pointerenter";
      syncPlayback();
    };
    const onFocus = (event: FocusEvent) => {
      keyboardFocused = event.type === "focusin" &&
        event.target instanceof Element && event.target.matches(":focus-visible");
      syncPlayback();
    };
    const onClick = (event: MouseEvent) => {
      const card = event.target instanceof Element
        ? event.target.closest<HTMLElement>(".vol-card")
        : null;
      const touch = event instanceof PointerEvent
        ? event.pointerType === "touch"
        : window.matchMedia("(hover: none)").matches;
      selected?.classList.remove("is-selected");
      selected = touch && card && marquee.contains(card) && card !== selected ? card : null;
      selected?.classList.add("is-selected");
      syncPlayback();
    };
    const controller = new AbortController();
    const { signal } = controller;
    marquee.addEventListener("pointerenter", onHover, { signal });
    marquee.addEventListener("pointerleave", onHover, { signal });
    marquee.addEventListener("focusin", onFocus, { signal });
    marquee.addEventListener("focusout", onFocus, { signal });
    document.addEventListener("click", onClick, { signal });

    return () => {
      visibility.disconnect();
      cancelAnimationFrame(rampFrame);
      animation?.cancel();
      ro.disconnect();
      controller.abort();
      selected?.classList.remove("is-selected");
    };
  }, []);

  return { marqueeRef, trackRef };
}

const Volunteering = () => {
  const { marqueeRef, trackRef } = useMarquee();

  return (
    <section className="volunteering-section section-container" id="volunteering">
      <header className="vol-header" data-reveal="children">
        <h2>
          Volunteering <span>& Leadership</span>
        </h2>
        <p>
          Clubs and communities I've designed, edited and led for, from school
          societies to university chapters.
        </p>
      </header>

      <div className="vol-marquee" data-cursor="disable" ref={marqueeRef}>
        <ul className="vol-track" ref={trackRef}>
          {cards.map((org, index) => {
            // Only the first copy is exposed to assistive tech and keyboard focus
            const isClone = index >= volunteeringData.length;
            return (
              <li
                key={`${org.id}-${index}`}
                className="vol-item"
                aria-hidden={isClone || undefined}
              >
                <div className="vol-card" tabIndex={isClone ? -1 : 0}>
                  <img
                    src={org.logo}
                    alt={org.name}
                    className={org.badge ? "vol-logo-badge" : undefined}
                    draggable={false}
                  />
                  <div className="vol-details">
                    <h3>{org.name}</h3>
                    <ul>
                      {org.roles.map((role) => (
                        <li key={role.title + role.period}>
                          <span className="vol-role">{role.title}</span>
                          <span className="vol-period">{role.period}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default Volunteering;
