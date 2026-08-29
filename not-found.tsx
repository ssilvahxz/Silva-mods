import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-4xl font-black">Página não encontrada</h1>
      <p className="mt-2 text-zinc-400">Esse add-on ou rota não existe.</p>
      <Link href="/" className="glow-btn mt-6 inline-block rounded-xl px-5 py-3 font-bold">
        Voltar ao início
      </Link>
    </div>
  );
}
