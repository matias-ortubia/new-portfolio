import type { ReactNode } from "react";
import styles from "./Shell.module.css";

// Una sola columna en mobile (barra superior + inferior); en desktop se suma
// una columna lateral sticky. El contenido es el mismo en ambos casos.
export default function Shell({
  sidebar,
  mobileTop,
  mobileBottom,
  children,
}: {
  sidebar: ReactNode;
  mobileTop: ReactNode;
  mobileBottom: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.shell}>
      {mobileTop}
      <aside className={styles.sidebar}>{sidebar}</aside>
      <main className={styles.main}>{children}</main>
      {mobileBottom}
    </div>
  );
}
