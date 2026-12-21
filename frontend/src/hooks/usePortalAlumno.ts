import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import { nombreCarrera } from "../data/carreras";
import { LIMITE_CREDITOS } from "../data/mockData";
import type { Alumno, EstadoInscripcion, Grupo, Inscripcion, Materia, Periodo } from "../types";

/** Alumno con el nombre de su carrera ya resuelto */
export interface AlumnoConCarrera extends Alumno {
  carrera: string;
}

/** Un grupo elegido junto con la materia a la que pertenece */
export interface Seleccion {
  materia: Materia;
  grupo: Grupo;
}

/*
  Estado compartido del portal del alumno.
  Se crea una sola vez en AlumnoLayout y se pasa a cada página con <Outlet context>.
*/
export function usePortalAlumno() {
  const [alumno, setAlumno] = useState<AlumnoConCarrera | null>(null);
  const [periodo, setPeriodo] = useState<Periodo | null>(null);
  const [oferta, setOferta] = useState<Materia[]>([]);
  const [inscripcion, setInscripcion] = useState<Inscripcion | null>(null);
  const [borrador, setBorrador] = useState<string[]>([]); // ids de grupo mientras el alumno elige
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    Promise.all([api.obtenerAlumno(), api.obtenerPeriodo(), api.obtenerOferta(), api.obtenerInscripcion()])
      .then(([a, p, o, i]) => {
        if (!activo) return;
        setAlumno({ ...a, carrera: nombreCarrera(a.carreraId) });
        setPeriodo(p);
        setOferta(o);
        setInscripcion(i);
        setBorrador(i.grupos);
      })
      .catch(() => {
        if (activo) setError("No pudimos cargar tu información. Recarga la página.");
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  // Índice grupoId -> { materia, grupo } para resolver rápido
  const indiceGrupos = useMemo(() => {
    const mapa = new Map<string, Seleccion>();
    for (const materia of oferta) for (const grupo of materia.grupos) mapa.set(grupo.id, { materia, grupo });
    return mapa;
  }, [oferta]);

  const resolver = useCallback(
    (ids: string[]): Seleccion[] =>
      ids.map((id) => indiceGrupos.get(id)).filter((s): s is Seleccion => Boolean(s)),
    [indiceGrupos]
  );

  const seleccionBorrador = useMemo(() => resolver(borrador), [resolver, borrador]);
  const seleccionGuardada = useMemo(() => resolver(inscripcion?.grupos ?? []), [resolver, inscripcion]);

  const creditos = (sel: Seleccion[]) => sel.reduce((t, { materia }) => t + materia.creditos, 0);

  /* ----- Acciones ----- */

  // Agrega un grupo; si ya había otro grupo de la misma materia, lo reemplaza. Si es el mismo, lo quita.
  function alternarGrupo(claveMateria: string, grupoId: string) {
    setBorrador((actual) => {
      if (actual.includes(grupoId)) return actual.filter((id) => id !== grupoId);
      const sinMateria = actual.filter((id) => indiceGrupos.get(id)?.materia.clave !== claveMateria);
      return [...sinMateria, grupoId];
    });
  }

  function quitarMateria(claveMateria: string) {
    setBorrador((actual) => actual.filter((id) => indiceGrupos.get(id)?.materia.clave !== claveMateria));
  }

  async function confirmarSeleccion() {
    const nueva = await api.guardarSeleccion(borrador);
    setInscripcion(nueva);
  }

  async function editarSeleccion() {
    const nueva = await api.editarSeleccion();
    setInscripcion(nueva);
    setBorrador(nueva.grupos);
  }

  async function enviarComprobante(archivo: File) {
    const nueva = await api.subirComprobante(archivo);
    setInscripcion(nueva);
  }

  // Solo demo
  function simularDictamen(estado: EstadoInscripcion, motivo?: string) {
    setInscripcion(api.simularDictamen(estado, motivo));
  }
  function reiniciarDemo() {
    const nueva = api.reiniciarDemo();
    setInscripcion(nueva);
    setBorrador([]);
  }

  return {
    alumno,
    periodo,
    oferta,
    inscripcion,
    cargando,
    error,
    limiteCreditos: LIMITE_CREDITOS,
    seleccionBorrador,
    seleccionGuardada,
    creditosBorrador: creditos(seleccionBorrador),
    creditosGuardados: creditos(seleccionGuardada),
    alternarGrupo,
    quitarMateria,
    confirmarSeleccion,
    editarSeleccion,
    enviarComprobante,
    simularDictamen,
    reiniciarDemo,
  };
}

/** Tipo del contexto que reciben las páginas del alumno con useOutletContext() */
export type PortalAlumno = ReturnType<typeof usePortalAlumno>;
