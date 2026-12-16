"use client";

import { useId, useRef } from "react";
import ProjectGallery, { type Slide } from "../projectGallery/ProjectGallery";
import styles from "./ProjectDetails.module.css";

export type DetailSection = { title?: string; text: string };

export type DetailLabels = {
  open: string;
  close: string;
  hint: string;
  repo: string;
  demo: string;
  screenshotAlt: string;
  prev: string;
  next: string;
  expand: string;
};

type ProjectDetailsProps = {
  // id del <dialog>: permite abrirlo desde afuera (la imagen de la card).
  dialogId: string;
  name: string;
  stack: string[];
  sections: DetailSection[];
  // Capturas con la proporción de cada una (pueden ser distintas).
  slides: Slide[];
  repo?: string;
  demo?: string;
  labels: DetailLabels;
};

// Botón "ver detalles" + ventana modal. Usa <dialog>: el navegador se encarga
// del foco, de Esc para cerrar y de bloquear lo que hay detrás.
export default function ProjectDetails({
  dialogId,
  name,
  stack,
  sections,
  slides,
  repo,
  demo,
  labels,
}: ProjectDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={open}
        aria-haspopup="dialog"
      >
        {labels.open} <span aria-hidden="true">+</span>
      </button>

      <dialog
        id={dialogId}
        ref={dialogRef}
        className={styles.window}
        aria-labelledby={titleId}
        // Un clic sobre el fondo oscurecido apunta al <dialog> en sí.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <header className={styles.bar}>
          <h3 id={titleId} className={styles.title}>
            {name}
          </h3>
          <div className={styles.barActions}>
            <span className={styles.hint} aria-hidden="true">
              {labels.hint}
            </span>
            <button
              type="button"
              className={styles.close}
              onClick={close}
              aria-label={labels.close}
            >
              [x]
            </button>
          </div>
        </header>

        <div className={styles.body}>
          {slides.length > 0 ? (
            <ProjectGallery
              slides={slides}
              alt={labels.screenshotAlt}
              labels={{
                prev: labels.prev,
                next: labels.next,
                expand: labels.expand,
                close: labels.close,
              }}
            />
          ) : null}

          {sections.map((section, index) => (
            <section key={index} className={styles.section}>
              {section.title ? (
                <h4 className={styles.sectionTitle}>{section.title}</h4>
              ) : null}
              <p>{section.text}</p>
            </section>
          ))}

          <p className={styles.stack}>{stack.join(" · ")}</p>
          {repo || demo ? (
            <div className={styles.links}>
              {repo ? (
                <a href={repo} target="_blank" rel="noopener noreferrer">
                  {labels.repo} <span aria-hidden="true">↗</span>
                </a>
              ) : null}
              {demo ? (
                <a href={demo} target="_blank" rel="noopener noreferrer">
                  {labels.demo} <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
