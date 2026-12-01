# Painel-Lead — contexto do projeto

Gerenciador de leads (CRM simples, single-user) para prospecção de transportadoras. Usa a identidade visual do design system **PainelLog**.

## Stack e comandos (mesmo padrão do HTN.PainelLog em `C:\holtenioPainelLog`)
- Next.js 16 (App Router, server actions) + React 19 + Drizzle ORM + `postgres.js` + Postgres. Login JWT em cookie (`jose` + `bcryptjs`).
- **Banco principal: Supabase, região São Paulo (`sa-east-1`)**, via Session pooler (`aws-0-sa-east-1.pooler.supabase.com:5432`, usuário `postgres.<ref>`). A conexão direta `db.<ref>.supabase.co` só tem IPv6 e não funciona na rede do usuário. Senha com caracteres especiais precisa ir URL-encoded no `.env.local` (`#` cru vira comentário no dotenv). O Postgres local (banco `Lead`) fica comentado no `.env.local` como alternativa.
- Trocar o `DATABASE_URL` exige reiniciar o `next dev` (o client do banco fica em cache no `globalThis`).
- **Não usar o Transaction pooler (porta 6543)**: com `postgres.js` ele trava quando várias consultas sem parâmetro (ex.: `count()` sem filtro) ficam na fila da mesma conexão — o dashboard fica pendurado (testado em 2026-12-01). O Session pooler tem só ~15 vagas no projeto todo, por isso `lib/db/index.ts` usa no máximo 3 conexões por processo com `idle_timeout` de 20 s. Se aparecer `EMAXCONNSESSION`, procurar processos segurando conexões (ex.: `next dev` antigo órfão).
- Produção: Vercel (`lead.painellogapp.com.br`), deploy automático pela `main`, funções em `gru1` (São Paulo, via `vercel.json`). O layout `app/(app)/layout.tsx` é `force-dynamic` — o build não pode consultar o banco.
- `npm run dev` — cria o banco se faltar, `drizzle-kit push`, seed e sobe o app em **http://localhost:3001** (porta 3001 para rodar junto do PainelLog na 3000).
- `npm run db:setup` (só banco) · `npm run build` · `npm run typecheck`.
- `npm run db:importar -- "arquivo.xlsx" --origem "Nome" [--ignorar-inativas] [--simular]` — importação pela linha de comando.
- `.env.local` (fora do git): `DATABASE_URL`, `AUTH_SECRET`. Modelo em `.env.example`.
- Usuário inicial: o seed cria `admin@lead.com` (senha em `scripts/seed.ts`) **só se a tabela `usuario` estiver vazia**; nome/e-mail/senha se trocam em `/perfil` (link no nome, no topo).

## Estrutura
- `lib/db/schema.ts` — tabelas `usuario`, `lead`, `interacao` (histórico), `lembrete` (agenda), `template`, `link`. Todas com RLS habilitado.
- `lib/queries.ts` — leituras (lista/kanban/detalhe/agenda/quentes/dashboard). `lib/leads.ts` — status, rótulos, templates, links wa.me/mailto (seguro no cliente). `lib/format.ts` — datas no fuso America/Sao_Paulo, `parseValorBR`, telefones.
- `lib/importar.ts` + `lib/importar-campos.ts` — importação de planilha (usada pela tela `/leads/importar` e pelo script CLI).
- `app/(app)/` — telas autenticadas: dashboard, leads (lista + kanban), leads/[id], leads/importar, quentes, agenda, templates, links. Mutations em `actions.ts` de cada pasta; toda action chama `exigirSessao()`.
- `app/lead.css` — componentes do app (timeline, kanban, agenda…), só com tokens do `globals.css`. Não editar `globals.css` (cópia do PainelLog).
- `mock/index.html` — mock estático original (referência visual).

