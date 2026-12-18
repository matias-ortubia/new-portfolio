"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { copyText } from "@/lib/copyText";
import {
  CheckIcon,
  CopyIcon,
  FacebookIcon,
  LinkedInIcon,
  MailIcon,
  ShareIcon,
  TelegramIcon,
  WhatsAppIcon,
  XIcon,
} from "./ShareIcons";
import styles from "./ShareButton.module.css";

type Props = {
  // "control": se ve como los controles del panel lateral.
  // "link": se ve como los links de la sección de contacto.
  variant?: "control" | "link";
};

const encode = encodeURIComponent;

// Botón que abre una ventana para compartir el portfolio: copiar el link,
// las redes más comunes y, en celulares, el menú de compartir del sistema
// (desde ahí se llega a Instagram, Messenger y el resto de las apps).
export default function ShareButton({ variant = "control" }: Props) {
  const t = useTranslations("share");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [url, setUrl] = useState("");
  const [canShare, setCanShare] = useState(false);
  const [touch, setTouch] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const open = () => {
    setUrl(`${window.location.origin}${window.location.pathname}`);
    setCanShare(typeof navigator.share === "function");
    // Celular o tablet: el menú de compartir del sistema trae Instagram, Messenger, etc. En una computadora trae lo que tenga instalado el sistema.
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    setCopied(false);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  const text = t("text");

  const links = [
    {
      id: "whatsapp",
      label: "WhatsApp",
      icon: <WhatsAppIcon className={styles.icon} />,
      href: `https://wa.me/?text=${encode(`${text} ${url}`)}`,
    },
    {
      id: "x",
      label: "X",
      icon: <XIcon className={styles.icon} />,
      href: `https://x.com/intent/post?text=${encode(text)}&url=${encode(url)}`,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      icon: <LinkedInIcon className={styles.icon} />,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encode(url)}`,
    },
    {
      id: "telegram",
      label: "Telegram",
      icon: <TelegramIcon className={styles.icon} />,
      href: `https://t.me/share/url?url=${encode(url)}&text=${encode(text)}`,
    },
    {
      id: "facebook",
      label: "Facebook",
      icon: <FacebookIcon className={styles.icon} />,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encode(url)}`,
    },
    {
      id: "email",
      label: t("email"),
      icon: <MailIcon className={styles.icon} />,
      href: `mailto:?subject=${encode(text)}&body=${encode(url)}`,
      external: false,
    },
  ];

  const onCopy = async () => {
    if (!(await copyText(url))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };

  const onNativeShare = async () => {
    try {
      await navigator.share({ title: text, url });
    } catch {
      // El usuario canceló el menú del sistema: no hay nada que hacer.
    }
  };

  return (
    <>
      <button
        type="button"
        className={variant === "link" ? styles.triggerLink : styles.trigger}
        aria-haspopup="dialog"
        onClick={open}
      >
        {variant === "link" ? (
          <>
            {t("button")} <ShareIcon className={styles.triggerIcon} />
          </>
        ) : (
          <>
            <span className={styles.value}>
              <ShareIcon className={styles.triggerIcon} />
            </span>{" "}
            {t("button")}
          </>
        )}
      </button>

      <dialog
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
            {t("title")}
          </h3>
          <div className={styles.barActions}>
            <span className={styles.hint} aria-hidden="true">
              {t("closeHint")}
            </span>
            <button
              type="button"
              className={styles.close}
              onClick={close}
              aria-label={t("close")}
            >
              [x]
            </button>
          </div>
        </header>

        <div className={styles.body}>
          <div className={styles.linkBox}>
            <span className={styles.url}>
              {url.replace(/^https?:\/\//, "")}
            </span>
            <button
              type="button"
              className={`${styles.copy} ${copied ? styles.copied : ""}`}
              onClick={onCopy}
            >
              {copied ? (
                <CheckIcon className={styles.copyIcon} />
              ) : (
                <CopyIcon className={styles.copyIcon} />
              )}
              {copied ? t("copied") : t("copyLink")}
            </button>
            <span role="status" className={styles.sr}>
              {copied ? t("copied") : ""}
            </span>
          </div>

          <ul className={styles.grid}>
            {links.map((link) => (
              <li key={link.id}>
                <a
                  className={`${styles.tile} ${styles[link.id]}`}
                  href={link.href}
                  {...(link.external === false
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <span className={styles.circle}>{link.icon}</span>
                  <span className={styles.label}>{link.label}</span>
                </a>
              </li>
            ))}
          </ul>

          {canShare ? (
            <div className={styles.native}>
              <button
                type="button"
                className={styles.nativeButton}
                onClick={onNativeShare}
              >
                <ShareIcon className={styles.copyIcon} />
                {t("more")}
              </button>
              <p className={styles.note}>
                {touch ? t("moreHint") : t("moreHintDesktop")}
              </p>
            </div>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
