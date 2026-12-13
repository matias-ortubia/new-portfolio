"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/copyText";
import styles from "./CopyEmail.module.css";

type Props = {
  address: string;
  labels: { copy: string; copied: string };
};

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
