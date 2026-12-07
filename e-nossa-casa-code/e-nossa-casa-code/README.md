# É Nossa Casa 🏠

Plataforma premium de gestão doméstica colaborativa — web e mobile via PWA.
Visual minimalista branco com rosa watermelon **#FF385C**, logo de casinha com coração branco (estilo Airbnb).

## Módulos

| Módulo | O que faz |
|---|---|
| Dashboard | Resumo da casa, ranking top 3, tarefas recentes, próximos eventos, atalhos. Criação da casa (o criador vira admin) + seed de 4 recompensas e categorias de despesa. |
| Moradores | Lista com papel (admin/morador) e pontos, ajuste de pontos (admin), convite por e-mail com código, entrar com código, copiar/excluir convite. |
| Tarefas | CRUD de tarefas recorrentes (diária/semanal/mensal/única) com pontos. Concluir chama a função `complete_task` no banco: registra a conclusão, soma os pontos e grava a transação em uma única transação. |
| Ranking | Pódio top 3, medalhas por faixa (Ouro/Prata/Bronze/Iniciante) e extrato de `points_transactions`. |
| Loja | CRUD de recompensas (admin) e resgate via `redeem_reward` — debita pontos e **recusa se o saldo for insuficiente** (sem saldo negativo). |
| Compras | Lista por categoria, marcar como comprado, filtro por categoria, excluir. |
| Desejos | Título, prioridade (baixa/média/alta) e preço. |
| Pets | Cadastro, histórico de cuidados (banho, vacina, veterinário...) e lembretes com data/hora. |
| Despesas | Total, total do mês, média por morador e gráfico por categoria. |
| Agenda | Eventos com data/hora, em ordem cronológica. |
| Mural | Avisos, com fixar/desafixar. |
| Notificações | Lista gerada por ações da casa, marcar todas como lidas. |
| Feed | Posts de texto e/ou foto (upload para o bucket `feed-photos`, até 10 MB), curtidas, comentários e exclusão dos próprios posts. |
| Chat | Grupo da casa, atualização a cada 5 s, exclusão das próprias mensagens. |
| Muse ✦ | Assistente local da casa: responde com os dados reais do Supabase (pontos, tarefas, compras, despesas, ranking, pets, eventos, recompensas, feed) por regras de palavras-chave, com sugestões rápidas. |

## Stack

Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, Storage, RLS).

## 1. Criar o projeto no Supabase

