import { useState, type ComponentType, type SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import type { IconProps } from "../../components/Icons";
import { carreras } from "../../data/carreras";
import { api } from "../../services/api";
import type { DatosLogin, RolLogin, RolSesion } from "../../types";
import { mensajeDeError } from "../../utils/errores";
import "./LoginPage.css";

type Campo = "carrera" | "matricula" | "password";
type Errores = Partial<Record<Campo, string>>;

// Cada rol tiene su propio portal; el backend indica el rol real del personal
const INICIO_POR_ROL: Partial<Record<RolSesion, string>> = { alumno: "/alumno/materias", tutor: "/tutor/alumnos" };

const roles: { value: RolLogin; label: string; Icon: ComponentType<IconProps> }[] = [
  { value: "alumno", label: "Alumno", Icon: IconBirrete },
  { value: "personal", label: "Personal", Icon: IconMaletin },
];

/*
  Reglas de acceso:
  - Alumno:   carrera + matrícula
  - Personal: carrera + matrícula + contraseña
*/

export default function LoginPage() {
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);
  // "Recordarme": rellena el formulario con lo que se guardó en este equipo
  const [recordado] = useState(() => api.obtenerAccesoRecordado());
  const [rol, setRol] = useState<RolLogin>(recordado?.rol ?? "alumno");
  const [carrera, setCarrera] = useState(() =>
    carreras.some((c) => c.id === recordado?.carrera) ? (recordado?.carrera ?? "") : ""
  );
  const [matricula, setMatricula] = useState(recordado?.matricula ?? "");
  const [recordar, setRecordar] = useState(recordado !== null);
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [mensaje, setMensaje] = useState("");

  const esPersonal = rol === "personal";

  function cambiarRol(nuevoRol: RolLogin) {
    setRol(nuevoRol);
    setErrores({});
    setMensaje("");
    // Al regresar a Alumno, no conservamos la contraseña escrita.
    if (nuevoRol === "alumno") {
      setPassword("");
      setMostrarPassword(false);
    }
  }

  // Limpia el error de un campo en cuanto el usuario lo corrige
  function limpiarError(campo: Campo) {
    if (errores[campo]) setErrores((prev) => ({ ...prev, [campo]: undefined }));
    if (mensaje) setMensaje("");
  }

  function validar(): Errores {
    const e: Errores = {};
    if (!carrera) e.carrera = "Selecciona tu carrera.";
    if (!matricula.trim())
      e.matricula = esPersonal
        ? "Ingresa tu matrícula de personal."
        : "Ingresa tu matrícula.";
    if (esPersonal && !password.trim()) e.password = "Ingresa tu contraseña.";
    return e;
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) {
      setMensaje("");
      // Lleva el foco al primer campo con error
      const campos: Campo[] = ["carrera", "matricula", "password"];
      const primero = campos.find((c) => e[c]);
      if (primero) document.getElementById(primero)?.focus();
      return;
    }

    const datos: DatosLogin = {
      rol,
      carrera,
      matricula: matricula.trim(),
      ...(esPersonal ? { password } : {}),
    };

    try {
      setEnviando(true);
      const sesion = await api.iniciarSesion(datos);
      api.recordarAcceso(recordar ? { rol, carrera, matricula: datos.matricula } : null);
      const destino = INICIO_POR_ROL[sesion.rol];
      if (!destino) {
        setMensaje("Tu rol aún no tiene un panel disponible.");
        return;
      }
      navigate(destino, { replace: true });
    } catch (err) {
      setMensaje(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login-page">
      <header className="site-header">
        <a className="institution-brand" href="/" aria-label="Inicio — Sistema de inscripciones UAIE">
          <div className="institution-logos">
            <img src="/images/logo_uaz.png" alt="UAZ" className="institution-logo" />
            <span className="logo-divider" aria-hidden="true" />
            <img src="/images/logo_uaie.png" alt="UAIE" className="institution-logo" />
          </div>
          <div className="brand-text">
            <strong>Unidad Académica de Ingeniería Eléctrica</strong>
            <span>UAZ · Sistema de inscripciones</span>
          </div>
        </a>

        <a className="header-help" href="#ayuda">
          <IconAyuda />
          Ayuda
        </a>
      </header>

      <main className="login-layout">
        {/* Panel institucional */}
        <section className="welcome-panel" aria-labelledby="welcome-title">
          <div className="decorative-ring" aria-hidden="true" />
          <BuildingIllustration />

          <div className="welcome-content">
            <span className="welcome-eyebrow">PORTAL ACADÉMICO</span>
            <h1 id="welcome-title">
              Tu próximo semestre comienza <span>aquí.</span>
            </h1>
            <p>Accede a tu cuenta y gestiona tu inscripción.</p>
            <div className="gold-line" aria-hidden="true" />
          </div>

          <div className="welcome-bottom">
            <span>Universidad Autónoma de Zacatecas</span>
            <span>Plataforma de inscripciones UAIE</span>
          </div>
        </section>

        {/* Formulario */}
        <section className="form-panel" aria-labelledby="login-title">
          <div className="login-card">
            <div className="form-heading">
              <p className="eyebrow">ACCESO A LA PLATAFORMA</p>
              <h2 id="login-title">Iniciar sesión</h2>
              <p>
                {esPersonal
                  ? "Ingresa tu carrera, matrícula de personal y contraseña."
                  : "Ingresa tu carrera y matrícula para continuar."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="login-form" noValidate>
              {/* Rol */}
              <fieldset className="role-fieldset">
                <legend>Rol</legend>
                <div className="role-selector">
                  {roles.map(({ value, label, Icon }) => (
                    <label className="role-option" key={value}>
                      <input
                        type="radio"
                        name="rol"
                        value={value}
                        checked={rol === value}
                        onChange={() => cambiarRol(value)}
                      />
                      <span>
                        <Icon />
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Carrera (ambos roles) */}
              <div className="form-field">
                <label htmlFor="carrera">Carrera</label>
                <div className="input-wrapper">
                  <IconBirrete className="input-icon" />
                  <select
                    id="carrera"
                    name="carrera"
                    value={carrera}
                    onChange={(e) => {
                      setCarrera(e.target.value);
                      limpiarError("carrera");
                    }}
                    aria-invalid={Boolean(errores.carrera)}
                    aria-describedby={errores.carrera ? "carrera-error" : undefined}
                    required
                  >
                    <option value="" disabled>
                      Selecciona tu carrera
                    </option>
                    {carreras.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.nombre}
                      </option>
                    ))}
                  </select>
                  <IconChevron className="select-chevron" />
                </div>
                {errores.carrera && (
                  <span className="field-error" id="carrera-error">{errores.carrera}</span>
                )}
              </div>

              {/* Matrícula (ambos roles) */}
              <div className="form-field">
                <label htmlFor="matricula">
                  {esPersonal ? "Matrícula de personal" : "Matrícula"}
                </label>
                <div className="input-wrapper">
                  <IconCredencial className="input-icon" />
                  <input
                    id="matricula"
                    name="matricula"
                    type="text"
                    placeholder={esPersonal ? "Ingresa tu matrícula de personal" : "Ingresa tu matrícula"}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={matricula}
                    onChange={(e) => {
                      setMatricula(e.target.value);
                      limpiarError("matricula");
                    }}
                    aria-invalid={Boolean(errores.matricula)}
                    aria-describedby={errores.matricula ? "matricula-error" : undefined}
                    required
                  />
                </div>
                {errores.matricula && (
                  <span className="field-error" id="matricula-error">{errores.matricula}</span>
                )}
              </div>

              {/* Contraseña (solo Personal) */}
              {esPersonal && (
                <div className="form-field field-reveal">
                  <label htmlFor="password">Contraseña</label>
                  <div className="input-wrapper">
                    <IconCandado className="input-icon" />
                    <input
                      id="password"
                      name="password"
                      type={mostrarPassword ? "text" : "password"}
                      placeholder="Ingresa tu contraseña"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        limpiarError("password");
                      }}
                      aria-invalid={Boolean(errores.password)}
                      aria-describedby={errores.password ? "password-error" : undefined}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setMostrarPassword((actual) => !actual)}
                      aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      aria-pressed={mostrarPassword}
                      aria-controls="password"
                    >
                      {mostrarPassword ? <IconOjoCerrado /> : <IconOjo />}
                    </button>
                  </div>
                  {errores.password && (
                    <span className="field-error" id="password-error">{errores.password}</span>
                  )}
                </div>
              )}

              <div className="form-row">
                <label className="remember">
                  <input
                    type="checkbox"
                    name="recordar"
                    checked={recordar}
                    onChange={(e) => setRecordar(e.target.checked)}
                  />
                  Recordarme en este equipo
                </label>
                {esPersonal && (
                  <a className="forgot-link" href="#ayuda">
                    ¿Olvidaste tu contraseña?
                  </a>
                )}
              </div>

              <button type="submit" className="login-button" disabled={enviando}>
                {enviando ? "Ingresando…" : "Iniciar sesión"}
                {!enviando && <IconFlecha />}
              </button>

              {mensaje && (
                <p className="form-message" role="status">
                  {mensaje}
                </p>
              )}
            </form>

            <div className="support-block" id="ayuda">
              <p className="support-divider">¿Necesitas ayuda para ingresar?</p>
              <a href="mailto:soporte@uaz.edu.mx">Contactar a soporte</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>
          <strong>UAIE</strong> · Sistema de inscripciones · © {new Date().getFullYear()}
        </span>
        <span>Universidad Autónoma de Zacatecas</span>
      </footer>
    </div>
  );
}

