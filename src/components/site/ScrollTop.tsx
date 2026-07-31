"use client";
import { useEffect } from "react";

/**
 * La entrada limpia siempre aterriza en el Hero.
 * - Desactiva la restauración de scroll del navegador (un refresh a media
 *   página volvía a esa posición).
 * - Fuerza scroll 0 al montar, y lo repite mientras asienta el layout
 *   (fuentes display e imágenes), que es cuando el navegador puede volver
 *   a mover la página.
 * Excepción: si la URL trae ancla explícita (#acceso, #opening…), no toca
 * nada — de eso se encarga HashScroll.
 */
export function ScrollTop() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const hash = window.location.hash;
    if (hash && hash.length > 1) return; // entrada con ancla: respetarla

    const toTop = () => window.scrollTo(0, 0);
    toTop();

    // El layout se asienta después (fuentes/imágenes): reafirmar el origen.
    const raf = requestAnimationFrame(toTop);
    const onLoad = () => toTop();
    window.addEventListener("load", onLoad, { once: true });
    if ("fonts" in document) document.fonts.ready.then(toTop).catch(() => {});
    const t1 = window.setTimeout(toTop, 120);
    const t2 = window.setTimeout(toTop, 400);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return null;
}
