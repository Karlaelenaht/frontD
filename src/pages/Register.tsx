import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/auth";

export default function Register() {
  const [curp, setCurp] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const nav = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (password !== password2) return setErr("Las contraseñas no coinciden");
    try {
      await registerUser({ curp, name, password });
      nav("/login");
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? "Registro falló");
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card card-pad auth-card">
        <div style={{ marginBottom: 14 }}>
          <div className="brand" style={{ justifyContent: "space-between" }}>
            <span>BlueBank</span>
            <span className="badge">Nuevo usuario</span>
          </div>
          <h1 className="h1" style={{ marginTop: 14 }}>Crear cuenta</h1>
          <p className="p">Regístrate para operar tu cuenta.</p>
        </div>

        <form onSubmit={onSubmit} className="stack">
          <input className="input" placeholder="CURP" value={curp} onChange={(e) => setCurp(e.target.value)} />
          <input className="input" placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input" placeholder="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <input className="input" placeholder="Confirmar contraseña" type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} />
          {err && <div className="alert">{err}</div>}
          <button className="btn btn-primary" type="submit">Crear cuenta</button>
        </form>

        <p className="p" style={{ marginTop: 14 }}>
          ¿Ya tienes cuenta? <Link className="small-link" to="/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}