"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./ProjectGallery.module.css";

// Una captura con la proporción de su marco (ancho / alto).
export type Slide = { src: string; ratio: number };

type Props = {
  slides: Slide[];
  alt: string;
  labels: { prev: string; next: string; expand: string; close: string };
};

// Distancia (px) que hay que arrastrar con el mouse para pasar de captura.
const DRAG_THRESHOLD = 40;
// Por debajo de esta distancia (px) un arrastre se considera un simple clic.
const CLICK_TOLERANCE = 5;
// Distancia (px) para pasar de captura deslizando en el visor ampliado.
const SWIPE_THRESHOLD = 50;

// Carrusel de capturas con visor a pantalla completa. Cada captura tiene su
// propio marco, así que se pueden mezclar vistas de escritorio y de celular.
// Se avanza con las flechas, las miniaturas, el teclado (← →), deslizando con
// el dedo o arrastrando con el mouse; un clic (o Enter) amplía la captura.
export default function ProjectGallery({ slides, alt, labels }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ x: number; index: number } | null>(null);
  const moved = useRef(false);
  const swipe = useRef<{ x: number } | null>(null);
  const settle = useRef<number>(undefined);
  const [current, setCurrent] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  // Proporción real de cada imagen (se mide al cargar en el visor), para que
  // el marco coincida exacto con lo que se ve y todo lo de afuera cierre.
  const [natural, setNatural] = useState<Record<string, number>>({});

  const last = slides.length - 1;
  const clamp = (index: number) => Math.min(Math.max(index, 0), last);

  const goTo = (index: number, instant = false) => {
    const track = trackRef.current;
    if (!track) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    track.scrollTo({
      left: clamp(index) * track.clientWidth,
      behavior: instant || reduceMotion ? "auto" : "smooth",
    });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setCurrent(Math.round(track.scrollLeft / track.clientWidth));
  };

  const openViewer = (index: number) => {
    setViewer(index);
    viewerRef.current?.showModal();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(current + 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      openViewer(current);
    }
  };

  // ---- Arrastre con mouse (en pantallas táctiles el scroll nativo ya hace de swipe)
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    moved.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const track = event.currentTarget;
    window.clearTimeout(settle.current);
    drag.current = {
      x: event.clientX,
      index: Math.round(track.scrollLeft / track.clientWidth),
    };
    track.setPointerCapture(event.pointerId);
    track.dataset.dragging = "true";
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state) return;
    const track = event.currentTarget;
    const dx = event.clientX - state.x;
    if (Math.abs(dx) > CLICK_TOLERANCE) moved.current = true;
    track.scrollLeft = state.index * track.clientWidth - dx;
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state) return;
    drag.current = null;
    const track = event.currentTarget;
    const dx = event.clientX - state.x;
    const step = dx <= -DRAG_THRESHOLD ? 1 : dx >= DRAG_THRESHOLD ? -1 : 0;
    const target = clamp(state.index + step);

    // Los imanes de posición siguen apagados hasta que termina la animación;
    // si se reactivaran ya, el carrusel saltaría atrás antes de avanzar.
    track.dataset.dragging = "settling";
    const done = () => {
      if (track.dataset.dragging === "settling") delete track.dataset.dragging;
    };
    goTo(target);
    if (Math.abs(track.scrollLeft - target * track.clientWidth) < 1) {
      done();
    } else {
      track.addEventListener("scrollend", done, { once: true });
      settle.current = window.setTimeout(done, 700);
    }
  };

  // Un clic (no un arrastre) amplía la captura.
  const onClick = () => {
    if (!moved.current) openViewer(current);
  };

  // ---- Visor ampliado
  const stepViewer = (delta: number) =>
    setViewer((index) => (index === null ? index : clamp(index + delta)));

  const onViewerClose = () => {
    if (viewer !== null) {
      setCurrent(viewer);
      goTo(viewer, true);
    }
    setViewer(null);
  };

  const onViewerKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepViewer(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepViewer(1);
    }
  };

  const onStageDown = (event: React.PointerEvent) => {
    moved.current = false;
    swipe.current = { x: event.clientX };
  };

  const onStageUp = (event: React.PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > CLICK_TOLERANCE) moved.current = true;
    if (dx <= -SWIPE_THRESHOLD) stepViewer(1);
    else if (dx >= SWIPE_THRESHOLD) stepViewer(-1);
  };

  // Un clic en cualquier parte vacía del visor (no sobre la imagen ni los
  // botones) lo cierra.
  const onBackdropClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) viewerRef.current?.close();
  };

  // Un clic en el fondo (no sobre la imagen) cierra el visor.
  const onStageClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget && !moved.current) {
      viewerRef.current?.close();
    }
  };

  return (
    <div className={styles.gallery}>
      <div
        ref={trackRef}
        className={styles.track}
        role="group"
        aria-roledescription="carousel"
        aria-label={alt}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClick={onClick}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.src}
            className={styles.slide}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} / ${slides.length}`}
          >
            <div
              className={styles.shot}
              style={{ "--ratio": slide.ratio } as React.CSSProperties}
            >
              <Image
                src={slide.src}
                alt={alt}
                width={Math.round(slide.ratio * 1000)}
                height={1000}
                sizes="(min-width: 768px) 672px, 100vw"
                draggable={false}
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className={styles.expand}
        onClick={() => openViewer(current)}
        aria-label={labels.expand}
        aria-haspopup="dialog"
      >
        [+]
      </button>

      {slides.length > 1 ? (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => goTo(current - 1)}
            disabled={current === 0}
            aria-label={labels.prev}
          >
            [&lt;]
          </button>
          <ul className={styles.thumbs}>
            {slides.map((slide, index) => (
              <li key={slide.src}>
                <button
                  type="button"
                  className={styles.thumb}
                  style={{ aspectRatio: slide.ratio }}
                  aria-current={index === current}
                  aria-label={`${index + 1} / ${slides.length}`}
                  onClick={() => goTo(index)}
                >
                  <Image
                    src={slide.src}
                    alt=""
                    width={Math.round(slide.ratio * 100)}
                    height={100}
                    draggable={false}
                  />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => goTo(current + 1)}
            disabled={current === last}
            aria-label={labels.next}
          >
            [&gt;]
          </button>
        </div>
      ) : null}

      {/* Visor a pantalla completa. */}
      <dialog
        ref={viewerRef}
        className={styles.viewer}
        aria-label={alt}
        onClose={onViewerClose}
        onKeyDown={onViewerKeyDown}
        onClick={onBackdropClick}
      >
        {viewer !== null ? (
          <>
            <header className={styles.viewerBar} onClick={onBackdropClick}>
              <span>
                {viewer + 1} / {slides.length}
              </span>
              <button
                type="button"
                className={styles.viewerClose}
                onClick={() => viewerRef.current?.close()}
                aria-label={labels.close}
              >
                [x]
              </button>
            </header>
            <div
              className={styles.viewerStage}
              onPointerDown={onStageDown}
              onPointerUp={onStageUp}
              onClick={onStageClick}
            >
              <div
                className={styles.viewerShot}
                style={
                  {
                    "--ratio":
                      natural[slides[viewer].src] ?? slides[viewer].ratio,
                  } as React.CSSProperties
                }
              >
                <Image
                  key={slides[viewer].src}
                  src={slides[viewer].src}
                  alt={alt}
                  fill
                  sizes="100vw"
                  quality={85}
                  draggable={false}
                  className={styles.viewerImage}
                  onLoad={(event) => {
                    const { naturalWidth, naturalHeight } = event.currentTarget;
                    const src = slides[viewer].src;
                    if (naturalWidth && naturalHeight) {
                      setNatural((prev) =>
                        prev[src]
                          ? prev
                          : { ...prev, [src]: naturalWidth / naturalHeight },
                      );
                    }
                  }}
                />
              </div>
              {slides.length > 1 ? (
                <>
                  <button
                    type="button"
                    className={`${styles.viewerArrow} ${styles.viewerPrev}`}
                    onClick={() => stepViewer(-1)}
                    disabled={viewer === 0}
                    aria-label={labels.prev}
                  >
                    [&lt;]
                  </button>
                  <button
                    type="button"
                    className={`${styles.viewerArrow} ${styles.viewerNext}`}
                    onClick={() => stepViewer(1)}
                    disabled={viewer === last}
                    aria-label={labels.next}
                  >
                    [&gt;]
                  </button>
                </>
              ) : null}
            </div>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
