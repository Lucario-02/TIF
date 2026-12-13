"use client";

import { useState } from "react";
import Link from "next/link";
import { CATEGORIAS } from "@/lib/catalogData";
import { ProductVisual } from "@/components/ProductVisual";

function CategoryCarousel({ categoria }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const slides = categoria.slides;
  const activeSlide = slides[slideIndex];
  const nextIndex = (slideIndex + 1) % slides.length;

  const handleNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSlideIndex(nextIndex);
  };

  const handlePrev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSlideIndex((slideIndex - 1 + slides.length) % slides.length);
  };

  return (
    <div className="flex h-60 gap-2.5">
      {/* Tarjeta principal del carrusel */}
      <Link
        href={`/catalogo?categoria=${categoria.id}`}
        className="group relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 p-5 transition-all hover:border-zinc-600 hover:bg-zinc-800/80"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-block rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-zinc-300">
              {categoria.nombre}
            </span>
            <h3 className="mt-2 text-base font-semibold text-white group-hover:text-zinc-100">
              {activeSlide.titulo}
            </h3>
            <p className="text-xs text-zinc-400">{activeSlide.subtitulo}</p>
          </div>

          <span className="rounded-lg bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-zinc-200 border border-zinc-800">
            ${activeSlide.precio}
          </span>
        </div>

        {/* Espacio visual central del producto */}
        <div className="my-2 flex flex-1 items-center justify-center text-zinc-500 transition-transform duration-300 group-hover:scale-105 group-hover:text-zinc-300">
          <ProductVisual categoria={categoria.id} className="h-20 w-20" />
        </div>

        {/* Controles e indicadores */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSlideIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all ${
                  idx === slideIndex ? "w-5 bg-zinc-100" : "w-1.5 bg-zinc-700"
                }`}
              />
            ))}
          </div>

          <span className="text-xs font-medium text-zinc-400 group-hover:text-white">
            Ver catálogo →
          </span>
        </div>
      </Link>

      {/* Pildora lateral del carrusel (inspirada en la maqueta 1) */}
      <button
        type="button"
        onClick={handleNext}
        title={`Siguiente en ${categoria.nombre}`}
        aria-label={`Siguiente slide en ${categoria.nombre}`}
        className="flex w-12 flex-col items-center justify-between rounded-3xl border border-zinc-800 bg-zinc-900/90 py-4 text-zinc-400 transition-colors hover:border-zinc-600 hover:bg-zinc-800 hover:text-white"
      >
        <span
          onClick={handlePrev}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") handlePrev(e);
          }}
          className="text-xs opacity-60 hover:opacity-100"
          title="Anterior"
        >
          ‹
        </span>
        <ProductVisual categoria={categoria.id} className="h-6 w-6 opacity-60" />
        <span className="text-xs font-bold">›</span>
      </button>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Banner de Publicidad (Placeholder) */}
      <section className="mb-8 rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 p-6 sm:p-10">
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-950/60 p-8 text-center">
          <span className="mb-3 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs font-medium uppercase tracking-widest text-zinc-400">
            Publicidad · Espacio Promocional
          </span>
          <h1 className="max-w-2xl text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Tecnología de última generación en Evolve
          </h1>
          <p className="mt-3 max-w-xl text-sm text-zinc-400">
            Descubrí lanzamientos en netbooks, celulares, consolas, periféricos,
            electrónicos y videojuegos físicos con envío a todo el país.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/catalogo"
              className="rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-300"
            >
              Ver todo el catálogo
            </Link>
            <Link
              href="/catalogo?orden=precio-asc"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-800"
            >
              Mejores precios
            </Link>
          </div>
        </div>
      </section>

      {/* 6 Carruseles por seccion */}
      <section aria-label="Categorías destacadas">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-100">
            Explorá por categoría
          </h2>
          <Link
            href="/catalogo"
            className="text-xs font-medium text-zinc-400 hover:text-white"
          >
            Ver todas →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CATEGORIAS.map((cat) => (
            <CategoryCarousel key={cat.id} categoria={cat} />
          ))}
        </div>
      </section>
    </div>
  );
}
