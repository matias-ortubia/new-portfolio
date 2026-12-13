import Image from "next/image";
import Panel from "@/components/panel/Panel";
import type { Project } from "@/data/projects";
import ProjectDetails, {
  type DetailLabels,
  type DetailSection,
} from "./projectDetails/ProjectDetails";
import ProjectImageTrigger from "./projectImageTrigger/ProjectImageTrigger";
import styles from "./sections.module.css";

type ProjectCardProps = {
  project: Project;
  description: string;
  featured?: boolean;
  labels: { repo: string; demo: string; screenshot: string };
  // Si no hay detalles para el proyecto, no se muestra el botón.
  details?: { sections: DetailSection[]; labels: DetailLabels };
};

// Siempre visible: no hace falta hover ni click para ver de qué trata.
export default function ProjectCard({
  project,
  description,
  featured = false,
  labels,
  details,
}: ProjectCardProps) {
  const tall = project.shape === "tall";
  const dialogId = `details-${project.slug}`;
  const shotClass = `${styles.shot} ${tall ? styles.shotTall : ""}`;

  const shot = project.image ? (
    <Image
      src={project.image}
      alt=""
      width={tall ? 540 : 960}
      height={tall ? 960 : 540}
      sizes={tall ? "240px" : "(min-width: 1024px) 420px, 100vw"}
    />
  ) : (
    <span>{labels.screenshot}</span>
  );

  return (
    <Panel
      title={project.name}
      titleTag="h3"
      interactive
      className={`${styles.card} ${featured ? styles.featured : ""}`}
    >
      {details ? (
        <ProjectImageTrigger
          dialogId={dialogId}
          label={details.labels.open}
          className={shotClass}
        >
          {shot}
        </ProjectImageTrigger>
      ) : (
        <div className={shotClass}>{shot}</div>
      )}
      <div>
        <p>{description}</p>
        <p className={styles.stack}>{project.stack.join(" · ")}</p>
        {project.repo || project.demo || details ? (
          <div className={styles.cardLinks}>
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
            {details ? (
              <ProjectDetails
                dialogId={dialogId}
                name={project.name}
                stack={project.stack}
                sections={details.sections}
                images={
                  project.image
                    ? [project.image, ...(project.gallery ?? [])]
                    : (project.gallery ?? [])
                }
                tall={tall}
                repo={project.repo}
                demo={project.demo}
                labels={details.labels}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
