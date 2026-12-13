"use client";

import styles from "./ProjectImageTrigger.module.css";

type Props = {
  // id del <dialog> de ProjectDetails que se abre al tocar la imagen.
  dialogId: string;
  label: string;
  className?: string;
  children: React.ReactNode;
};

// La imagen de la card como botón que abre el detalle del proyecto. Ya hay un
// botón "ver detalles" para teclado y lectores de pantalla, así que este queda
// fuera del orden de Tab para no duplicar la parada.
export default function ProjectImageTrigger({
  dialogId,
  label,
  className,
  children,
}: Props) {
  const open = () => {
    const dialog = document.getElementById(dialogId);
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
  };

  return (
    <button
      type="button"
      className={`${styles.trigger} ${className ?? ""}`}
      onClick={open}
      aria-haspopup="dialog"
      aria-label={label}
      tabIndex={-1}
    >
      {children}
    </button>
  );
}
