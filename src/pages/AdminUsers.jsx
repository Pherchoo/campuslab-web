import { useState } from "react";
import { useAdmin } from "../context/AdminState";
import { matchesSearch } from "../utils/admin";
import { Alert, Loading } from "../components/Feedback";
import AdminEditor from "../components/AdminEditor";
import Icon from "../components/Icon";
export default function AdminUsers() {
  const data = useAdmin(),
    [search, setSearch] = useState(""),
    [role, setRole] = useState("all"),
    [target, setTarget] = useState(null),
    [message, setMessage] = useState("");
  if (data.loading) return <Loading text="Consultando usuarios…" />;
  const rows = data.users.filter(
    (u) =>
      (role === "all" || u.rol === role) &&
      matchesSearch(u, search, ["nombre", "matricula", "email"]),
  );
  return (
    <>
      <header className="page-header">
        <div>
          <h1>Usuarios y roles</h1>
          <p>
            Consulta las cuentas del equipo y administra sus permisos de acceso.
          </p>
        </div>
      </header>
      <Alert>{data.error}</Alert>
      <Alert success>{message}</Alert>
      <div className="admin-toolbar">
        <input
          className="search"
          aria-label="Buscar usuarios"
          placeholder="Buscar nombre, matrícula o correo…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="btn"
          aria-label="Filtrar por rol"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="all">Todos los roles</option>
          <option value="USER">USER · Estudiante</option>
          <option value="ADMIN">ADMIN · Administrador</option>
        </select>
        <button
          className="btn"
          onClick={data.refresh}
          disabled={data.refreshing}
        >
          <Icon name="refresh" />
          {data.refreshing ? "Actualizando…" : "Actualizar"}
        </button>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Matrícula</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td data-label="Usuario">
                    {u.nombre}
                    <small>{u.email}</small>
                  </td>
                  <td data-label="Matrícula">{u.matricula}</td>
                  <td data-label="Rol">
                    <span className="badge blue">{u.rol}</span>
                  </td>
                  <td data-label="Estado">
                    {u.activo ? "Activo" : "Inactivo"}
                  </td>
                  <td className="actions" data-label="Acción">
                    <button
                      className="btn"
                      disabled={u.id === data.currentUser.id}
                      onClick={() => {
                        setMessage("");
                        setTarget(u);
                      }}
                    >
                      Cambiar rol
                    </button>
                    {u.id === data.currentUser.id && (
                      <p className="admin-role-note">Tu cuenta</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p className="admin-empty muted">
            No hay usuarios que coincidan con la búsqueda.
          </p>
        )}
      </section>
      {target && (
        <AdminEditor
          kind="role"
          target={target}
          onClose={() => setTarget(null)}
          onSuccess={setMessage}
        />
      )}
    </>
  );
}
