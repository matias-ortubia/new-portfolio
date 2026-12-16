"use client";

import styles from "./ProjectImageTrigger.module.css";

type Props = {
  // id del <dialog> de ProjectDetails que se abre al tocar la imagen.
  dialogId: string;
  label: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

export default function ProjectImageTrigger({
  dialogId,
  label,
  className,
  style,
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
      style={style}
      onClick={open}
      aria-haspopup="dialog"
      aria-label={label}
      tabIndex={-1}
    >
      {children}
    </button>
  );
}
