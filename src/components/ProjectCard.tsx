import { MouseEvent, useRef, useId } from "react";
import type { IconType } from "react-icons";
import { FaCube, FaDatabase, FaGamepad, FaJava, FaUsers, FaProjectDiagram } from "react-icons/fa";
import {
  SiCss, SiElectron, SiExpo, SiExpress, SiFigma, SiGradle, SiHtml5,
  SiJavascript, SiJunit5, SiMongodb, SiMysql, SiNextdotjs, SiNodedotjs,
  SiReact, SiTailwindcss, SiVite,
} from "react-icons/si";
import { MdArrowOutward } from "react-icons/md";
import { WorkItem } from "../util/Data";
import "./styles/ProjectCard.css";

const toolIcons: Record<string, [IconType, string]> = {
  React: [SiReact, "#61dafb"],
  "Node.js": [SiNodedotjs, "#83cd66"],
  Express: [SiExpress, "#fff"],
  MongoDB: [SiMongodb, "#55ca70"],
  ViteJS: [SiVite, "#b28aff"],
  JavaScript: [SiJavascript, "#f7df1e"],
  "Next.js": [SiNextdotjs, "#fff"],
  Expo: [SiExpo, "#fff"],
  Figma: [SiFigma, "#bb96ff"],
  "User Research": [FaUsers, "#c2a4ff"],
  Prototyping: [FaProjectDiagram, "#c2a4ff"],
  "Tailwind CSS": [SiTailwindcss, "#38bdf8"],
  Java: [FaJava, "#ff9470"],
  "Java 21": [FaJava, "#ff9470"],
  MySQL: [SiMysql, "#66bde9"],
  JDBC: [FaDatabase, "#c2a4ff"],
  Electron: [SiElectron, "#9feaf9"],
  HTML: [SiHtml5, "#ff7955"],
  CSS: [SiCss, "#b88aff"],
  libGDX: [FaGamepad, "#ff7878"],
  LWJGL3: [FaCube, "#87caff"],
  Gradle: [SiGradle, "#80ded5"],
  "JUnit 5": [SiJunit5, "#63cd90"],
};

type ProjectCardProps = {
  project: WorkItem;
  index: number;
  hidden?: boolean;
  withDetails?: boolean;
};

// Track the pointer so the card's spotlight glow follows it
const handleMove = (e: MouseEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

const ProjectCard = ({ project, index, hidden, withDetails }: ProjectCardProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const tools = project.tools
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const tags = (
    <ul className="pcard-tags" aria-label="Tools and features">
      {tools.map((tool) => {
        const [Icon, color] = toolIcons[tool] ?? [];
        return (
          <li key={tool}>
            {withDetails && Icon && <Icon size={16} color={color} aria-hidden="true" />}
            {tool}
          </li>
        );
      })}
    </ul>
  );
  const number = String(index + 1).padStart(2, "0");

  const Wrapper = !withDetails && project.link ? "a" : "div";
  const linkProps = !withDetails && project.link
    ? {
        href: project.link,
        target: "_blank",
        rel: "noopener noreferrer",
        tabIndex: hidden ? -1 : undefined,
      }
    : {};

  return (
    <article
      className="pcard"
      onMouseMove={handleMove}
      aria-hidden={hidden || undefined}
    >
      <Wrapper className="pcard-link" data-cursor="disable" {...linkProps}>
        <div className="pcard-media">
          <img
            src={project.image}
            alt={project.alt || project.title}
            width={project.width}
            height={project.height}
            loading="lazy"
            decoding="async"
          />
          <span className="pcard-badge">{project.category}</span>
          <span className="pcard-num">{number}</span>
        </div>

        <div className="pcard-body">
          <h3 className="pcard-title">{project.title}</h3>
          {!withDetails && tags}
        </div>

        {(withDetails || project.link) && (
          <div className="pcard-footer">
            <span>{withDetails ? "View details" : "View project"}</span>
            <span className="pcard-arrow" aria-hidden="true">
              <MdArrowOutward />
            </span>
          </div>
        )}
        {withDetails && (
          <button
            type="button"
            className="pcard-trigger"
            aria-label={`View details for ${project.title}`}
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          />
        )}
      </Wrapper>
      {withDetails && (
        <dialog
          ref={dialog}
          className="project-dialog"
          aria-labelledby={titleId}
          onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current?.close();
          }}
        >
          <div className="project-panel">
            <button
              className="project-close"
              type="button"
              aria-label="Close project details"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
            <img src={project.image} alt={project.alt || project.title} loading="lazy" />
            <div className="project-info">
              <span>{project.category}</span>
              <h2 id={titleId}>{project.title}</h2>
              <p className="pcard-description">{project.description}</p>
              <h3>Technologies & tools</h3>
              {tags}
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer">
                  View project <MdArrowOutward aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </dialog>
      )}
    </article>
  );
};

export default ProjectCard;
