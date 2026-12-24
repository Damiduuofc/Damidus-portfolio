import { ScrollTrigger } from "gsap/ScrollTrigger";

export function animateSignature(canvas: HTMLCanvasElement, footer: HTMLElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ink = new Image();
  let particles: number[] = [];
  let progress = 0;
  let size = 2;

  const surface = canvas.parentElement!;
  let offsets = new Float32Array(0);
  let frame = 0;
  let lastTime = 0;
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let radius = 0;
  let hovering = false;
  let touching = false;

  function resetHover() {
    cancelAnimationFrame(frame);
    frame = radius = lastTime = 0;
    hovering = false;
    offsets.fill(0);
    canvas.classList.remove("is-interactive");
    for (const name of ["--x", "--y", "--radius"]) surface.style.removeProperty(name);
  }

  function repel(time: number) {
    if (!context) return;
    frame = 0;
    const dt = lastTime ? Math.min(50, time - lastTime) : 16;
    lastTime = time;
    const ratio = canvas.width / canvas.clientWidth;
    const follow = 1 - Math.exp(-dt / 40);
    pointerX += (targetX - pointerX) * follow;
    pointerY += (targetY - pointerY) * follow;
    const reach = Math.min(115, Math.max(touching ? 64 : 0, canvas.clientWidth * 0.1));
    radius += ((hovering ? reach : 0) - radius) * (1 - Math.exp(-dt / 100));
    context.clearRect(0, 0, canvas.width, canvas.height);
    surface.style.setProperty("--radius", radius + "px");
    surface.style.setProperty("--x", pointerX + "px");
    surface.style.setProperty("--y", pointerY + "px");
    canvas.classList.add("is-interactive");
    context.fillStyle = getComputedStyle(canvas).color;
    let moving = Math.abs(targetX - pointerX) + Math.abs(targetY - pointerY) > 0.2 || Math.abs(radius - (hovering ? reach : 0)) > 0.1;

    // Only replace the ink near the pointer. Displaced dots keep their
    // own return positions even when the pointer crosses the logo quickly.
    const r = radius * ratio;
    for (let i = 0; i < particles.length; i += 4) {
      const x = particles[i];
      const y = particles[i + 1];
      const dx = x - pointerX * ratio;
      const dy = y - pointerY * ratio;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance >= r && !offsets[i] && !offsets[i + 1]) continue;
      const force = Math.max(0, r - distance);
      const jitter = particles[i + 2] / canvas.width;
      const angle = Math.atan2(dy, dx) + jitter * 1.4;
      const push = force * (0.75 + particles[i + 3] / canvas.height * 0.42);
      const ease = 1 - Math.exp(-dt / (force ? 55 : 125));
      const tx = Math.cos(angle) * push;
      const ty = Math.sin(angle) * push;
      offsets[i] += (tx - offsets[i]) * ease;
      offsets[i + 1] += (ty - offsets[i + 1]) * ease;
      const ox = offsets[i];
      const oy = offsets[i + 1];
      if (Math.abs(tx - ox) + Math.abs(ty - oy) > 0.15) moving = true;
      else if (!force) {
        offsets[i] = offsets[i + 1] = 0;
        continue;
      }
      context.globalAlpha = Math.min(1, (Math.abs(ox) + Math.abs(oy)) / (reach * ratio * 0.22));
      context.fillRect(x + ox, y + oy, size, size);
    }
    context.globalAlpha = 1;
    if (moving) frame = requestAnimationFrame(repel);
    else if (!hovering) resetHover();
    else lastTime = 0;
  }

  function move(event: PointerEvent) {
    if (!event.isPrimary || !canvas.classList.contains("is-settled")) return;
    touching = event.pointerType === "touch";
    if (touching && event.target === canvas) return;
    const rect = canvas.getBoundingClientRect();
    targetX = event.clientX - rect.left;
    targetY = event.clientY - rect.top;
    if (!radius) {
      pointerX = targetX;
      pointerY = targetY;
    }
    hovering = true;
    if (!frame) frame = requestAnimationFrame(repel);
  }

  function release(event: PointerEvent) {
    if (event.isPrimary && event.pointerType !== "mouse") leave();
  }

  function leave() {
    if (!hovering) return;
    hovering = false;
    if (!frame) frame = requestAnimationFrame(repel);
  }

  function draw(ctx: CanvasRenderingContext2D) {
    const { width, height } = canvas;
    if (progress >= 0.84 && (hovering || frame)) return;
    if (hovering || frame) resetHover();
    ctx.clearRect(0, 0, width, height);
    // Crossfade to the full resolution mask as the last particles settle.
    const blend = Math.min(1, Math.max(0, (progress - 0.60) / 0.24));
    footer.style.setProperty("--ink", String(blend));
    canvas.classList.toggle("is-settled", blend === 1);
    if (blend === 1 || !progress) return;
    ctx.fillStyle = getComputedStyle(canvas).color;
    ctx.globalAlpha = Math.min(1, progress * 3) * (1 - blend);
    // Start in a soft elliptical cloud, then expand into the signature.
    const spread = (1 - Math.min(1, progress / 0.8)) ** 2;
    const expansion = 1 - 0.56 * spread;
    for (let i = 0; i < particles.length; i += 4) {
      const x = particles[i];
      const y = particles[i + 1];
      const dx = particles[i + 2];
      const dy = particles[i + 3];
      ctx.fillRect(
        width / 2 + (x - width / 2) * expansion + dx * spread * 0.54,
        height / 2 + (y - height / 2) * expansion + dy * spread * 0.28,
        size, size
      );
    }
  }

  function sample() {
    if (!context || !ink.naturalWidth) return;
    resetHover();
    const ratio = Math.min(2, devicePixelRatio);
    const width = canvas.width = Math.round(canvas.clientWidth * ratio);
    const height = canvas.height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    const scale = Math.min(width / ink.width, height / ink.height);
    const w = ink.width * scale;
    const h = ink.height * scale;
    context.drawImage(ink, (width - w) / 2, (height - h) / 2, w, h);
    const pixels = context.getImageData(0, 0, width, height).data;
    particles = [];
    size = Math.max(2, Math.round(width / 800));
    for (let y = 0; y < height; y += size) {
      for (let x = 0; x < width; x += size) {
        if (pixels[(y * width + x) * 4 + 3] > 90) {
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.random();
          particles.push(x, y, Math.cos(angle) * radius * width / 2, Math.sin(angle) * radius * height);
        }
      }
    }
    offsets = new Float32Array(particles.length);
    canvas.classList.add("is-ready");
    draw(context);
  }

  surface.addEventListener("pointerdown", move);
  surface.addEventListener("pointerup", release);
  surface.addEventListener("pointermove", move);
  surface.addEventListener("pointerleave", leave);
  surface.addEventListener("pointercancel", leave);
  const observer = new ResizeObserver(sample);
  ink.onload = () => observer.observe(canvas);
  ink.src = "/damidu-signature.svg";
  const trigger = ScrollTrigger.create({
    trigger: footer,
    start: "top bottom",
    end: "top 5%",
    onUpdate: self => {
      progress = self.progress;
      draw(context);
    },
  });
  progress = trigger.progress;
  return () => {
    resetHover();
    surface.removeEventListener("pointerdown", move);
    surface.removeEventListener("pointerup", release);
    surface.removeEventListener("pointermove", move);
    surface.removeEventListener("pointerleave", leave);
    surface.removeEventListener("pointercancel", leave);
    ink.onload = null;
    observer.disconnect();
    trigger.kill();
    canvas.classList.remove("is-ready", "is-settled");
    footer.style.removeProperty("--ink");
  };
}
