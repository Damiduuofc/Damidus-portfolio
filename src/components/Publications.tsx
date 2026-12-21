import { useEffect, useRef, useState, type PointerEvent } from "react";
import "./styles/Publications.css";
import { publicationsData, type PublicationItem } from "../util/publicationData";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLoading } from "../context/LoadingProvider";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MdAdd, MdArrowForward, MdArrowOutward, MdCheck, MdClose, MdContentCopy, MdOutlineZoomOutMap } from "react-icons/md";
import PhotoViewer, { ViewerPhoto } from "./PhotoViewer";

// "International Research Conference ... (NPAIRC)" -> "NPAIRC"
const venueShort = (name: string) => name.match(/\(([^)]+)\)/)?.[1] ?? name;

interface PaperDialogProps {
  paper: PublicationItem;
  onCopy: () => void;
  citationLabel: string;
}

const PaperDialog = ({ paper, onCopy, citationLabel }: PaperDialogProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ id: number; y: number; time: number } | null>(null);
  const settling = useRef<Animation | null>(null);

  const startDrag = (event: PointerEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (!event.isPrimary || event.button !== 0 || settling.current || target.closest("button, a")) return;
    const reading = target.closest(".paper-reading");
    if (reading && (reading.scrollTop > 0 || event.pointerType === "mouse")) return;
    drag.current = { id: event.pointerId, y: event.clientY, time: event.timeStamp };
  };

  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    const start = drag.current;
    if (!start || start.id !== event.pointerId || !dialog.current) return;
    const distance = event.clientY - start.y;
    if (!event.currentTarget.hasPointerCapture(start.id)) {
      if (distance < -6) drag.current = null;
      if (distance < 6) return;
      event.currentTarget.setPointerCapture(start.id);
    }
    dialog.current.style.translate = `0 ${Math.max(0, distance)}px`;
  };

  const finishDrag = (event: PointerEvent<HTMLElement>) => {
    const sheet = dialog.current;
    const start = drag.current;
    if (!sheet || !start || start.id !== event.pointerId) return;
    drag.current = null;
    if (!sheet.style.translate) return;
    const distance = event.clientY - start.y;
    const speed = distance / Math.max(1, event.timeStamp - start.time);
    const dismiss = event.type === "pointerup" &&
      (distance > sheet.offsetHeight * 0.25 || (distance > 48 && speed > 0.65));
    const from = sheet.style.translate;
    sheet.style.translate = "";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (dismiss) sheet.close();
      return;
    }
    const animation = sheet.animate(
      [{ translate: from }, { translate: dismiss ? "0 100%" : "0 0" }],
      { duration: 190, easing: "ease-out" },
    );
    settling.current = animation;
    animation.onfinish = () => {
      settling.current = null;
      if (dismiss) sheet.close();
    };
  };

  const titleId = `${paper.id}-dialog-title`;

  return (
    <>
      <button
        className="pub-details-toggle"
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        data-cursor="disable"
      >
        Explore the research <MdArrowOutward aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        className="paper-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={(event) => {
          drag.current = null;
          settling.current?.cancel();
          settling.current = null;
          event.currentTarget.style.translate = "";
          event.currentTarget.querySelector(".paper-reading")?.scrollTo(0, 0);
          event.currentTarget.querySelectorAll("details").forEach((item) => item.open = false);
        }}
      >
        <article
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
        >
          <header>
            {venueShort(paper.conferenceName)} · {paper.publicationDate}
            <button type="button" aria-label="Close research" onClick={() => dialog.current?.close()}>
              <MdClose />
            </button>
          </header>
          <div
            className="paper-reading"
            onScroll={({ currentTarget }) => {
              currentTarget.classList.toggle("is-scrolled", currentTarget.scrollTop > 0);
            }}
          >
            <h3 id={titleId}>{paper.shortTitle ?? paper.title}</h3>
            <p>{paper.summary ?? paper.overview}</p>
            <details>
              <summary>Research highlights</summary>
              {paper.highlights.map(({ title, description }) => (
                <p key={title}><strong>{title}</strong>{description}</p>
              ))}
            </details>
            <details>
              <summary>Abstract</summary>
              <p>{paper.abstract}</p>
              <p>{paper.keywords.join(" · ")}</p>
            </details>
            <details>
              <summary>Authors &amp; publication</summary>
              <p><strong>{paper.title}</strong>{paper.authors.map(({ name }) => name).join(", ")}</p>
              <p>{paper.institution}, {paper.country}</p>
              <p>{paper.conferenceName}<br />{paper.paperId}</p>
              {paper.doiLink && <a href={paper.doiLink}>DOI</a>}
              {paper.pdfLink && <a href={paper.pdfLink}>PDF</a>}
            </details>
            <footer>
              <button type="button" onClick={onCopy} aria-live="polite">
                <MdContentCopy /> {citationLabel}
              </button>
              <a href={`mailto:${paper.contactEmail}?subject=${encodeURIComponent(`Inquiry: ${paper.title}`)}`}>
                Contact author <MdArrowOutward />
              </a>
            </footer>
          </div>
        </article>
      </dialog>
    </>
  );
};

