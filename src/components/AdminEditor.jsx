import { useState } from "react";
import { useAdmin } from "../context/AdminState";
import {
  validateComputer,
  validateEquipment,
  validateRole,
} from "../utils/admin";
import Modal from "./Modal";
import { Alert } from "./Feedback";
export default function AdminEditor({
  kind,
  target = null,
  onClose,
  onSuccess,
}) {
  const { labs, createComputer, createEquipment, changeRole, currentUser } =
    useAdmin();
  const [values, setValues] = useState({
      numeroInventario: "",
      laboratorio: "",
      especificaciones: "",
      perifericosIncluidos: "Monitor, Teclado, Mouse",
      tipo: "Proyector",
      numeroSerie: "",
      rol: target?.rol === "ADMIN" ? "USER" : "ADMIN",
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const title =
    kind === "computer"
      ? "Registrar computadora"
      : kind === "equipment"
        ? "Registrar equipo periférico"
        : "Cambiar rol de usuario";
  const handleChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setError("");
  };
  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    const message =
      kind === "computer"
        ? validateComputer(values)
        : kind === "equipment"
          ? validateEquipment(values)
          : validateRole(currentUser, target, values.rol);
    if (message) {
      setError(message);
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (kind === "computer") await createComputer(values);
      else if (kind === "equipment") await createEquipment(values);
      else await changeRole(target, values.rol);
      onSuccess(
        kind === "role"
          ? "El rol se actualizó correctamente."
          : "El equipo se registró correctamente.",
      );
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function field(name, label, placeholder, { multiline = false } = {}) {
    return (
      <div className="field">
        <label htmlFor={name}>{label}</label>
        {multiline ? (
          <textarea
            id={name}
            name={name}
            value={values[name]}
            onChange={handleChange}
            disabled={busy}
            required
            placeholder={placeholder}
          />
        ) : (
          <input
            id={name}
            name={name}
            value={values[name]}
            onChange={handleChange}
            disabled={busy}
            required={name !== "perifericosIncluidos"}
            placeholder={placeholder}
            list={name === "laboratorio" ? "admin-labs" : undefined}
          />
        )}
      </div>
    );
  }
  return (
    <Modal
      title={title}
      busy={busy}
      onClose={onClose}
      formId="admin-form"
      footer={
        <button className="btn primary" form="admin-form" disabled={busy}>
          {busy
            ? "Guardando…"
            : kind === "role"
              ? "Guardar cambio"
              : "Registrar equipo"}
        </button>
      }
    >
      <form
        id="admin-form"
        className="admin-form"
        onSubmit={handleSubmit}
        aria-busy={busy}
      >
        <Alert>{error}</Alert>
        {kind === "role" ? (
          <>
            <p className="muted">
              Actualiza los permisos de <strong>{target.nombre}</strong>.
            </p>
            <p className="form-note">
              {target.email} · Rol actual: {target.rol}
            </p>
            <div className="field" style={{ marginTop: 24 }}>
              <label htmlFor="rol">Nuevo rol</label>
              <select
                id="rol"
                name="rol"
                value={values.rol}
                onChange={handleChange}
                disabled={busy}
              >
                <option value="USER">USER · Estudiante</option>
                <option value="ADMIN">ADMIN · Administrador</option>
              </select>
            </div>
            <div className="notice">
              ADMIN permite registrar equipos, liberar sesiones de otros
              usuarios y gestionar roles.
            </div>
          </>
        ) : (
          <>
            <datalist id="admin-labs">
              {labs.map((l) => (
                <option key={l} value={l} />
              ))}
            </datalist>
            {kind === "computer" ? (
              <>
                {field(
                  "numeroInventario",
                  "Número de inventario",
                  "Ej. UTR-PC-A09",
                )}
                {field("laboratorio", "Laboratorio", "Ej. Lab-A")}
                {field(
                  "especificaciones",
                  "Especificaciones",
                  "Procesador, memoria RAM y almacenamiento",
                  { multiline: true },
                )}
                {field(
                  "perifericosIncluidos",
                  "Periféricos incluidos",
                  "Monitor, Teclado, Mouse",
                )}
                <p className="form-note">Separa los periféricos con comas.</p>
              </>
            ) : (
              <>
                <div className="field">
                  <label htmlFor="tipo">Tipo de equipo</label>
                  <select
                    id="tipo"
                    name="tipo"
                    value={values.tipo}
                    onChange={handleChange}
                    disabled={busy}
                  >
                    {["Proyector", "Switch", "Cable HDMI"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                {field("numeroSerie", "Número de serie", "Ej. EPS-12345")}
                {field("laboratorio", "Laboratorio", "Ej. Lab-A")}
              </>
            )}
          </>
        )}
      </form>
    </Modal>
  );
}
