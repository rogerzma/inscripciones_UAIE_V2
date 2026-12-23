import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import HorarioSemanal from "../../components/HorarioSemanal";
import {
  IconAlerta, IconArchivo, IconCheck, IconCheckCirculo, IconFlecha,
  IconFlechaIzq, IconReloj, IconSubir, IconX,
} from "../../components/Icons";
import { useContextoAlumno, type ContextoAlumno } from "../../hooks/useContextoAlumno";
import { USE_MOCK } from "../../services/api";
import type { EstadoInscripcion, Seleccion } from "../../types";
import { mensajeDeError } from "../../utils/errores";
import { buscarTraslapes, formatearHorario, formatearSesion } from "../../utils/horarios";

const PASOS = ["Selección de materias", "Comprobante de pago", "Validación"];
const PASO_POR_ESTADO: Record<EstadoInscripcion, number> = { seleccion: 0, pago: 1, rechazada: 1, revision: 2, validada: 2 };

export default function InscripcionPage() {
  const portal = useContextoAlumno();
  const { inscripcion } = portal;
  const pasoActual = PASO_POR_ESTADO[inscripcion.estado];

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Ruta">
        <Link to="/alumno/materias">Inicio</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Mi inscripción</span>
      </nav>

      <div className="page-heading">
        <h1>Mi inscripción</h1>
        <p>Selecciona tus materias, sube tu comprobante y da seguimiento a tu validación.</p>
      </div>

      <ol className="stepper" aria-label="Pasos de la inscripción">
        {PASOS.map((paso, i) => {
          const estado =
            i < pasoActual || inscripcion.estado === "validada" ? "done" : i === pasoActual ? "current" : "pending";
          return (
            <li key={paso} className={`stepper__step stepper__step--${estado}`} aria-current={estado === "current" ? "step" : undefined}>
              <span className="stepper__num">{estado === "done" ? <IconCheck width={16} height={16} /> : i + 1}</span>
              <span className="stepper__label">{paso}</span>
            </li>
          );
        })}
      </ol>

      {pasoActual === 0 && <PasoSeleccion {...portal} />}
      {pasoActual === 1 && <PasoPago {...portal} />}
      {pasoActual === 2 && <PasoValidacion {...portal} />}
    </div>
  );
}

/* ======================= Paso 1: selección ======================= */