function ConferencePhotos({ photos, paused, onOpen }: {
  photos: ViewerPhoto[];
  paused: boolean;
  onOpen: (index: number) => void;
}) {
  const [mobile, setMobile] = useState(() => matchMedia("(max-width: 700px)").matches);
  useEffect(() => {
    const query = matchMedia("(max-width: 700px)");
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const grid = useRef<HTMLDivElement>(null);
  const { isLoading } = useLoading();
  useGSAP(() => {
    if (isLoading || mobile || !grid.current) return;
    const container = grid.current;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(container.querySelectorAll(".pub-photo"), {
        opacity: 0,
        y: 42,
        scale: 0.94,
        ease: "power2.out",
        duration: 1,
        stagger: 0.56,
        scrollTrigger: {
          trigger: container,
          start: "top 94%",
          end: "top 40%",
          scrub: 0.32,
        },
      });
    });
  }, { scope: grid, dependencies: [isLoading, mobile], revertOnUpdate: true });

  const [first, setFirst] = useState(0);
  const banner = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!mobile || paused || photos.length < 2 || !banner.current) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) {
        timer = window.setInterval(() => setFirst(i => (i + 1) % photos.length), 2000);
      }
    });
    observer.observe(banner.current);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [mobile, paused, photos.length]);

  return (
    <div className="pub-photos" ref={grid}>
      {(mobile ? photos.slice(0, 2) : photos).map((_, slot) => {
        const index = mobile ? (first + slot) % photos.length : slot;
        return (
          <button key={mobile ? `slide-${slot}` : photos[index].src} ref={slot === 0 ? banner : null}
            type="button" className="pub-photo" data-reveal={mobile ? "image" : undefined}
            onClick={() => onOpen(index)} data-cursor="disable"
            aria-label={`Open gallery of ${photos.length} photos: ${photos[index].caption}`}>
            {photos.map((photo, i) => (mobile || i === index) && (
              <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy"
                aria-hidden={i !== index} />
            ))}
            <span className="pub-photo-caption">
              {photos[index].caption}
              <MdOutlineZoomOutMap />
            </span>
          </button>
        );
      })}
    </div>
  );
}

