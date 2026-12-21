import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { createRig } from "./ayubowanRig";

const greetingMs = 4080;
const restMs = 5000;

export default function Greeting({ ready }: { ready: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const replay = useRef(() => {});
  useEffect(() => {
    const view = canvas.current;
    if (!view || !ready) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas: view,
        antialias: true,
        alpha: true,
      });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene();
    let loaded = false;
    let disposed = false;
    const portrait = new T.TextureLoader().load("/images/ayubowan.webp", () => {
      if (disposed) return;
      loaded = true;
      sync();
    });
    portrait.colorSpace = T.SRGBColorSpace;
    const { root, pose } = createRig(portrait);
    const camera = new T.OrthographicCamera(-1.65, 1.65, 3.56, -2.94, 0.1, 30);
    camera.position.z = 12;
    const key = new T.DirectionalLight(0xfff4e8, 2.06);
    key.position.set(-3, 5, 4);
    const rim = new T.DirectionalLight(0xd7caff, 3);
    rim.position.set(3, 4, -3);
    scene.add(root, key, rim, new T.HemisphereLight(0xfffaff, 0xffdfdb, 1.66));
    const resize = new ResizeObserver(() => {
      if (view.clientWidth)
        renderer.setSize(view.clientWidth, view.clientHeight, false);
    });
    resize.observe(view);
    let visible = false;
    let start = 0;
    let frame = 0;
    const draw = () => {
      const now = performance.now();
      if (now - start >= greetingMs + restMs) start = now;
      pose((now - start) / 1000, now / 1000);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      setActive(loaded && !motion.matches);
      if (loaded && visible && !motion.matches) draw();
    };
    replay.current = () => {
      const now = performance.now();
      if (now < start || now - start >= greetingMs) start = now;
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !visible) start = performance.now() + 850;
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(view);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      disposed = true;
      portrait.dispose();
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", sync);
      root.traverse((part) => {
        if (part instanceof T.Mesh) {
          part.geometry.dispose();
          part.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [ready]);
  return (
    <button
      type="button"
      className="landing-greeting"
      disabled={!active}
      aria-label="Damidu greeting you with Ayubowan"
      onClick={() => replay.current()}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") replay.current();
      }}
    >
      {!active && (
        <img src="/images/ayubowan.webp" alt="" width={893} height={1761} />
      )}
      <canvas ref={canvas} hidden={!active} />
    </button>
  );
}
