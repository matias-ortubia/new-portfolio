"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/copyText";
import styles from "./CopyEmail.module.css";

type Props = {
  address: string;
  labels: { copy: string; copied: string };
  floating?: boolean;
};

export default function CopyEmail({
  address,
  labels,
  floating = false,
}: Props) {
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
      className={`${styles.button} ${floating ? "" : styles.reserve}`}
      onClick={onClick}
      aria-label={`${labels.copy}: ${address}`}
    >
      <span aria-hidden="true" className={copied ? styles.hidden : undefined}>
        [{labels.copy}]
      </span>
      <span
        aria-hidden="true"
        className={`${floating ? styles.floating : ""} ${copied ? "" : styles.hidden}`}
      >
        [{labels.copied}]
      </span>
      <span role="status" className={styles.sr}>
        {copied ? labels.copied : ""}
      </span>
    </button>
  );
}
