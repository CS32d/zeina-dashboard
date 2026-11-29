import { useState } from "react";
import { authApi, eventTypesApi, itemsApi, packagesApi, usersApi, walletApi } from "@/services";
import { useAuthStore } from "@/stores/auth.store";

// صفحة مؤقتة لتجربة الـ API بلا تصميم. احذفها (وسطر المسار) قبل الإنتاج.
type Call = () => Promise<unknown>;

export default function ApiPlaygroundPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("Test User");
  const [amount, setAmount] = useState("10");
  const [log, setLog] = useState<{ label: string; ms: number; ok: boolean; body: unknown }[]>([]);
  const s = useAuthStore();

  async function run(label: string, fn: Call) {
    const t = performance.now();
    try {
      const r = await fn();
      setLog((l) => [{ label, ms: Math.round(performance.now() - t), ok: true, body: r }, ...l]);
      return r;
    } catch (e: unknown) {
      const err = e as { response?: { status?: number; data?: unknown }; message?: string };
      setLog((l) => [
        { label, ms: Math.round(performance.now() - t), ok: false,
          body: { status: err.response?.status, data: err.response?.data, message: err.message } },
        ...l,
      ]);
    }
  }

  const login = () =>
    run("auth.login + profile", async () => {
      const r = await authApi.login({ email, password });
      useAuthStore.getState().setSession(r.data);
      const me = await authApi.profile();
      useAuthStore.getState().setUser(me.data);
      return { tokens: "saved", me: me.data };
    });

  const b = (label: string, fn: Call) => (
    <button key={label} onClick={() => run(label, fn)} style={{ margin: 3 }}>{label}</button>
  );

  return (
    <div style={{ padding: 16, fontFamily: "monospace", direction: "ltr" }}>
      <h2>API Playground (dev)</h2>
      <p>
        base: {String(import.meta.env.VITE_API_URL)} | logged in: {s.accessToken ? "yes" : "no"} |
        user: {s.user?.email ?? "-"} ({s.user?.role ?? "-"}) | sessionVersion: {s.sessionVersion}
      </p>

      <fieldset>
        <legend>Auth</legend>
        <input placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />{" "}
        <input placeholder="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />{" "}
        <input placeholder="name (register)" value={name} onChange={(e) => setName(e.target.value)} />
        <div>
          {b("register", () => authApi.register({ name, email, password }))}
          <button onClick={login} style={{ margin: 3 }}>login</button>
          {b("profile", () => authApi.profile())}
          {b("sessions", () => authApi.sessions())}
          {b("logout", async () => { try { return await authApi.logout(); } finally { useAuthStore.getState().clearSession(); } })}
          <button
            style={{ margin: 3 }}
            onClick={() =>
              // اختبار التجديد: أفسد الـ access token ثم اطلب profile، يجب أن يجدد تلقائيا
              run("test refresh (corrupt access token)", async () => {
                useAuthStore.setState({ accessToken: "broken" });
                return authApi.profile();
              })
            }
          >
            test refresh
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend>Read</legend>
        {b("wallet.me", () => walletApi.me())}
        {b("wallet.transactions", () => walletApi.transactions())}
        {b("eventTypes.list", () => eventTypesApi.list())}
        {b("items.list", () => itemsApi.list())}
        {b("packages.list", () => packagesApi.list())}
        {b("users.list (admin)", () => usersApi.list())}
      </fieldset>

      <fieldset>
        <legend>Write (يغيّر بيانات الخادم)</legend>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: 70 }} />{" "}
        {b("wallet.topup", () => walletApi.topup({ amount: Number(amount) }))}
      </fieldset>

      <button onClick={() => setLog([])}>clear log</button>
      {log.map((l, i) => (
        <pre key={i} style={{ background: l.ok ? "#e8f7ea" : "#fde8e8", padding: 8, overflow: "auto", color: "#111" }}>
          {l.ok ? "OK " : "ERR"} {l.label} ({l.ms}ms){"\n"}
          {JSON.stringify(l.body, null, 2)}
        </pre>
      ))}
    </div>
  );
}