function PasoSeleccion({
  oferta, seleccionBorrador, creditosBorrador, limiteCreditos,
  alternarGrupo, quitarMateria, confirmarSeleccion,
}: ContextoAlumno) {
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const excedeCreditos = creditosBorrador > limiteCreditos;
  const porcentaje = Math.min(100, (creditosBorrador / limiteCreditos) * 100);

  async function confirmar() {
    setError("");
    if (seleccionBorrador.length === 0) return setError("Selecciona al menos una materia.");
    if (excedeCreditos) return setError(`Tu selección supera el límite de ${limiteCreditos} créditos.`);
    try {
      setGuardando(true);
      await confirmarSeleccion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="inscripcion-grid">
      <section className="card" aria-labelledby="oferta-title">
        <h2 className="card-title" id="oferta-title">
          Oferta del semestre
        </h2>
        <p className="card-subtitle">
          Elige un grupo por materia. Los grupos que chocan con tu horario se bloquean automáticamente.
        </p>

        <ul className="oferta-list">
          {oferta.map((materia) => {
            const elegido = seleccionBorrador.find((s) => s.materia.clave === materia.clave);
            return (
              <li key={materia.clave} className={`materia-card ${elegido ? "materia-card--selected" : ""}`}>
                <div className="materia-card__head">
                  <span className="tag">{materia.clave}</span>
                  <h3>{materia.nombre}</h3>
                  <span className="materia-card__creditos">{materia.creditos} créditos</span>
                </div>

                <div className="grupo-list" role="group" aria-label={`Grupos de ${materia.nombre}`}>
                  {materia.grupos.map((grupo) => {
                    const seleccionado = elegido?.grupo.id === grupo.id;
                    const traslapes = seleccionado ? [] : buscarTraslapes(grupo, materia.clave, seleccionBorrador);
                    const sinCupo = grupo.cupo <= 0;
                    const bloqueado = !seleccionado && (traslapes.length > 0 || sinCupo);

                    return (
                      <button
                        key={grupo.id}
                        type="button"
                        className={`grupo-option ${seleccionado ? "is-selected" : ""} ${bloqueado ? "is-blocked" : ""}`}
                        aria-pressed={seleccionado}
                        disabled={bloqueado}
                        onClick={() => alternarGrupo(materia.clave, grupo.id)}
                      >
                        <span className="grupo-option__check" aria-hidden="true">
                          {seleccionado && <IconCheck width={14} height={14} />}
                        </span>
                        <span className="grupo-option__body">
                          <span className="grupo-option__title">
                            Grupo {grupo.grupo} · {grupo.docente}
                          </span>
                          <span className="grupo-option__meta">
                            {formatearHorario(grupo.sesiones)} · {grupo.aula}
                          </span>
                          {traslapes.length > 0 && (
                            <span className="grupo-option__warning">
                              <IconAlerta width={14} height={14} />
                              Se traslapa con {traslapes[0].materia.nombre} ({formatearSesion(traslapes[0].sesion)})
                            </span>
                          )}
                        </span>
                        <span className={`grupo-option__cupo ${grupo.cupo <= 3 ? "is-low" : ""}`}>
                          {sinCupo ? "Sin cupo" : `${grupo.cupo} lugares`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className="resumen" aria-labelledby="resumen-title">
        <section className="card">
          <h2 className="card-title" id="resumen-title">
            Tu selección
          </h2>

          <div className="creditos">
            <div className="creditos__row">
              <span>Créditos</span>
              <strong className={excedeCreditos ? "text-danger" : ""}>
                {creditosBorrador} / {limiteCreditos}
              </strong>
            </div>
            <div className="creditos__bar" aria-hidden="true">
              <span style={{ width: `${porcentaje}%` }} className={excedeCreditos ? "is-over" : ""} />
            </div>
          </div>

          {seleccionBorrador.length === 0 ? (
            <p className="muted">Aún no eliges materias.</p>
          ) : (
            <ul className="resumen-list">
              {seleccionBorrador.map(({ materia, grupo }) => (
                <li key={grupo.id}>
                  <span>
                    <strong>{materia.nombre}</strong>
                    <small>
                      Grupo {grupo.grupo} · {formatearHorario(grupo.sesiones)}
                    </small>
                  </span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Quitar ${materia.nombre}`}
                    onClick={() => quitarMateria(materia.clave)}
                  >
                    <IconX width={16} height={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}

          <button type="button" className="btn btn--primary btn--block" onClick={confirmar} disabled={guardando}>
            {guardando ? "Guardando…" : "Confirmar selección"}
            {!guardando && <IconFlecha />}
          </button>
          <p className="muted small">Podrás modificarla mientras no envíes tu comprobante.</p>
        </section>

        <section className="card">
          <h2 className="card-title">Vista de horario</h2>
          <HorarioSemanal seleccion={seleccionBorrador} />
        </section>
      </aside>
    </div>
  );
}

/* ======================= Paso 2: comprobante ======================= */

const TIPOS_PERMITIDOS = ["application/pdf", "image/jpeg", "image/png"];
const TAMANO_MAXIMO = 5 * 1024 * 1024; // 5 MB

function PasoPago({ alumno, inscripcion, seleccionGuardada, creditosGuardados, enviarComprobante, editarSeleccion }: ContextoAlumno) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [arrastrando, setArrastrando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function elegir(file: File | undefined) {
    setError("");
    if (!file) return;
    if (!TIPOS_PERMITIDOS.includes(file.type)) return setError("Formato no válido. Sube un PDF, JPG o PNG.");
    if (file.size > TAMANO_MAXIMO) return setError("El archivo pesa más de 5 MB.");
    setArchivo(file);
  }

  async function enviar() {
    if (!archivo) return setError("Selecciona tu comprobante de pago.");
    try {
      setEnviando(true);
      await enviarComprobante(archivo);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="inscripcion-grid">
      <section className="card" aria-labelledby="pago-title">
        <h2 className="card-title" id="pago-title">
          Comprobante de pago
        </h2>

        {inscripcion.estado === "rechazada" && (
          <div className="banner banner--danger">
            <IconAlerta className="banner__icon" />
            <div className="banner__body">
              <strong>Tu comprobante anterior fue rechazado</strong>
              <span>{inscripcion.motivoRechazo || "Sube un comprobante legible y vigente."}</span>
            </div>
          </div>
        )}

        <ol className="instrucciones">
          <li>
            Realiza tu pago en <strong>[banco o medio de pago]</strong> por <strong>[monto]</strong>.
          </li>
          <li>
            Usa tu matrícula <strong>{alumno.matricula}</strong> como referencia.
          </li>
          <li>Sube aquí tu comprobante en PDF, JPG o PNG (máx. 5 MB).</li>
        </ol>

        <label
          className={`dropzone ${arrastrando ? "is-dragging" : ""} ${error ? "has-error" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setArrastrando(true);
          }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={(e) => {
            e.preventDefault();
            setArrastrando(false);
            elegir(e.dataTransfer.files[0]);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="sr-only"
            onChange={(e) => elegir(e.target.files?.[0])}
          />
          <span className="dropzone__icon">
            <IconSubir width={26} height={26} />
          </span>
          <strong>Arrastra tu archivo aquí o haz clic para buscarlo</strong>
          <span>PDF, JPG o PNG · máximo 5 MB</span>
        </label>

        {archivo && (
          <div className="file-chip">
            <IconArchivo />
            <span>
              <strong>{archivo.name}</strong>
              <small>{(archivo.size / 1024).toFixed(0)} KB</small>
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Quitar archivo"
              onClick={() => {
                setArchivo(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
            >
              <IconX width={16} height={16} />
            </button>
          </div>
        )}

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <div className="actions">
          {inscripcion.estado === "pago" && (
            <button type="button" className="btn btn--ghost" onClick={editarSeleccion}>
              <IconFlechaIzq />
              Modificar materias
            </button>
          )}
          <button type="button" className="btn btn--primary" onClick={enviar} disabled={enviando}>
            {enviando ? "Enviando…" : "Enviar comprobante"}
            {!enviando && <IconFlecha />}
          </button>
        </div>
      </section>

      <aside className="resumen">
        <ResumenSeleccion seleccion={seleccionGuardada} creditos={creditosGuardados} />
      </aside>
    </div>
  );
}

/* ======================= Paso 3: validación ======================= */

function PasoValidacion({ inscripcion, seleccionGuardada, creditosGuardados, simularDictamen, reiniciarDemo }: ContextoAlumno) {
  const validada = inscripcion.estado === "validada";
  const fecha = inscripcion.comprobante?.enviadoEn
    ? new Date(inscripcion.comprobante.enviadoEn).toLocaleString("es-MX", { dateStyle: "long", timeStyle: "short" })
    : "";

  return (
    <div className="inscripcion-grid">
      <section className="card" aria-labelledby="validacion-title">
        <div className={`status-hero ${validada ? "status-hero--success" : ""}`}>
          <span className="status-hero__icon">
            {validada ? <IconCheckCirculo width={30} height={30} /> : <IconReloj width={30} height={30} />}
          </span>
          <div>
            <h2 id="validacion-title">{validada ? "¡Inscripción validada!" : "Comprobante en revisión"}</h2>
            <p>
              {validada
                ? "Control escolar validó tu pago. Ya estás inscrito en tus materias."
                : "Control escolar revisará tu comprobante. Este proceso puede tardar algunos días hábiles."}
            </p>
          </div>
        </div>

        <ol className="timeline">
          <li className="is-done">
            <strong>Materias seleccionadas</strong>
            <span>{seleccionGuardada.length} materias · {creditosGuardados} créditos</span>
          </li>
          <li className="is-done">
            <strong>Comprobante enviado</strong>
            <span>
              {inscripcion.comprobante?.nombre} · {fecha}
            </span>
          </li>
          <li className={validada ? "is-done" : "is-current"}>
            <strong>{validada ? "Pago validado" : "Validación de control escolar"}</strong>
            <span>{validada ? "Tu inscripción quedó registrada." : "Pendiente"}</span>
          </li>
        </ol>

        <Link to="/alumno/materias" className="btn btn--outline">
          Ver mis materias
        </Link>

        {USE_MOCK && (
          <div className="demo-tools">
            <span>Herramientas de demostración (solo modo ejemplo):</span>
            <button type="button" className="btn btn--small" onClick={() => simularDictamen("validada")}>
              Simular validación
            </button>
            <button
              type="button"
              className="btn btn--small"
              onClick={() => simularDictamen("rechazada", "El comprobante no es legible. Sube una imagen más clara.")}
            >
              Simular rechazo
            </button>
            <button type="button" className="btn btn--small" onClick={reiniciarDemo}>
              Reiniciar
            </button>
          </div>
        )}
      </section>

      <aside className="resumen">
        <ResumenSeleccion seleccion={seleccionGuardada} creditos={creditosGuardados} />
      </aside>
    </div>
  );
}

function ResumenSeleccion({ seleccion, creditos }: { seleccion: Seleccion[]; creditos: number }) {
  return (
    <>
      <section className="card">
        <h2 className="card-title">Materias seleccionadas</h2>
        <ul className="resumen-list">
          {seleccion.map(({ materia, grupo }) => (
            <li key={grupo.id}>
              <span>
                <strong>{materia.nombre}</strong>
                <small>
                  Grupo {grupo.grupo} · {formatearHorario(grupo.sesiones)}
                </small>
              </span>
            </li>
          ))}
        </ul>
        <div className="creditos__row">
          <span>Total</span>
          <strong>{creditos} créditos</strong>
        </div>
      </section>
      <section className="card">
        <h2 className="card-title">Tu horario</h2>
        <HorarioSemanal seleccion={seleccion} />
      </section>
    </>
  );
}
