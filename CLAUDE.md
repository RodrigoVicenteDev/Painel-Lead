# Painel-Lead — contexto do projeto

Projeto novo (começa do zero). Usa a identidade visual do design system **PainelLog**.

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
