import type { ComponentType } from "react";
import { Link } from "react-router-dom";
import { IconAlerta, IconCheckCirculo, IconInfo, IconReloj, type IconProps } from "./Icons";
// El tipo se renombra para no chocar con el nombre del componente
import type { EstadoInscripcion as Estado, Inscripcion, TipoEtiqueta } from "../types";

interface Aviso {
  tipo: TipoEtiqueta;
  Icono: ComponentType<IconProps>;
  titulo: string;
  texto: string;
  accion: string | null;
}

interface EstadoInscripcionProps {
  inscripcion: Inscripcion;
  haySeleccion: boolean;
}

/*
  Aviso con el estado actual de la inscripción.
  Se usa en la página de Materias para que el alumno sepa qué sigue.
*/
export default function EstadoInscripcion({ inscripcion, haySeleccion }: EstadoInscripcionProps) {
  const { estado, motivoRechazo } = inscripcion;

  const avisos: Record<Estado, Aviso> = {
    seleccion: haySeleccion
      ? { tipo: "info", Icono: IconInfo, titulo: "Tienes materias sin confirmar",
          texto: "Revisa tu selección y confírmala para continuar con el pago.", accion: "Continuar inscripción" }
      : { tipo: "info", Icono: IconInfo, titulo: "Aún no seleccionas tus materias",
          texto: "Elige tus materias del semestre. El sistema evita que se traslapen tus horarios.", accion: "Seleccionar materias" },
    pago: { tipo: "warning", Icono: IconAlerta, titulo: "Falta tu comprobante de pago",
            texto: "Tu selección quedó guardada. Sube tu comprobante para que control escolar la valide.", accion: "Subir comprobante" },
    revision: { tipo: "info", Icono: IconReloj, titulo: "Tu inscripción está en revisión",
                texto: "Control escolar está validando tu comprobante. Te avisaremos cuando quede lista.", accion: "Ver detalle" },
    validada: { tipo: "success", Icono: IconCheckCirculo, titulo: "¡Inscripción validada!",
                texto: "Ya estás inscrito en estas materias para el periodo.", accion: null },
    rechazada: { tipo: "danger", Icono: IconAlerta, titulo: "Tu comprobante fue rechazado",
                 texto: motivoRechazo || "Revisa el motivo y vuelve a subir tu comprobante.", accion: "Corregir" },
  };

  const aviso = avisos[estado];
  if (!aviso) return null;
  const { tipo, Icono, titulo, texto, accion } = aviso;

  return (
    <div className={`banner banner--${tipo}`} role="status">
      <Icono className="banner__icon" />
      <div className="banner__body">
        <strong>{titulo}</strong>
        <span>{texto}</span>
      </div>
      {accion && (
        <Link className="banner__action" to="/alumno/inscripcion">
          {accion}
        </Link>
      )}
    </div>
  );
}
