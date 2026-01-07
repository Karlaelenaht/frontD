import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const [curp, setCurp] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const { login, role } = useAuth();
  const nav = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await login(curp, password);
      const r = localStorage.getItem("role") ?? role ?? "user";
      nav(r === "admin" ? "/admin" : "/user");
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? "Login falló");
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card card-pad auth-card">
        <div style={{ marginBottom: 14 }}>
          <div className="brand" style={{ justifyContent: "space-between" }}>
            <span>BlueBank</span>
            <span className="badge">Secure</span>
          </div>
          <h1 className="h1" style={{ marginTop: 14 }}>Iniciar sesión</h1>
          <p className="p">Accede con tu CURP y contraseña.</p>
        </div>

        <form onSubmit={onSubmit} className="stack">
          <input className="input" placeholder="CURP" value={curp} onChange={(e) => setCurp(e.target.value)} />
          <input className="input" placeholder="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {err && <div className="alert">{err}</div>}
          <button className="btn btn-primary" type="submit">Entrar</button>
        </form>

        <p className="p" style={{ marginTop: 14 }}>
          ¿No tienes cuenta? <Link className="small-link" to="/register">Regístrate</Link>
        </p>
      </div>
    </div>
  );
}