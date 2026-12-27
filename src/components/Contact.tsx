import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MdArrowOutward } from "react-icons/md";
import { useLoading } from "../context/LoadingProvider";
import { animateSignature } from "./utils/signature";
import "./styles/Contact.css";

gsap.registerPlugin(ScrollTrigger);

const socials = [
  ["GitHub", "https://github.com/Damiduuofc"],
  ["LinkedIn", "https://www.linkedin.com/in/damidu-abeysinghe/"],
  ["Instagram", "https://www.instagram.com/damiduuofc"],
];

const Contact = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const footer = useRef<HTMLElement>(null);
  const { isLoading } = useLoading();

  useGSAP(() => {
    if (isLoading) return;
    const media = gsap.matchMedia();
    const section = footer.current;
    const art = canvas.current;
    if (!section || !art) return;
    ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      toggleClass: { targets: document.body, className: "contact-entering" },
    });
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const gallery = document.querySelector(".hack-item:last-child .hack-gallery");
      const reveal = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "top top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      if (gallery) {
        reveal.to(gallery, {
          scale: 0.94, opacity: 0.1, transformOrigin: "center bottom", duration: 0.65,
        }, 0);
      }
      reveal.from(".contact-signature", {
        y: () => -window.innerHeight * 0.09, duration: 0.82,
      }, 0).from(".contact-details, .contact-credit", {
        y: 28, opacity: 0, stagger: 0.07, duration: 0.25,
      }, 0.68);
      return animateSignature(art, section);
    });
    return () => {
      media.revert();
      document.body.classList.remove("contact-entering");
    };
  }, { scope: footer, dependencies: [isLoading], revertOnUpdate: true });

  return (
    <footer ref={footer} id="contact" className="contact-section" aria-label="Contact">
      <h2 className="contact-invite">
        <a href="mailto:hi@damiduuofc.dev">Let’s build <span>something</span><MdArrowOutward aria-hidden="true" /></a>
      </h2>
      <div className="contact-signature" role="img" aria-label="Damiduuofc">
        <canvas ref={canvas} aria-hidden="true" />
        <div><i /></div>
        <span aria-hidden="true" />
      </div>
      <div className="contact-details">
        <a href="mailto:hi@damiduuofc.dev" data-cursor="disable">hi@damiduuofc.dev</a>
        <a href="tel:+94763801234" data-cursor="disable">+94 76 380 1234</a>
        <div className="contact-socials" role="group" aria-label="Social">
          {socials.map(([name, href]) => (
            <a key={name} href={href} target="_blank" rel="noreferrer" data-cursor="disable">
              {name} <MdArrowOutward aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
      <div className="contact-credit">
        <span>Designed and Developed by Damidu Abeysinghe</span>
        <span>© 2026 All rights reserved.</span>
      </div>
    </footer>
  );
};

export default Contact;
