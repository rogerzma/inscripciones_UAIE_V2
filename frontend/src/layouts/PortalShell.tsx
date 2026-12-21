import type { ComponentType, ReactNode, SVGProps } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { api, USE_MOCK } from "../services/api";
import { IconSalir } from "../components/Icons";
import "./AlumnoPortal.css";

export interface ItemMenu {
  to: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export interface UsuarioPortal {
  nombre: string;
  iniciales: string;
  rol: string;
}

interface PortalShellProps {
  etiquetaMenu: string;
  menu: ItemMenu[];
  inicio: string;
  usuario: UsuarioPortal | null;
  children: ReactNode;
}

/*
  Estructura común de los portales (alumno, tutor, ...):
  encabezado con logos y usuario, menú lateral y área de contenido.
*/
export default function PortalShell({ etiquetaMenu, menu, inicio, usuario, children }: PortalShellProps) {
  const navigate = useNavigate();

  function cerrarSesion() {
    api.cerrarSesion();
    navigate("/", { replace: true });
  }

  return (
    <div className="portal">
      <header className="portal-header">
        <Link className="portal-brand" to={inicio}>
          <img src="/images/logo_uaz.png" alt="UAZ" />
          <span className="portal-brand__divider" aria-hidden="true" />
          <img src="/images/logo_uaie.png" alt="UAIE" />
          <span className="portal-brand__text">Plataforma de inscripciones</span>
        </Link>

        {usuario && (
          <div className="portal-user">
            <span className="portal-user__avatar" aria-hidden="true">
              {usuario.iniciales}
            </span>
            <span className="portal-user__info">
              <strong>{usuario.nombre}</strong>
              <span>{usuario.rol}</span>
            </span>
          </div>
        )}
      </header>

      <aside className="portal-sidebar">
        <p className="portal-sidebar__label">{etiquetaMenu}</p>
        <nav aria-label={`Menú: ${etiquetaMenu.toLowerCase()}`}>
          <ul>
            {menu.map(({ to, label, Icon }) => (
              <li key={to}>
                <NavLink to={to} className="portal-nav__link">
                  <Icon />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="portal-nav__link portal-logout" onClick={cerrarSesion}>
          <IconSalir />
          Cerrar sesión
        </button>
      </aside>

      <main className="portal-main" id="contenido">
        {children}

        <footer className="portal-footer">
          <span>
            <strong>UAIE</strong> · Sistema de inscripciones
          </span>
          {USE_MOCK && <span className="tag tag--warning">Datos de ejemplo</span>}
        </footer>
      </main>
    </div>
  );
}
