import { useState } from "react";
import { authApi, eventTypesApi, itemsApi, packagesApi, usersApi, walletApi } from "@/services";
import { useAuthStore } from "@/stores/auth.store";
import { useLogin, useLogout } from "@/hooks/useAuth";

// صفحة مؤقتة لتجربة الـ API بلا تصميم. احذفها (وسطر المسار) قبل الإنتاج.
type Call = () => Promise<unknown>;

export default function ApiPlaygroundPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("Test User");
  const [amount, setAmount] = useState("10");
  const [log, setLog] = useState<{ label: string; ms: number; ok: boolean; body: unknown }[]>([]);
  const s = useAuthStore();
  const loginMutation = useLogin();
  const logoutMutation = useLogout();

  async function run(label: string, fn: Call) {
    const t = performance.now();
    try {
      const r = await fn();
      const elapsed = Math.round(performance.now() - t);
      setLog((l) => [{ label, ms: elapsed, ok: true, body: r }, ...l]);
      return r;
    } catch (e: unknown) {
      const elapsed = Math.round(performance.now() - t);
      const err = e as { response?: { status?: number; data?: unknown }; message?: string };
      setLog((l) => [
        { label, ms: elapsed, ok: false,
          body: { status: err.response?.status, data: err.response?.data, message: err.message } },
        ...l,
      ]);
    }
  }

  const login = () =>
    run("auth.login + profile", async () => {
      const me = await loginMutation.mutateAsync({
        email,
        password,
      });

      return { tokens: "saved", me };
    });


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
          <button style={{ margin: 3 }} onClick={() => void run("register", () => authApi.register({ name, email, password }))}>register</button>
          <button onClick={login} style={{ margin: 3 }}>login</button>
          <button style={{ margin: 3 }} onClick={() => void run("profile", () => authApi.profile())}>profile</button>
          <button style={{ margin: 3 }} onClick={() => void run("sessions", () => authApi.sessions())}>sessions</button>
          <button style={{ margin: 3 }} onClick={() => void run("logout", () => logoutMutation.mutateAsync())}>logout</button>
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
        <button style={{ margin: 3 }} onClick={() => void run("wallet.me", () => walletApi.me())}>wallet.me</button>
        <button style={{ margin: 3 }} onClick={() => void run("wallet.transactions", () => walletApi.transactions())}>wallet.transactions</button>
        <button style={{ margin: 3 }} onClick={() => void run("eventTypes.list", () => eventTypesApi.list())}>eventTypes.list</button>
        <button style={{ margin: 3 }} onClick={() => void run("items.list", () => itemsApi.list())}>items.list</button>
        <button style={{ margin: 3 }} onClick={() => void run("packages.list", () => packagesApi.list())}>packages.list</button>
        <button style={{ margin: 3 }} onClick={() => void run("users.list (admin)", () => usersApi.list())}>users.list (admin)</button>
      </fieldset>

      <fieldset>
        <legend>Write (يغيّر بيانات الخادم)</legend>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: 70 }} />{" "}
        <button style={{ margin: 3 }} onClick={() => void run("wallet.topup", () => walletApi.topup({ amount: Number(amount) }))}>wallet.topup</button>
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
