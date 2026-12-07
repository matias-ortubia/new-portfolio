import { getTranslations } from "next-intl/server";
import Panel from "@/components/panel/Panel";
import Reveal from "@/components/motion/Reveal";
import { projects } from "@/data/projects";
import ProjectCard from "./ProjectCard";
import styles from "./sections.module.css";

export default async function Projects() {
  const t = await getTranslations("projects");
  const labels = {
    repo: t("repo"),
    demo: t("demo"),
    screenshot: t("screenshot"),
  };
  const [featured, ...rest] = projects;

  return (
    <Panel id="projects" title={t("title")} kana={t("kana")} spy>
      <Reveal>
        <div className={styles.projects}>
          <ProjectCard
            project={featured}
            description={t(`items.${featured.slug}`)}
            labels={labels}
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
                />
              ))}
            </div>
          ) : null}
        </div>
      </Reveal>
    </Panel>
  );
}
