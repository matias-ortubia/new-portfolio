import styles from "./richTags.module.css";

// Etiquetas para t.rich(): en los textos, <hl>…</hl> resalta con el color de
// acento y <tech>…</tech> marca tecnologías o áreas (color de stacks).
// Un texto sin etiquetas se ve normal.
export const richTags = {
  hl: (chunks: React.ReactNode) => (
    <strong className={styles.hl}>{chunks}</strong>
  ),
  tech: (chunks: React.ReactNode) => (
    <span className={styles.tech}>{chunks}</span>
  ),
};
