import { getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import CardScrollSpy from "@/components/panel/CardScrollSpy";
import Reveal from "@/components/motion/Reveal";
import { projects, type Project } from "@/data/projects";
import type { DetailSection } from "./projectDetails/ProjectDetails";
import ProjectCard from "./ProjectCard";
import styles from "./sections.module.css";

export default async function Projects() {
  const t = await getTranslations("projects");
  const labels = {
    repo: t("repo"),
    demo: t("demo"),
    screenshot: t("screenshot"),
  };
  const common = {
    open: t("open"),
    close: t("close"),
    hint: t("closeHint"),
    prev: t("prev"),
    next: t("next"),
    expand: t("expand"),
  };

  // Solo los proyectos con texto en messages (projects.details.<slug>) tienen
  // botón de detalles.
  const detailsFor = (project: Project) => {
    const key = `details.${project.slug}`;
    if (!t.has(key)) return undefined;
    return {
      sections: t.raw(key) as DetailSection[],
      labels: {
        ...common,
        repo: labels.repo,
        demo: labels.demo,
        screenshotAlt: t("screenshotAlt", { name: project.name }),
      },
    };
  };

  const [featured, ...rest] = projects;

  return (
    <Panel id="projects" title={t("title")} spy>
      <CardScrollSpy />
      <Reveal>
        <div className={styles.projects}>
          <ProjectCard
            project={featured}
            description={t(`items.${featured.slug}`)}
            labels={labels}
            details={detailsFor(featured)}
            featured
          />
          {rest.length > 0 ? (
            <div className={styles.restGrid}>
              {rest.map((project) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  description={t(`items.${project.slug}`)}
                  labels={labels}
                  details={detailsFor(project)}
                />
              ))}
            </div>
          ) : null}
        </div>
      </Reveal>
    </Panel>
  );
}
