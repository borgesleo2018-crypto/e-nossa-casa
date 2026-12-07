import Link from "next/link";
import HouseLogo from "@/components/HouseLogo";
export default function Home() {
  return (<main className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
    <HouseLogo size={72} />
    <h1 className="text-4xl font-bold mt-4">É Nossa Casa</h1>
    <p className="text-muted mt-2 max-w-md">Gestão doméstica colaborativa: tarefas, pontos, compras, pets, despesas, feed e chat — tudo numa casa só.</p>
    <div className="flex gap-3 mt-6">
      <Link href="/auth" className="rounded-xl bg-watermelon px-5 py-3 text-white font-semibold">Entrar / Criar conta</Link>
      <Link href="/dashboard" className="rounded-xl border px-5 py-3">Ir para o app</Link>
    </div>
  </main>);
}
