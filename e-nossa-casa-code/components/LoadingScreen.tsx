import HouseLogo from "./HouseLogo";

// Tela de carregamento do Dashboard: em vez de um "Carregando..." solto no
// canto, mostra o esqueleto da própria tela (saudação, progresso de hoje,
// acesso rápido e código da casa) pulsando nas cores do app. Assim a página
// não "pula" quando os dados chegam e a espera parece bem mais curta.

function Bar({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-full bg-gray-200/80 ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Carregando sua casa">
      <span className="sr-only">Carregando sua casa…</span>

      {/* Saudação */}
      <div className="flex items-center gap-3 mb-5">
        <span className="w-12 h-12 shrink-0 rounded-full bg-watermelon-soft flex items-center justify-center">
          <span className="animate-[housePulse_1.6s_ease-in-out_infinite]">
            <HouseLogo size={26} />
          </span>
        </span>
        <div className="space-y-2">
          <Bar className="h-3 w-24" />
          <Bar className="h-5 w-44" />
        </div>
      </div>

      {/* Progresso de hoje */}
      <section className="rounded-3xl border border-black/[0.04] bg-white p-5 md:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.04)] mb-6">
        <div className="flex justify-between mb-3">
          <Bar className="h-3.5 w-32" />
          <Bar className="h-3.5 w-24" />
        </div>
        <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
          <div className="h-full w-1/3 rounded-full bg-watermelon animate-[loadingBar_1.2s_ease-in-out_infinite]" />
        </div>
        <Bar className="h-3 w-52 mt-3" />
      </section>

      {/* Acesso rápido */}
      <Bar className="h-3 w-28 mx-1 mb-3" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-3xl border border-black/[0.04] bg-white p-4 shadow-[0_2px_16px_rgba(0,0,0,0.04)]"
            style={{ animationDelay: `${i * 90}ms` }}
          >
            <span className="block w-10 h-10 rounded-full bg-watermelon-soft animate-pulse" />
            <Bar className="h-4 w-20 mt-3" />
            <Bar className="h-3 w-24 mt-2" />
          </div>
        ))}
      </div>

      {/* Código da casa */}
      <div className="rounded-full border border-black/[0.04] bg-white px-4 py-3.5 shadow-[0_2px_16px_rgba(0,0,0,0.04)] flex items-center justify-between">
        <Bar className="h-3.5 w-48" />
        <Bar className="h-3.5 w-14" />
      </div>

      <p aria-hidden className="text-center text-sm text-muted mt-6">
        Preparando sua casa<span className="animate-pulse">…</span>
      </p>
    </div>
  );
}

// Carregamento de tela cheia (ex.: indo para o login): logo pulsando,
// texto curto e barrinha indeterminada nas cores do app.
export function FullScreenLoading({ text }: { text: string }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={text}
      className="flex min-h-screen flex-col items-center justify-center gap-4 px-6"
    >
      <span className="w-20 h-20 rounded-full bg-watermelon-soft flex items-center justify-center">
        <span className="animate-[housePulse_1.6s_ease-in-out_infinite]">
          <HouseLogo size={44} />
        </span>
      </span>
      <p className="text-sm text-muted">{text}</p>
      <div className="h-1.5 w-36 rounded-full bg-gray-100 overflow-hidden">
        <div className="h-full w-1/3 rounded-full bg-watermelon animate-[loadingBar_1.2s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
