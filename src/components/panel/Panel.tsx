import type { ReactNode } from "react";
import styles from "./Panel.module.css";

type PanelProps = {
  title: string;
  // Texto decorativo en japonés sobre el borde derecho. Vacío = no se muestra.
  kana?: string;
  id?: string;
  // Etiqueta del título. "p" para paneles que no son parte del esquema de
  // encabezados del documento (por ejemplo, los del sidebar).
  titleTag?: "h2" | "h3" | "p";
  // Panel de sección: el scroll-spy le prende el borde cuando está a la vista.
  spy?: boolean;
  defaultActive?: boolean;
  // Tarjetas: el borde se prende con hover o foco.
  interactive?: boolean;
  className?: string;
  children: ReactNode;
};

export default function Panel({
  title,
  kana,
  id,
  titleTag: Title = "h2",
  spy = false,
  defaultActive = false,
  interactive = false,
  className,
  children,
}: PanelProps) {
  const titleId = id ? `${id}-title` : undefined;

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      data-panel={spy ? "section" : undefined}
      data-active={defaultActive ? "true" : undefined}
      data-interactive={interactive ? "true" : undefined}
      className={`${styles.panel} ${className ?? ""}`}
    >
      <Title id={titleId} className={styles.title}>
        {title}
      </Title>
      {kana ? (
        <span className={styles.kana} lang="ja" aria-hidden="true">
          {kana}
        </span>
      ) : null}
      {children}
    </section>
  );
}
