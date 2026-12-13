"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import styles from "./ProjectDetails.module.css";

export type DetailSection = { title?: string; text: string };

export type DetailLabels = {
  open: string;
  close: string;
  hint: string;
  repo: string;
  demo: string;
  screenshotAlt: string;
};

type ProjectDetailsProps = {
  // id del <dialog>: permite abrirlo desde afuera (la imagen de la card).
  dialogId: string;
  name: string;
  stack: string[];
  sections: DetailSection[];
  images: string[];
  tall: boolean;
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
  images,
  tall,
  repo,
  demo,
  labels,
}: ProjectDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [current, setCurrent] = useState(0);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();
  const shot = images[current];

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
          {shot ? (
            <div className={styles.gallery}>
              <div className={`${styles.shot} ${tall ? styles.shotTall : ""}`}>
                <Image
                  key={shot}
                  src={shot}
                  alt={labels.screenshotAlt}
                  width={tall ? 540 : 960}
                  height={tall ? 960 : 540}
                  sizes={tall ? "260px" : "(min-width: 768px) 672px, 100vw"}
                />
              </div>
              {images.length > 1 ? (
                <ul className={styles.thumbs}>
                  {images.map((src, index) => (
                    <li key={src}>
                      <button
                        type="button"
                        className={`${styles.thumb} ${tall ? styles.thumbTall : ""}`}
                        aria-current={index === current}
                        aria-label={`${index + 1} / ${images.length}`}
                        onClick={() => setCurrent(index)}
                      >
                        <Image src={src} alt="" width={160} height={90} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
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
