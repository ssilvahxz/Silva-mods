"use client";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
function Form() {
  const token = useSearchParams().get("token") || "";
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const router = useRouter();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) });
    const j = await r.json();
    if (!r.ok) return setMsg(j.error);
    router.push("/login");
  }
  return (
    <form onSubmit={submit} className="glass mx-auto max-w-md space-y-4 rounded-3xl p-6">
      <h1 className="text-2xl font-black">Nova senha</h1>
      <input type="password" required placeholder="Nova senha" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className="glow-btn w-full rounded-xl py-3 font-bold">Salvar</button>
      {msg && <p className="text-sm text-red-400">{msg}</p>}
    </form>
  );
}
export default function Page() { return <Suspense><Form /></Suspense>; }
