import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../services/api";
import { nombreCarrera } from "../../data/carreras";
import { useContextoTutor } from "../../hooks/useContextoTutor";
import { IconBuscar, IconCalendario, IconDescargar, IconArchivo, IconUsuario } from "../../components/Icons";
import type { AlumnoTutorConComprobante, EstatusComprobante, EstatusHorario, TipoEtiqueta } from "../../types";

// Estatus del horario -> etiqueta visual
const ESTATUS_HORARIO: Record<EstatusHorario, { tipo: TipoEtiqueta; ayuda: string }> = {
  "En espera": { tipo: "neutral", ayuda: "El alumno aún no envía su horario" },
  "Falta de revisar": { tipo: "warning", ayuda: "Horario enviado, pendiente de tu revisión" },
  Revisado: { tipo: "success", ayuda: "Ya revisaste este horario" },
};

// Estatus del comprobante -> etiqueta visual
const ESTATUS_COMPROBANTE: Record<EstatusComprobante, { texto: string; tipo: TipoEtiqueta }> = {
  Pendiente: { texto: "Pendiente", tipo: "warning" },
  Rechazado: { texto: "Rechazado", tipo: "danger" },
  Aceptado: { texto: "Aceptado", tipo: "success" },
};

const LISTA_ESTATUS = Object.keys(ESTATUS_HORARIO) as EstatusHorario[];

/** Valida que el texto de la URL sea un estatus conocido */
function esEstatusHorario(valor: string): valor is EstatusHorario {
  return valor in ESTATUS_HORARIO;
}

type Filtro = "q" | "estatus";