## Regras de negócio
- Funil (`lead.status`): novo → em_contato → quente → negociando → ganho. Encerrados (`ENCERRADOS` em `lib/leads.ts`): `perdido` = falei e disseram não; `infrutifero` = não consegui contato. Encerrar só pelo modal "Encerrar lead" (exige motivo); somem das listas/kanban/agenda/busca, mantêm histórico, podem ser reabertos (volta para `novo` se nunca houve contato, senão `em_contato`). Conversão ignora infrutíferos. "Quentes" = quente + negociando.
- Filtro "Contato" (`canal`): whatsapp / email / ambos / nenhum. Na base atual todo lead com WhatsApp também tem e-mail; 273 não têm nenhum dos dois.
- Histórico (`interacao`) é append-only. Gerado automaticamente: mudança de etapa, alteração de contato/cargo/e-mail/telefone/WhatsApp (valor antigo → novo), envio de template, conclusão de lembrete, importação.
- Primeiro contato registrado (WhatsApp/ligação/e-mail/reunião) move de `novo` para `em_contato` sozinho e atualiza `ultimo_contato_em`.
- Marcar perdido encerra os lembretes pendentes. `ganho_em` alimenta "ganhos no mês".
- Próximo retorno = menor lembrete pendente (calculado, não armazenado).
- Importação: deduplica por `perfil_url` (link Transvias, único) → CNPJ → nome+telefone. CNPJ **não** é único (a planilha repete CNPJ). Site com lixo de raspagem (`#m-more`) é descartado.
- Base atual: 509 transportadoras de `transportadoras_transvias_SP_enriquecido.xlsx` (origem "Transvias SP"); planilha não tem coluna de pessoa de contato.

## Design system PainelLog
- CSS oficial: `app/globals.css` (copiado de `C:\holtenioPainelLog\app\globals.css`; a origem está só na máquina do usuário). Importar no layout raiz (`app/layout.tsx`: `import "./globals.css"`).
- Prompt original com instruções e lista de arquivos de referência: `docs/prompt-css-painellog.md`.
- Fonte Exo 2 já vem via `@import` no topo do CSS.
- Assets de marca (logo, favicons) ainda NÃO estão no projeto; precisam ir para `public/`: `painellog-logo.png`, `painellog-logo.webp`, `painellog-logo-branco.png`, `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-512.png`. O usuário precisa fornecê-los. Há também `assets/painellog-logo.webp` no repo `RodrigoVicenteDev/PainelLogLandingPage`.
- Referências de layout na origem (só na máquina do usuário): `DESIGN.md`, `app/login/page.tsx`, `app/(app)/layout.tsx`, `app/layout.tsx`.

## Regras de uso do CSS (resumo)
- **Cores da marca:** `--navy #0B2378` (títulos, secundário), `--orange #FF6320` (ação/destaque), `--blue #1580DB` (foco/KPI), `--purple #8A6FA0`; `--gradient` laranja→roxo→azul em linhas de destaque.
- **Superfícies:** `--bg #F4F6FA`, `--surface #fff`, `--surface-alt #F7F9FD`, `--border #D9DFEB`, `--divider #E3E8F2`. **Texto:** `--text`, `--text-2..4`.
- **Status:** pares `--ok/warn/alert/danger/info/neutral` `-bg` e `-fg` (usados por `.badge-*`).
- **Formas:** `--radius 10px`, `--radius-md 16px`, `--radius-lg 22px`, `--shadow` suave navy.
- **Tipografia:** Exo 2, body 14px/1.5. `h1,h2,h3` em navy, itálico, peso 800. `.page-head h2` ganha ponto laranja ao final (`::after "."`), assim como `.login-title`.
- **Layout:** `.container` (max 1140px, padding 20px), `.stack` (coluna, gap 14px), `.filters`, `.filters-bar`, `.form-grid`, `.kpi-row`.
- **Header:** `.topbar` (76px, linha de gradiente 3px embaixo), `.logo-img`/`.logo-wrap`/`.logo-tag`, `.nav` com `a.active` (sublinhado laranja), `.topbar-right`, `.user-chip`, `.user-avatar`.
- **Componentes:** `.card`; botões `.btn` (laranja, primário), `.btn-secondary` (navy), `.btn-outline`, `.btn-ghost`, modificador `.btn-sm`; campos `label.field` + `input/select/textarea` (foco azul com anel `--info-bg`); tabelas `table.tbl` (+ `tr.grupo`, `.r`, `.num`); `.badge` + `.badge-ok|warn|alert|danger|info|neutral`; `.kpi` (borda superior azul 4px); utilitários `.muted`, `.err`, `.in`, `.out`, `.gradient-line`.
- **Login:** `.login-wrap`, `.login-card`, `.login-body`, `.login-logo`, `.login-title`, `.login-sub`, `.login-foot`.
- Sem breakpoints definidos; responsividade vem de `auto-fit/minmax` nos grids.
- Ao criar telas novas, reutilizar essas classes e variáveis; não inventar cores nem raios fora dos tokens.

## Referência secundária
O CSS da landing/blog (`assets/painellog.css` no repo `PainelLogLandingPage`) usa tokens com prefixo `--pl-*` e mesma paleta; serve só para páginas de marketing/blog, não para o app.
