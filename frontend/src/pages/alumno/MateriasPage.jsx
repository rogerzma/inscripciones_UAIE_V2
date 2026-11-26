import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import EstadoInscripcion, { ETIQUETAS_ESTADO } from "../../components/EstadoInscripcion";
import { IconBuscar, IconDescargar, IconLibro } from "../../components/Icons";
import { formatearHorario } from "../../utils/horarios";

export default function MateriasPage() {
  const { alumno, periodo, inscripcion, seleccionGuardada, seleccionBorrador } = useOutletContext();
  const [busqueda, setBusqueda] = useState("");

  // Antes de confirmar mostramos el borrador; después, lo guardado en el servidor
  const seleccion = inscripcion.estado === "seleccion" ? seleccionBorrador : seleccionGuardada;
  const etiqueta = ETIQUETAS_ESTADO[inscripcion.estado];

  const filas = useMemo(() => {
    const q = normalizar(busqueda);
    if (!q) return seleccion;
    return seleccion.filter(
      ({ materia, grupo }) =>
        normalizar(materia.nombre).includes(q) ||
        normalizar(materia.clave).includes(q) ||
        normalizar(grupo.docente).includes(q)
    );
  }, [seleccion, busqueda]);

  const totalCreditos = seleccion.reduce((t, { materia }) => t + materia.creditos, 0);

  function descargarCSV() {
    const encabezado = ["Clave", "Materia", "Docente", "Créditos", "Horario", "Grupo", "Aula"];
    const datos = seleccion.map(({ materia, grupo }) => [
      materia.clave, materia.nombre, grupo.docente, materia.creditos,
      formatearHorario(grupo.sesiones), grupo.grupo, grupo.aula,
    ]);
    const csv = [encabezado, ...datos]
      .map((fila) => fila.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    // BOM para que Excel respete los acentos
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `materias_${alumno.matricula}_${periodo.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Ruta">
        <Link to="/alumno/materias">Inicio</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Materias</span>
      </nav>

      <div className="page-heading">
        <h1>Materias</h1>
        <p>Consulta las asignaturas de tu semestre.</p>
      </div>

      <EstadoInscripcion inscripcion={inscripcion} haySeleccion={seleccion.length > 0} />

      {/* Información del alumno */}
      <section className="card" aria-labelledby="info-alumno">
        <h2 className="card-title" id="info-alumno">
          Información del alumno
        </h2>
        <dl className="info-grid">
          <div>
            <dt>Nombre completo</dt>
            <dd>
              {alumno.nombre} {alumno.apellidos}
            </dd>
          </div>
          <div>
            <dt>Matrícula</dt>
            <dd>{alumno.matricula}</dd>
          </div>
          <div>
            <dt>Carrera</dt>
            <dd>{alumno.carrera}</dd>
          </div>
          <div>
            <dt>Semestre</dt>
            <dd>{alumno.semestre}.º semestre</dd>
          </div>
          <div>
            <dt>Grupo</dt>
            <dd>{alumno.grupo}</dd>
          </div>
          <div>
            <dt>Periodo</dt>
            <dd>{periodo.nombre}</dd>
          </div>
        </dl>
      </section>

      {/* Materias */}
      <section className="card" aria-labelledby="materias-semestre">
        <div className="card-toolbar">
          <div className="card-toolbar__title">
            <h2 className="card-title" id="materias-semestre">
              Materias del semestre
            </h2>
            <span className="tag">{seleccion.length} materias</span>
            <span className={`tag tag--${etiqueta.tipo}`}>{etiqueta.texto}</span>
          </div>

          <div className="card-toolbar__actions">
            <label className="search">
              <span className="sr-only">Buscar materia</span>
              <IconBuscar className="search__icon" />
              <input
                type="search"
                placeholder="Buscar por nombre, clave o docente"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                disabled={seleccion.length === 0}
              />
            </label>
            <button
              type="button"
              className="btn btn--outline"
              onClick={descargarCSV}
              disabled={seleccion.length === 0}
            >
              <IconDescargar />
              Descargar listado
            </button>
          </div>
        </div>

        {seleccion.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state__icon">
              <IconLibro width={28} height={28} />
            </span>
            <h3>Todavía no tienes materias</h3>
            <p>Cuando selecciones tus materias del semestre aparecerán aquí.</p>
            <Link to="/alumno/inscripcion" className="btn btn--primary">
              Seleccionar materias
            </Link>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Clave</th>
                    <th scope="col">Materia</th>
                    <th scope="col">Docente</th>
                    <th scope="col" className="num">Créditos</th>
                    <th scope="col">Horario</th>
                    <th scope="col">Aula</th>
                    <th scope="col">Grupo</th>
                  </tr>
                </thead>
                <tbody>
                  {filas.map(({ materia, grupo }) => (
                    <tr key={grupo.id}>
                      <td>{materia.clave}</td>
                      <td className="table__strong">{materia.nombre}</td>
                      <td>{grupo.docente}</td>
                      <td className="num">{materia.creditos}</td>
                      <td>{formatearHorario(grupo.sesiones)}</td>
                      <td>{grupo.aula}</td>
                      <td>{grupo.grupo}</td>
                    </tr>
                  ))}
                  {filas.length === 0 && (
                    <tr>
                      <td colSpan={7} className="table__empty">
                        No hay materias que coincidan con “{busqueda}”.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>
                Mostrando {filas.length} de {seleccion.length} materias
              </span>
              <span>
                Total: <strong>{totalCreditos} créditos</strong>
              </span>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function normalizar(texto) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}