const Publications = () => {
  const [expandedAbstract, setExpandedAbstract] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ photos: ViewerPhoto[]; index: number } | null>(null);

  const toggleAbstract = (id: string) => {
    setExpandedAbstract((prev) => (prev === id ? null : id));
  };

  const copyBibtex = async (id: string, bibtex: string) => {
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard unavailable (insecure context / denied): say so instead of doing nothing
      setCopyFailedId(id);
      setTimeout(() => setCopyFailedId(null), 3000);
    }
  };

  return (
    <section className="publications-section section-container" id="publications">
      <header className="pub-header" data-reveal="children">
        <h2>
          Research <span>& Publications</span>
        </h2>
        <p>
          Peer-reviewed work in artificial intelligence, edge computing, and
          automated surveillance for proactive security.
        </p>
      </header>

      <ol className="pub-list">
        {publicationsData.map((pub, index) => {
          const isOpen = expandedAbstract === pub.id;
          const year = pub.publicationDate.split(" ").pop();

          return (
            <li key={pub.id} className="pub-item">
              <aside className="pub-aside" data-reveal="up">
                <span className="pub-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="pub-year">{year}</span>
                <span className="pub-kind">{pub.status}</span>
                <span className="pub-venue-short">{venueShort(pub.conferenceName)}</span>
                {pub.paperId && <span className="pub-paper-id">Paper {pub.paperId}</span>}
              </aside>

              <div className="pub-body">
                <div className="pub-preview">
                  <span>{venueShort(pub.conferenceName)} · {year}</span>
                  <h3>{pub.shortTitle ?? pub.title}</h3>
                </div>
                <div className="pub-stats">
                  {pub.review && (
                    <>
                      <div><strong>{pub.review.identified}</strong>Records found</div>
                      <MdArrowForward aria-hidden="true" />
                      <div><strong>{pub.review.included}</strong>Studies included</div>
                    </>
                  )}
                </div>
                {pub.photos && pub.photos.length > 0 && (
                  <ConferencePhotos photos={pub.photos} paused={!!viewer}
                    onOpen={index => setViewer({ photos: pub.photos!, index })} />
                )}

                <PaperDialog
                  paper={pub}
                  onCopy={() => copyBibtex(pub.id, pub.bibtex)}
                  citationLabel={copiedId === pub.id ? "Copied" : copyFailedId === pub.id ? "Copy blocked" : "Copy citation"}
                />

                <div className="pub-details">
                  <h3 className="pub-title" data-reveal="up">{pub.title}</h3>

                  <p className="pub-authors" data-reveal="up">
                    {pub.authors.map((author, idx) => (
                      <span key={author.name}>
                        <span className={author.isMainAuthor ? "pub-author-me" : undefined}>
                          {author.name}
                        </span>
                        {idx < pub.authors.length - 1 && ", "}
                      </span>
                    ))}
                  </p>

                  <p className="pub-venue" data-reveal="up">
                    {pub.conferenceName} · {pub.publicationDate}
                    <br />
                    {pub.institution}, {pub.country}
                  </p>

                  <p className="pub-overview" data-reveal="up">{pub.overview}</p>

                  <dl className="pub-highlights" data-reveal="children">
                    {pub.highlights.map((highlight) => (
                      <div key={highlight.title} className="pub-highlight">
                        {highlight.metric && <dt>{highlight.metric}</dt>}
                        <dd>
                          <strong>{highlight.title}</strong>
                          {highlight.description}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <span className="sr-only" role="status">
                    {copiedId === pub.id
                      ? "Citation copied to clipboard"
                      : copyFailedId === pub.id
                        ? "Couldn't copy the citation. Your browser blocked clipboard access."
                        : ""}
                  </span>
                  <div className="pub-actions" data-reveal="up">
                    <button
                      type="button"
                      className={`pub-action ${isOpen ? "is-open" : ""}`}
                      onClick={() => toggleAbstract(pub.id)}
                      aria-expanded={isOpen}
                      aria-controls={`${pub.id}-abstract`}
                      data-cursor="disable"
                    >
                      Abstract <MdAdd className="pub-action-icon" />
                    </button>
                    <button
                      type="button"
                      className="pub-action"
                      onClick={() => copyBibtex(pub.id, pub.bibtex)}
                      data-cursor="disable"
                    >
                      {copiedId === pub.id ? (
                        <>
                          Copied <MdCheck className="pub-action-icon" />
                        </>
                      ) : copyFailedId === pub.id ? (
                        <>Copy blocked</>
                      ) : (
                        <>
                          Cite <MdContentCopy className="pub-action-icon" />
                        </>
                      )}
                    </button>
                    {pub.doiLink && (
                      <a className="pub-action" href={pub.doiLink} target="_blank" rel="noreferrer" data-cursor="disable">
                        DOI <MdArrowOutward className="pub-action-icon" />
                      </a>
                    )}
                    {pub.pdfLink && (
                      <a className="pub-action" href={pub.pdfLink} target="_blank" rel="noreferrer" data-cursor="disable">
                        PDF <MdArrowOutward className="pub-action-icon" />
                      </a>
                    )}
                    <a
                      className="pub-action"
                      href={`mailto:${pub.contactEmail}?subject=${encodeURIComponent(`Inquiry: ${pub.title}`)}`}
                      data-cursor="disable"
                    >
                      Contact author <MdArrowOutward className="pub-action-icon" />
                    </a>
                  </div>

                  <div
                    id={`${pub.id}-abstract`}
                    className={`pub-abstract ${isOpen ? "is-open" : ""}`}
                    onTransitionEnd={(e) => {
                      if (e.target === e.currentTarget) ScrollTrigger.refresh();
                    }}
                  >
                    <div className="pub-abstract-inner">
                      <p>{pub.abstract}</p>
                    </div>
                  </div>

                  <ul className="pub-keywords" data-reveal="up" aria-label="Keywords">
                    {pub.keywords.map((keyword) => (
                      <li key={keyword}>{keyword}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {viewer && (
        <PhotoViewer
          showThumbnails
          photos={viewer.photos}
          index={viewer.index}
          onClose={() => setViewer(null)}
          onIndexChange={(index) => setViewer({ ...viewer, index })}
        />
      )}
    </section>
  );
};

export default Publications;