/* ---------- Ilustración e iconos (SVG en línea, sin dependencias) ---------- */

function BuildingIllustration() {
  return (
    <svg
      className="building-illustration"
      aria-hidden="true"
      viewBox="0 0 820 480"
      preserveAspectRatio="xMaxYMax meet"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g stroke="#7C97C2" strokeWidth="1" opacity="0.5">
        <path d="M0 440 L820 410" /><path d="M0 462 L820 440" />
        <path d="M120 480 L470 430" /><path d="M300 480 L560 432" />
        <path d="M210 210 H500 V420 H210 Z" /><path d="M200 210 H510" /><path d="M200 200 H510 V210" />
        <path d="M240 260 a14 14 0 0 1 28 0 V310 H240 Z" /><path d="M300 260 a14 14 0 0 1 28 0 V310 H300 Z" />
        <path d="M360 260 a14 14 0 0 1 28 0 V310 H360 Z" /><path d="M420 260 a14 14 0 0 1 28 0 V310 H420 Z" />
        <path d="M240 340 H268 V390 H240 Z" /><path d="M300 340 H328 V390 H300 Z" />
        <path d="M360 340 H388 V390 H360 Z" /><path d="M420 340 H448 V390 H420 Z" />
        <path d="M254 340 V390 M314 340 V390 M374 340 V390 M434 340 V390" />
      </g>
      <g stroke="#9DB3D6" strokeWidth="1.2" opacity="0.7">
        <path d="M500 160 L670 70 L840 160 Z" /><path d="M530 150 L670 86 L810 150" />
        <path d="M495 160 H845 V186 H495 Z" /><path d="M500 174 H840" />
        <path d="M520 186 V392 M538 186 V392" /><path d="M580 186 V392 M598 186 V392" />
        <path d="M640 186 V392 M658 186 V392" /><path d="M700 186 V392 M718 186 V392" />
        <path d="M760 186 V392 M778 186 V392" />
        <path d="M514 186 H544 M574 186 H604 M634 186 H664 M694 186 H724 M754 186 H784" />
        <path d="M514 392 H544 M574 392 H604 M634 392 H664 M694 392 H724 M754 392 H784" />
        <path d="M490 400 H850 M478 412 H850 M466 424 H850 M454 436 H850 M442 448 H850" />
      </g>
      <g stroke="#7C97C2" strokeWidth="1" opacity="0.55">
        <circle cx="60" cy="350" r="34" /><circle cx="96" cy="330" r="40" />
        <circle cx="140" cy="356" r="32" /><circle cx="178" cy="372" r="24" />
        <path d="M96 370 V448 M60 384 V452 M140 388 V445" />
      </g>
      <g stroke="#D5B27B" strokeWidth="1.4" opacity="0.85">
        <path d="M200 452 V350" /><path d="M193 350 H207 L204 336 H196 Z" />
        <path d="M440 440 V352" /><path d="M433 352 H447 L444 338 H436 Z" />
      </g>
    </svg>
  );
}

const iconProps: IconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

function IconBirrete(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M22 10 12 5 2 10l10 5 10-5Z" />
      <path d="M6 12v5c3 2 9 2 12 0v-5" />
    </svg>
  );
}
function IconMaletin(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M3 13h18" />
    </svg>
  );
}
function IconCredencial(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16c.6-1.4 1.7-2 3-2s2.4.6 3 2" />
      <path d="M15 10h3M15 13h3" />
    </svg>
  );
}
function IconCandado(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
function IconOjo(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function IconOjoCerrado(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.1A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.6M6.4 7.6A17 17 0 0 0 2.5 12S6 18 12 18a9.6 9.6 0 0 0 4-.9" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  );
}
function IconChevron(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
function IconFlecha(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}
function IconAyuda(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6" />
      <path d="M12 17h.01" />
    </svg>
  );
}
