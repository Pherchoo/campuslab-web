import { Link } from "react-router-dom";
export default function Restricted() {
  return (
    <section className="panel empty" role="alert">
      <h1>Acceso restringido</h1>
      <p className="muted">
        Esta sección está disponible solo para administradores.
      </p>
      <Link className="btn primary" to="/laboratorios">
        Volver a laboratorios
      </Link>
    </section>
  );
}
