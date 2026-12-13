"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CopyEmail.module.css";

type Props = {
  address: string;
  labels: { copy: string; copied: string };
};

// Copia con la API moderna y, si el navegador no la ofrece (por ejemplo en
// http), cae a un textarea temporal.
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export default function CopyEmail({ address, labels }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async () => {
    if (!(await copyText(address))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1000);
  };

  return (
    <button
      type="button"
      className={styles.button}
      onClick={onClick}
      aria-label={`${labels.copy}: ${address}`}
    >
      {/* Los dos textos ocupan la misma celda: el botón no cambia de ancho. */}
      <span aria-hidden="true" className={copied ? styles.hidden : undefined}>
        [{labels.copy}]
      </span>
      <span aria-hidden="true" className={copied ? undefined : styles.hidden}>
        [{labels.copied}]
      </span>
      <span role="status" className={styles.sr}>
        {copied ? labels.copied : ""}
      </span>
    </button>
  );
}
