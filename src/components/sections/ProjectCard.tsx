import Image from "next/image";
import Panel from "@/components/panel/Panel";
import type { Project } from "@/data/projects";
import styles from "./sections.module.css";

type ProjectCardProps = {
  project: Project;
  description: string;
  featured?: boolean;
  labels: { repo: string; demo: string; screenshot: string };
};

// Siempre visible: no hace falta hover ni click para ver de qué trata.
export default function ProjectCard({
  project,
  description,
  featured = false,
  labels,
}: ProjectCardProps) {
  return (
    <Panel
      title={project.name}
      titleTag="h3"
      interactive
      className={`${styles.card} ${featured ? styles.featured : ""}`}
    >
      <div className={styles.shot}>
        {project.image ? (
          <Image
            src={project.image}
            alt=""
            width={960}
            height={540}
            sizes="(min-width: 1024px) 420px, 100vw"
          />
        ) : (
          <span>{labels.screenshot}</span>
        )}
      </div>
      <div>
        <p>{description}</p>
        <p className={styles.stack}>{project.stack.join(" · ")}</p>
        {project.repo || project.demo ? (
          <p className={styles.cardLinks}>
            {project.repo ? (
              <a href={project.repo} target="_blank" rel="noopener noreferrer">
                {labels.repo} <span aria-hidden="true">↗</span>
              </a>
            ) : null}
            {project.demo ? (
              <a href={project.demo} target="_blank" rel="noopener noreferrer">
                {labels.demo} <span aria-hidden="true">↗</span>
              </a>
            ) : null}
          </p>
        ) : null}
      </div>
    </Panel>
  );
}
