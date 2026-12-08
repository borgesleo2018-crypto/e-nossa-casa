import Link from "next/link";

export const metadata = { title: "Política de Privacidade — É Nossa Casa" };

export default function Privacidade() {
  return (
    <main className="min-h-screen bg-[#FBFAF9] text-gray-900">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <Link href="/" className="text-watermelon text-sm font-medium">← Voltar para o É Nossa Casa</Link>
        <h1 className="text-3xl font-bold tracking-tight mt-4">Política de Privacidade</h1>
        <p className="text-sm text-gray-500 mt-1">Última atualização: 07 de dezembro de 2026. O É Nossa Casa está em período de teste.</p>

        <div className="space-y-5 mt-6 text-[15px] leading-relaxed">
          <section>
            <h2 className="font-semibold text-lg">1. Quais dados coletamos</h2>
            <p>Coletamos os dados que você informa ao criar sua conta (nome e e-mail) e os dados que você registra no aplicativo: sua casa, moradores, tarefas, pontos, despesas, listas, pets, eventos, mensagens do chat e publicações do feed, incluindo fotos que você escolher publicar.</p>
          </section>
          <section>
            <h2 className="font-semibold text-lg">2. Para que usamos seus dados</h2>
            <p>Usamos seus dados apenas para fazer o aplicativo funcionar: identificar você, mostrar sua casa e seus dados apenas para os moradores da mesma casa, e manter seu progresso (tarefas, pontos e ranking). Não vendemos seus dados e não os compartilhamos com terceiros para fins de publicidade.</p>
          </section>
          <section>
            <h2 className="font-semibold text-lg">3. Quem vê seus dados</h2>
            <p>Os dados da sua casa são visíveis apenas para você e para os moradores da mesma casa. Cada casa é isolada: moradores de outra casa não veem seus dados. Fotos publicadas no feed ficam visíveis apenas dentro da sua casa.</p>
          </section>
          <section>
            <h2 className="font-semibold text-lg">4. Onde os dados ficam</h2>
            <p>Os dados são armazenados em servidores seguros (Supabase), com acesso protegido por autenticação e por regras de acesso por casa.</p>
          </section>
          <section>
            <h2 className="font-semibold text-lg">5. Seus direitos e exclusão da conta</h2>
            <p>Você pode corrigir seu nome e sua foto dentro do aplicativo, em Moradores. Você pode excluir sua conta a qualquer momento em Moradores → Sua conta → “Excluir minha conta”. A exclusão apaga sua conta e seus dados pessoais do aplicativo e não pode ser desfeita.</p>
          </section>
          <section>
            <h2 className="font-semibold text-lg">6. Crianças</h2>
            <p>O aplicativo é destinado a famílias e deve ser usado por responsáveis. Contas de menores de idade devem ser criadas e gerenciadas por um responsável.</p>
          </section>
          <section>
            <h2 className="font-semibold text-lg">7. Alterações</h2>
            <p>Se esta política mudar, a data de atualização no topo desta página será alterada. O uso contínuo do aplicativo após a mudança significa que você concorda com a nova versão.</p>
          </section>
          <section>
            <h2 className="font-semibold text-lg">8. Contato</h2>
            <p>Para dúvidas sobre esta política ou sobre seus dados, fale com o administrador da sua casa ou com o responsável pelo aplicativo.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
