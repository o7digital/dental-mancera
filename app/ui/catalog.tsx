"use client";
import { useState } from "react";
import { Search, CalendarPlus } from "lucide-react";
import { categories, doctoralia } from "@/lib/dental";
export default function Catalog({
  initial,
  book,
}: {
  initial: string;
  book: (service: string) => void;
}) {
  const [group, setGroup] = useState(initial),
    [query, setQuery] = useState("");
  const normal = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const groups = categories
    .filter(
      (c) =>
        !group ||
        group === c.id ||
        (group === "armonia" && ["estetica", "ortodoncia"].includes(c.id)),
    )
    .map((c) => ({
      ...c,
      items: c.items.filter((i) =>
        normal(i[0] + " " + c.title).includes(normal(query.trim())),
      ),
    }))
    .filter((c) => c.items.length);
  return (
    <div className="modal-body">
      <label className="search">
        <Search size={19} />
        <input
          autoComplete="off"
          aria-label="Buscar un servicio"
          placeholder="Busca un servicio, por ejemplo limpieza"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="chips">
        <button aria-pressed={!group} onClick={() => setGroup("")}>
          Todos
        </button>
        <button
          aria-pressed={group === "armonia"}
          onClick={() => setGroup("armonia")}
        >
          Estética y armonía
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            aria-pressed={group === c.id}
            onClick={() => setGroup(c.id)}
          >
            {c.title}
          </button>
        ))}
      </div>
      {groups.map((c) => (
        <section className="catalog-group" key={c.id}>
          <h3>{c.title}</h3>
          {c.items.map(([s, price]) => (
            <button
              key={s}
              className="service-row"
              onClick={() => book(s)}
              aria-label={"Agendar " + s}
            >
              <span>
                {s}
                <small>
                  {price ? price + " MXN · referencia" : "Precio en valoración"}
                </small>
              </span>
              <CalendarPlus size={20} />
            </button>
          ))}
        </section>
      ))}
      {!groups.length && (
        <p>
          No encontramos ese servicio. Prueba con otra palabra o elige otra
          categoría.
        </p>
      )}
      <p className="fine">
        Precios de referencia publicados en{" "}
        <a href={doctoralia} target="_blank" rel="noreferrer">
          Doctoralia
        </a>
        . Confirma el costo con el consultorio.
      </p>
    </div>
  );
}