1. Em [supabase.com](https://supabase.com) crie um projeto (região próxima, ex.: São Paulo).
2. Anote em **Project Settings → API**: `Project URL` e `anon public key`.
3. Em **SQL Editor → New query**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
   - Isso cria as 28 tabelas, índices, RLS por casa, as funções `complete_task` e `redeem_reward` e o bucket `feed-photos`.
   - O seed de recompensas está comentado no fim do `schema.sql`: rode-o trocando `SUA-CASA-UUID` pelo id da casa (ou deixe o app criar as 4 recompensas automaticamente ao criar a casa no Dashboard).
4. **Authentication → Providers → Email**: deixe o e-mail habilitado. Em **URL Configuration**, coloque o Site URL do deploy (ex.: `https://seu-app.vercel.app`) — sem isso, os links de confirmação de e-mail apontam para localhost.
5. **Storage**: o bucket `feed-photos` é criado pelo schema e é público para leitura; o upload exige usuário autenticado.

## 2. Configurar variáveis

```bash
cp .env.example .env.local
# edite .env.local com os valores reais do seu projeto
```

| Variável | Onde | Uso |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API | Cliente e servidor |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API | Cliente (pública, mas limitada pelo RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API (service_role) | **Somente servidor** — nunca exponha no cliente nem commite |
| `RESEND_API_KEY` *(opcional)* | [resend.com](https://resend.com) | Envio automático de convites por e-mail via `app/api/invite` |
| `EMAIL_FROM` *(opcional)* | — | Remetente dos convites, ex.: `É Nossa Casa <convites@seudominio.com>` |
| `NEXT_PUBLIC_APP_URL` | — | URL pública do app, usada no texto do convite |

> **Convites por e-mail:** sem `RESEND_API_KEY`, a rota `/api/invite` **não afirma** um envio que não ocorreu — ela devolve um link `mailto:` com assunto e texto prontos para o administrador enviar pelo próprio e-mail. Com a chave configurada, o envio é feito pelo Resend e o status do convite vira `email_sent`.

## 3. Rodar localmente

```bash
npm install
npm run dev
# abra http://localhost:3000
```

1. Crie uma conta em **Entrar / Criar conta** (e-mail + senha, mín. 6 caracteres).
2. No Dashboard, crie a casa — você vira administrador e as 4 recompensas iniciais são criadas.
3. Em **Moradores**, convide os demais por e-mail (ou copie o código). Cada morador cria a própria conta e entra com o código, ou pelo link do convite.

## 4. Deploy na Vercel

1. Suba este projeto para um repositório Git (GitHub/GitLab).
2. Em [vercel.com](https://vercel.com) → **Add New → Project** → importe o repositório.
3. Em **Environment Variables**, adicione as mesmas variáveis do `.env.local` (incluindo `SUPABASE_SERVICE_ROLE_KEY` e, se quiser, `RESEND_API_KEY`).
4. Clique em **Deploy**. A Vercel detecta o Next.js sozinha; nenhum comando extra é necessário.
5. Depois do deploy, volte ao Supabase e ajuste o **Site URL** do Auth para a URL da Vercel.

## PWA

`public/manifest.json` + `public/sw.js` (service worker básico) já estão incluídos. No celular, use **Adicionar à tela inicial** para instalar o app. Os ícones `public/icons/icon-192.png` e `icon-512.png` são placeholders gerados a partir da logo — substitua-os pela arte final se preferir. Para Web Push de verdade, cadastre as chaves VAPID e implemente o envio usando a tabela `push_subscriptions` (veja “Simplificações”).

## Segurança

- **RLS ativado em todas as tabelas**, com isolamento por `home_id`: um usuário só lê/escreve dados das casas das quais é membro (`is_member` / `is_admin`).
- Pontos e resgates passam pelas funções `complete_task` e `redeem_reward` no banco (transação única, sem saldo negativo).
- A `service_role` só é usada no servidor (`lib/supabase/server.ts`, rota `/api/invite`).
- Formulários validam e-mail, valores > 0 e campos obrigatórios; erros e sucessos aparecem em toasts.

## Simplificações (declaradas)

1. **Muse local por regras** — a aba Muse responde por palavras-chave sobre os dados da casa, sem LLM. Para IA generativa, crie `app/api/muse/route.ts` chamando o provedor de sua escolha com o contexto da casa e troque a função `answer()` em `app/(app)/muse/page.tsx` por uma chamada a essa rota.
2. **Web Push** — a tabela `push_subscriptions` existe e o service worker está registrado, mas não há cadastro de assinatura nem envio de notificações push; as notificações do app são as da tabela `notifications` (in-app).
3. **E-mail de convite** — sem `RESEND_API_KEY`, o envio é manual via `mailto:` (o app nunca finge que enviou). Com a chave, o envio é automático.
4. **Realtime** — o chat atualiza por polling a cada 5 s. Para tempo real de verdade, assine os canais do Supabase Realtime em `chat/page.tsx` e `feed/page.tsx`.
5. **Ícones PWA** — `icon-192.png` e `icon-512.png` são placeholders simples; troque pela arte final.
6. **Auditoria** — `audit_logs` é gravado nas principais ações (criação da casa, convites, resgates); não há tela dedicada de auditoria — consulte a tabela no Supabase.

## Estrutura

```
app/                  # Next.js App Router
  page.tsx            # landing
  auth/page.tsx       # login / cadastro (Supabase Auth)
  (app)/              # área logada (Nav + Toast)
    dashboard/ moradores/ tarefas/ ranking/ loja/ compras/ desejos/
    pets/ despesas/ calendario/ mural/ notificacoes/ feed/ chat/ muse/
  api/invite/route.ts # envio de convite (Resend ou mailto)
components/           # Toast, HouseLogo, Nav, ui (Card, botões, inputs)
lib/                  # types, supabase/client, supabase/server, home (hook useHouse), utils
supabase/schema.sql   # tabelas, índices, RLS, funções, storage, seed
public/               # manifest.json, sw.js, icons/
```
