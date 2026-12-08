import Link from "next/link";
import HouseLogo from "@/components/HouseLogo";
export default function Home() {
  return (<main className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
    <span className="rounded-full bg-watermelon-soft text-watermelon text-xs font-semibold px-3 py-1">Em período de teste</span>
    <HouseLogo size={84} />
    <h1 className="text-4xl md:text-5xl font-bold tracking-tight mt-5">É Nossa Casa</h1>
    <p className="text-muted mt-3 max-w-md text-[15px] leading-relaxed">Gestão doméstica colaborativa: tarefas, pontos, compras, pets, despesas, feed e chat — tudo numa casa só.</p>
    <div className="flex flex-wrap justify-center gap-3 mt-8">
      <Link href="/auth" className="rounded-full bg-watermelon px-6 py-3 text-white font-semibold shadow-[0_6px_16px_rgba(255,56,92,0.35)] transition hover:bg-watermelon-dark">Entrar / Criar conta</Link>
      <Link href="/dashboard" className="rounded-full border border-gray-200 bg-white px-6 py-3 font-medium transition hover:bg-gray-50">Ir para o app</Link>
    </div>
    <p className="text-xs text-gray-400 mt-10"><Link className="underline" href="/privacidade">Política de Privacidade</Link></p>
  </main>);
}