export default function AlumnosTutorPage() {
  const { tutor } = useContextoTutor();
  const [alumnos, setAlumnos] = useState<AlumnoTutorConComprobante[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Los filtros viven en la URL: al regresar de otra pantalla se conservan solos
  const [params, setParams] = useSearchParams();
  const busqueda = params.get("q") ?? "";
  const estatusUrl = params.get("estatus") ?? "";
  const filtroEstatus: EstatusHorario | "" = esEstatusHorario(estatusUrl) ? estatusUrl : "";

  function cambiarFiltro(clave: Filtro, valor: string) {
    setParams(
      (prev) => {
        const nuevos = new URLSearchParams(prev);
        if (valor) nuevos.set(clave, valor);
        else nuevos.delete(clave);
        return nuevos;
      },
      { replace: true }
    );
  }

  useEffect(() => {
    let activo = true;
    api
      .obtenerAlumnosTutor()
      .then((lista) => {
        if (activo) setAlumnos(lista);
      })
      .catch(() => {
        if (activo) setError("No pudimos cargar la lista de alumnos. Recarga la página.");
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const conteo = useMemo(() => {
    const c: Record<EstatusHorario, number> = { "En espera": 0, "Falta de revisar": 0, Revisado: 0 };
    for (const a of alumnos) c[a.estatusHorario]++;
    return c;
  }, [alumnos]);

  const filas = useMemo(() => {
    const q = normalizar(busqueda);
    return alumnos.filter(
      (a) =>
        (!filtroEstatus || a.estatusHorario === filtroEstatus) &&
        (!q || normalizar(a.nombre).includes(q) || a.matricula.includes(q))
    );
  }, [alumnos, busqueda, filtroEstatus]);

  function descargarCSV() {
    const encabezado = ["Matrícula", "Nombre", "Carrera", "Estatus del horario", "Comprobante"];
    const datos = filas.map((a) => [
      a.matricula, a.nombre, nombreCarrera(a.carreraId), a.estatusHorario, textoComprobante(a),
    ]);
    const csv = [encabezado, ...datos]
      .map((fila) => fila.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    // BOM para que Excel respete los acentos
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alumnos_tutor_${tutor?.matricula ?? ""}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Ruta">
        <Link to="/tutor/alumnos">Inicio</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Mis alumnos</span>
      </nav>

      <div className="page-heading">
        <h1>{tutor ? `Hola, ${tutor.nombre}` : "Mis alumnos"}</h1>
        <p>Revisa los horarios y comprobantes de los alumnos que tienes asignados.</p>
      </div>

      {cargando && (
        <div className="portal-loading" role="status">
          <span className="spinner" aria-hidden="true" />
          Cargando alumnos…
        </div>
      )}
      {error && <div className="banner banner--danger">{error}</div>}

      {!cargando && !error && (
        <>
          {/* Resumen: cada tarjeta también funciona como filtro rápido */}
          <ul className="stats" aria-label="Resumen por estatus de horario">
            <Stat titulo="Total" valor={alumnos.length} activo={!filtroEstatus} onClick={() => cambiarFiltro("estatus", "")} />
            {LISTA_ESTATUS.map((e) => (
              <Stat
                key={e}
                titulo={e}
                valor={conteo[e]}
                tipo={ESTATUS_HORARIO[e].tipo}
                activo={filtroEstatus === e}
                onClick={() => cambiarFiltro("estatus", filtroEstatus === e ? "" : e)}
              />
            ))}
          </ul>

          <section className="card" aria-labelledby="lista-alumnos">
            <div className="card-toolbar">
              <div className="card-toolbar__title">
                <h2 className="card-title" id="lista-alumnos">
                  Alumnos asignados
                </h2>
                <span className="tag">{alumnos.length} alumnos</span>
              </div>

              <div className="card-toolbar__actions">
                <label className="search">
                  <span className="sr-only">Buscar alumno</span>
                  <IconBuscar className="search__icon" />
                  <input
                    type="search"
                    placeholder="Buscar por nombre o matrícula"
                    value={busqueda}
                    onChange={(e) => cambiarFiltro("q", e.target.value)}
                  />
                </label>
                <label className="select-filtro">
                  <span className="sr-only">Filtrar por estatus</span>
                  <select value={filtroEstatus} onChange={(e) => cambiarFiltro("estatus", e.target.value)}>
                    <option value="">Todos los estatus</option>
                    {LISTA_ESTATUS.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" className="btn btn--outline" onClick={descargarCSV} disabled={filas.length === 0}>
                  <IconDescargar />
                  Descargar lista
                </button>
              </div>
            </div>

            {alumnos.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state__icon">
                  <IconUsuario width={28} height={28} />
                </span>
                <h3>No tienes alumnos asignados</h3>
                <p>Cuando coordinación te asigne alumnos aparecerán aquí.</p>
              </div>
            ) : (
              <>
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th scope="col">Matrícula</th>
                        <th scope="col">Alumno</th>
                        <th scope="col">Carrera</th>
                        <th scope="col">Horario</th>
                        <th scope="col">Comprobante</th>
                        <th scope="col" className="acciones">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filas.map((a) => (
                        <FilaAlumno key={a.matricula} alumno={a} />
                      ))}
                      {filas.length === 0 && (
                        <tr>
                          <td colSpan={6} className="table__empty">
                            No hay alumnos que coincidan con los filtros.{" "}
                            <button type="button" className="link-btn" onClick={() => setParams({}, { replace: true })}>
                              Limpiar filtros
                            </button>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="table-footer">
                  <span>
                    Mostrando {filas.length} de {alumnos.length} alumnos
                  </span>
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function FilaAlumno({ alumno }: { alumno: AlumnoTutorConComprobante }) {
  const horario = ESTATUS_HORARIO[alumno.estatusHorario];
  const comprobante =
    alumno.comprobanteHabilitado && alumno.estatusComprobante ? ESTATUS_COMPROBANTE[alumno.estatusComprobante] : null;
  const puedeRevisar = alumno.estatusHorario !== "En espera";
  const ruta = `/tutor/alumnos/${alumno.matricula}`;

  return (
    <tr>
      <td>{alumno.matricula}</td>
      <td className="table__strong">{alumno.nombre}</td>
      <td>{nombreCarrera(alumno.carreraId)}</td>
      <td>
        <span className={`tag tag--${horario.tipo}`} title={horario.ayuda}>
          {alumno.estatusHorario}
        </span>
      </td>
      <td>
        {comprobante ? (
          <span className={`tag tag--${comprobante.tipo}`}>{comprobante.texto}</span>
        ) : (
          <span className="muted small">{textoComprobante(alumno)}</span>
        )}
      </td>
      <td className="acciones">
        <div className="acciones__grupo">
          {puedeRevisar ? (
            <Link className="btn btn--outline btn--small" to={`${ruta}/horario`}>
              <IconCalendario width={16} height={16} />
              Revisar horario
            </Link>
          ) : (
            <button type="button" className="btn btn--outline btn--small" disabled title={horario.ayuda}>
              <IconCalendario width={16} height={16} />
              Revisar horario
            </button>
          )}
          {comprobante && (
            <Link className="btn btn--small" to={`${ruta}/comprobante`}>
              <IconArchivo width={16} height={16} />
              Comprobante
            </Link>
          )}
        </div>
      </td>
    </tr>
  );
}

interface StatProps {
  titulo: string;
  valor: number;
  tipo?: TipoEtiqueta;
  activo: boolean;
  onClick: () => void;
}

function Stat({ titulo, valor, tipo = "neutral", activo, onClick }: StatProps) {
  return (
    <li>
      <button type="button" className={`stat stat--${tipo} ${activo ? "is-active" : ""}`} aria-pressed={activo} onClick={onClick}>
        <span className="stat__valor">{valor}</span>
        <span className="stat__titulo">{titulo}</span>
      </button>
    </li>
  );
}

function textoComprobante(a: AlumnoTutorConComprobante): string {
  if (!a.comprobanteHabilitado) return "Deshabilitado";
  return a.estatusComprobante ? ESTATUS_COMPROBANTE[a.estatusComprobante].texto : "Sin comprobante";
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
