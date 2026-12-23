import { Link } from "react-router-dom";
import { useContextoAlumno } from "../../hooks/useContextoAlumno";

export default function PerfilPage() {
  const { alumno, periodo } = useContextoAlumno();

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Ruta">
        <Link to="/alumno/materias">Inicio</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Mi perfil</span>
      </nav>

      <div className="page-heading">
        <h1>Mi perfil</h1>
        <p>Tus datos registrados en control escolar.</p>
      </div>

      <section className="card" aria-labelledby="datos-personales">
        <h2 className="card-title" id="datos-personales">
          Datos del alumno
        </h2>
        <dl className="info-grid">
          <div>
            <dt>Nombre(s)</dt>
            <dd>{alumno.nombre}</dd>
          </div>
          <div>
            <dt>Apellidos</dt>
            <dd>{alumno.apellidos}</dd>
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
            <dt>Correo</dt>
            <dd>{alumno.correo}</dd>
          </div>
          <div>
            <dt>Periodo actual</dt>
            <dd>{periodo.nombre}</dd>
          </div>
        </dl>
        <p className="muted small">¿Algún dato es incorrecto? Acude a control escolar para corregirlo.</p>
      </section>
    </div>
  );
}
