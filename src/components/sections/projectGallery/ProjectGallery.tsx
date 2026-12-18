"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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
// Zoom máximo del visor y zoom al hacer doble toque.
const MAX_ZOOM = 5;
const DOUBLE_TAP_ZOOM = 2.5;
const DOUBLE_TAP_MS = 300;

type View = { s: number; x: number; y: number };
type Point = { x: number; y: number };
type Gesture =
  | { type: "swipe"; x: number; y: number }
  | { type: "pan"; x: number; y: number; view: View }
  | { type: "pinch"; dist: number; scale: number; anchor: Point };

// Aplica el zoom y el desplazamiento a la imagen del visor (sin re-render).
function applyView(
  stage: HTMLElement | null,
  shot: HTMLElement | null,
  view: View,
) {
  if (shot) {
    shot.style.transform =
      view.s === 1
        ? ""
        : `translate(${view.x}px, ${view.y}px) scale(${view.s})`;
  }
  if (stage) stage.dataset.zoomed = String(view.s > 1);
}

// Carrusel de capturas con visor a pantalla completa. Cada captura tiene su
// propio marco, así que se pueden mezclar vistas de escritorio y de celular.
// Se avanza con las flechas, las miniaturas, el teclado (← →), deslizando con
// el dedo o arrastrando con el mouse; un clic (o Enter) amplía la captura.
export default function ProjectGallery({ slides, alt, labels }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ x: number; index: number } | null>(null);
  const moved = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const shotRef = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ s: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const downOnStage = useRef(false);
  const lastTap = useRef({ time: 0, x: 0, y: 0 });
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

  // ---- Zoom del visor: pellizcar, arrastrar la imagen ampliada, doble toque
  // (o doble clic) y rueda del mouse. Con zoom 1, deslizar cambia de captura.
  const stageCenter = (): Point => {
    const rect = stageRef.current?.getBoundingClientRect();
    return rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : { x: 0, y: 0 };
  };

  // Mantiene la imagen dentro de lo visible: no se puede arrastrar más allá de
  // sus bordes, ni achicar de más.
  const clampView = () => {
    const v = view.current;
    const stage = stageRef.current;
    const shot = shotRef.current;
    v.s = Math.min(Math.max(v.s, 1), MAX_ZOOM);
    if (!stage || !shot || v.s === 1) {
      v.x = 0;
      v.y = 0;
      return;
    }
    const maxX = Math.max(0, (shot.offsetWidth * v.s - stage.clientWidth) / 2);
    const maxY = Math.max(
      0,
      (shot.offsetHeight * v.s - stage.clientHeight) / 2,
    );
    v.x = Math.min(Math.max(v.x, -maxX), maxX);
    v.y = Math.min(Math.max(v.y, -maxY), maxY);
  };

  const commitView = (animate = false) => {
    clampView();
    const shot = shotRef.current;
    if (shot && animate) {
      shot.style.transition = "transform 0.2s ease";
      window.setTimeout(() => {
        shot.style.transition = "";
      }, 220);
    }
    applyView(stageRef.current, shotRef.current, view.current);
  };

  // Cambia el zoom dejando fijo el punto (px, py) de la pantalla.
  const zoomAt = (px: number, py: number, scale: number, animate = false) => {
    const v = view.current;
    const c = stageCenter();
    const ux = (px - c.x - v.x) / v.s;
    const uy = (py - c.y - v.y) / v.s;
    v.s = Math.min(Math.max(scale, 1), MAX_ZOOM);
    v.x = px - c.x - v.s * ux;
    v.y = py - c.y - v.s * uy;
    commitView(animate);
  };

  // Al cambiar de captura o cerrar, el zoom vuelve a 1.
  useEffect(() => {
    view.current = { s: 1, x: 0, y: 0 };
    applyView(stageRef.current, shotRef.current, view.current);
  }, [viewer]);

  const startGesture = () => {
    const points = [...pointers.current.values()];
    const v = view.current;
    if (points.length >= 2) {
      const [p, q] = points;
      const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      const c = stageCenter();
      gesture.current = {
        type: "pinch",
        dist: Math.hypot(p.x - q.x, p.y - q.y) || 1,
        scale: v.s,
        // Punto de la imagen (sin zoom) que está bajo los dedos.
        anchor: { x: (mid.x - c.x - v.x) / v.s, y: (mid.y - c.y - v.y) / v.s },
      };
    } else if (points.length === 1) {
      const [p] = points;
      gesture.current =
        v.s > 1
          ? { type: "pan", x: p.x, y: p.y, view: { ...v } }
          : { type: "swipe", x: p.x, y: p.y };
    } else {
      gesture.current = null;
    }
  };

  const onStageDown = (event: React.PointerEvent<HTMLDivElement>) => {
    // Dónde empezó el toque: si fue el fondo vacío, el clic posterior cierra.
    downOnStage.current = event.target === event.currentTarget;
    if (pointers.current.size === 0) moved.current = false;
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    event.currentTarget.setPointerCapture(event.pointerId);
    startGesture();
  };

  const onStageMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    const g = gesture.current;
    if (!g) return;
    const v = view.current;

    if (g.type === "pinch") {
      const [p, q] = [...pointers.current.values()];
      if (!q) return;
      const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      const c = stageCenter();
      v.s = Math.min(
        Math.max((g.scale * Math.hypot(p.x - q.x, p.y - q.y)) / g.dist, 1),
        MAX_ZOOM,
      );
      v.x = mid.x - c.x - v.s * g.anchor.x;
      v.y = mid.y - c.y - v.s * g.anchor.y;
      moved.current = true;
      commitView();
    } else if (g.type === "pan") {
      const dx = event.clientX - g.x;
      const dy = event.clientY - g.y;
      if (Math.hypot(dx, dy) > CLICK_TOLERANCE) moved.current = true;
      v.x = g.view.x + dx;
      v.y = g.view.y + dy;
      commitView();
    } else if (
      Math.hypot(event.clientX - g.x, event.clientY - g.y) > CLICK_TOLERANCE
    ) {
      moved.current = true;
    }
  };

  const onStageUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    const g = gesture.current;
    pointers.current.delete(event.pointerId);

    if (g?.type === "swipe" && pointers.current.size === 0) {
      const dx = event.clientX - g.x;
      const dy = event.clientY - g.y;
      if (Math.hypot(dx, dy) > CLICK_TOLERANCE) {
        moved.current = true;
        if (Math.abs(dx) > Math.abs(dy)) {
          if (dx <= -SWIPE_THRESHOLD) stepViewer(1);
          else if (dx >= SWIPE_THRESHOLD) stepViewer(-1);
        }
      }
    }

    // Doble toque (o doble clic) sobre la imagen: alterna entre 1x y zoom.
    if (
      event.type === "pointerup" &&
      !moved.current &&
      pointers.current.size === 0 &&
      !downOnStage.current
    ) {
      const now = event.timeStamp;
      const tap = lastTap.current;
      if (
        now - tap.time < DOUBLE_TAP_MS &&
        Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 30
      ) {
        lastTap.current = { time: 0, x: 0, y: 0 };
        zoomAt(
          event.clientX,
          event.clientY,
          view.current.s > 1 ? 1 : DOUBLE_TAP_ZOOM,
          true,
        );
      } else {
        lastTap.current = { time: now, x: event.clientX, y: event.clientY };
      }
    }

    // Si queda un dedo después de pellizcar, sigue como arrastre (o nada si el
    // zoom volvió a 1, para que no cuente como deslizamiento).
    if (pointers.current.size === 0) gesture.current = null;
    else if (view.current.s > 1) startGesture();
    else gesture.current = null;
  };

  // Rueda del mouse: zoom hacia el puntero.
  const onStageWheel = (event: React.WheelEvent) => {
    zoomAt(
      event.clientX,
      event.clientY,
      view.current.s * Math.exp(-event.deltaY * 0.0015),
    );
  };

  // Un clic en cualquier parte vacía del visor (no sobre la imagen ni los
  // botones) lo cierra.
  const onBackdropClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) viewerRef.current?.close();
  };

  // Un clic en el fondo (no sobre la imagen) cierra el visor.
  const onStageClick = () => {
    if (downOnStage.current && !moved.current) viewerRef.current?.close();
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
                  style={{ "--ratio": slide.ratio } as React.CSSProperties}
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
              ref={stageRef}
              className={styles.viewerStage}
              onPointerDown={onStageDown}
              onPointerMove={onStageMove}
              onPointerUp={onStageUp}
              onPointerCancel={onStageUp}
              onWheel={onStageWheel}
              onClick={onStageClick}
            >
              <div
                ref={shotRef}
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
