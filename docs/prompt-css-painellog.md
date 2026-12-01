Aplique a identidade visual do design system "PainelLog" neste projeto. Abaixo estão os
arquivos de referência (origem) e as regras completas de CSS.

> IMPORTANTE: os caminhos `C:\holtenioPainelLog\...` abaixo existem apenas na máquina de
> origem e servem só como referência. O que leva o design para o novo projeto é o BLOCO
> DE CSS no final (ele é autossuficiente). Se você não tem acesso ao disco de origem,
> ignore os caminhos e use apenas o CSS.

## Arquivos de referência (projeto original)
- CSS completo:        C:\holtenioPainelLog\app\globals.css
- Documentação:        C:\holtenioPainelLog\DESIGN.md
- Tela de login:       C:\holtenioPainelLog\app\login\page.tsx
- Header/layout app:   C:\holtenioPainelLog\app\(app)\layout.tsx
- Metadata + favicon:  C:\holtenioPainelLog\app\layout.tsx
- Logo/favicon (pasta public):
    C:\holtenioPainelLog\public\painellog-logo.png
    C:\holtenioPainelLog\public\painellog-logo.webp
    C:\holtenioPainelLog\public\painellog-logo-branco.png
    C:\holtenioPainelLog\public\favicon.ico
    C:\holtenioPainelLog\public\favicon-16x16.png
    C:\holtenioPainelLog\public\favicon-32x32.png
    C:\holtenioPainelLog\public\apple-touch-icon.png
    C:\holtenioPainelLog\public\icon-512.png

## Onde colar no novo projeto
- CSS: cole em `app/globals.css` (ou no CSS global equivalente) e importe no layout raiz.
- Logo/favicon: copie os arquivos para a pasta `public/` do novo projeto.
- Fonte Exo 2: já vem no @import no topo do CSS, não precisa instalar nada.

## Regras de CSS (conteúdo de app/globals.css)
```css
@import url("https://fonts.googleapis.com/css2?family=Exo+2:ital,wght@0,400;0,500;0,600;0,700;0,800;1,800&display=swap");

:root {
  /* marca */
  --navy: #0B2378;
  --orange: #FF6320;
  --blue: #1580DB;
  --purple: #8A6FA0;
  --gradient: linear-gradient(90deg, #FF6320 0%, #8A6FA0 50%, #1580DB 100%);

  /* superfícies */
  --bg: #F4F6FA;
  --surface: #FFFFFF;
  --surface-alt: #F7F9FD;
  --border: #D9DFEB;
  --divider: #E3E8F2;

  /* texto */
  --text: #1B2440;
  --text-2: #34405E;
  --text-3: #5B6680;
  --text-4: #7A86A3;

  /* status */
  --ok-bg: #E6F6EE; --ok-fg: #15803D; --ok: #22A55B;
  --warn-bg: #FFF4D6; --warn-fg: #A16207; --warn: #F5B82E;
  --alert-bg: #FFF1EA; --alert-fg: #C2410C;
  --danger-bg: #FDE8E8; --danger-fg: #B91C1C; --danger: #E5484D;
  --info-bg: #E7F1FC; --info-fg: #1267B8;
  --neutral-bg: #EEF1F7; --neutral-fg: #5B6680; --neutral: #9AA3B8;

  /* formas */
  --radius: 10px;
  --radius-md: 16px;
  --radius-lg: 22px;
  --shadow: 0 2px 10px rgba(11,35,120,.06);
}

* { box-sizing: border-box; }
html, body { padding: 0; margin: 0; }
body {
  font-family: "Exo 2", system-ui, sans-serif;
  background: var(--bg);
  color: var(--text);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; text-decoration: none; }
h1, h2, h3 { color: var(--navy); margin: 0; font-style: italic; font-weight: 800; }

.container { max-width: 1140px; margin: 0 auto; padding: 0 20px; }

/* ===== topbar / header ===== */
.topbar { background: var(--surface); box-shadow: 0 1px 0 var(--divider); position: relative; }
.topbar::after { content: ""; position: absolute; left: 0; right: 0; bottom: -3px; height: 3px; background: var(--gradient); }
.topbar-inner { display: flex; align-items: center; gap: 26px; height: 76px; }
.logo-img { height: 34px; width: auto; display: block; }
.logo-wrap { display: flex; align-items: center; gap: 12px; }
.logo-tag { color: var(--text-4); font-weight: 600; font-size: 13px; border-left: 1px solid var(--divider); padding-left: 12px; }
.logo { font-weight: 800; font-style: italic; color: var(--navy); font-size: 20px; }
.logo b { color: var(--orange); }

.nav { display: flex; gap: 22px; align-items: center; height: 100%; }
.nav a {
  color: var(--text-3); font-size: 14px; font-weight: 600; height: 100%;
  display: flex; align-items: center; position: relative;
}
.nav a::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: 22px;
  height: 3px; border-radius: 2px; background: transparent; transition: background .12s;
}
.nav a:hover { color: var(--navy); }
.nav a:hover::after { background: rgba(255, 99, 32, .4); }
.nav a.active { color: var(--navy); font-weight: 700; }
.nav a.active::after { background: var(--orange); }

.topbar-right { margin-left: auto; display: flex; align-items: center; gap: 14px; font-size: 13px; color: var(--text-3); }
.user-chip { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--text-2); border-radius: 999px; padding: 4px 6px; transition: background .12s; }
a.user-chip:hover { background: var(--surface-alt); color: var(--navy); }
.user-avatar {
  width: 30px; height: 30px; border-radius: 999px; background: var(--navy); color: #fff;
  display: grid; place-items: center; font-size: 13px; font-weight: 700; font-style: normal;
}

/* ===== cards ===== */
.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md); box-shadow: var(--shadow); padding: 16px 18px; }
.page-head { display: flex; align-items: center; justify-content: space-between; margin: 24px 0 14px; }
.page-head h2 { font-size: 26px; line-height: 1.1; }
.page-head h2::after { content: "."; color: var(--orange); }
.page-head h3 { font-size: 16px; }

/* ===== buttons ===== */
.btn { background: var(--orange); color: #fff; border: 0; border-radius: var(--radius); padding: 10px 20px; font-weight: 700; font-size: 14px; font-family: inherit; cursor: pointer; transition: filter .12s; }
.btn:hover { filter: brightness(.95); }
.btn:disabled { opacity: .6; cursor: default; }
.btn-secondary { background: var(--navy); color: #fff; border: 0; border-radius: var(--radius); padding: 10px 20px; font-weight: 700; font-size: 14px; font-family: inherit; cursor: pointer; }
.btn-outline { background: var(--surface); color: var(--navy); border: 1.5px solid var(--navy); border-radius: var(--radius); padding: 9px 18px; font-weight: 700; font-size: 14px; font-family: inherit; cursor: pointer; }
.btn-outline:hover { background: var(--surface-alt); }
.btn-sm { padding: 5px 14px; font-size: 13px; }
.btn-ghost { background: transparent; border: 0; color: var(--text-3); cursor: pointer; font-family: inherit; font-size: 13px; font-weight: 600; }
.btn-ghost:hover { color: var(--navy); }

/* ===== forms ===== */
label.field { display: flex; flex-direction: column; gap: 5px; font-size: 13px; color: var(--text-4); font-weight: 600; }
input, select, textarea { font-family: inherit; font-size: 14px; color: var(--text); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 10px 12px; width: 100%; }
input:focus, select:focus, textarea:focus { outline: none; border-color: var(--blue); box-shadow: 0 0 0 3px var(--info-bg); }
.form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }

/* ===== tables ===== */
table.tbl { width: 100%; border-collapse: collapse; }
table.tbl th { text-align: left; font-size: 12px; color: var(--navy); font-weight: 700; text-transform: uppercase; letter-spacing: .3px; padding: 10px; background: var(--surface-alt); border-bottom: 1px solid var(--divider); }
table.tbl td { padding: 11px 10px; border-bottom: 1px solid var(--divider); font-size: 13px; }
table.tbl tr:hover td { background: var(--surface-alt); }
table.tbl tr.grupo td { background: var(--info-bg); color: var(--navy); font-weight: 700; font-size: 12px; padding: 7px 10px; }
table.tbl tr.grupo a:hover { text-decoration: underline; }
.r { text-align: right; }
table.tbl th.r, table.tbl td.r { text-align: right; white-space: nowrap; }
.num { font-variant-numeric: tabular-nums; }

/* ===== badges / status pills ===== */
.badge { border-radius: 999px; padding: 3px 11px; font-weight: 600; font-size: 12px; display: inline-block; }
.badge-ok { background: var(--ok-bg); color: var(--ok-fg); }
.badge-warn { background: var(--warn-bg); color: var(--warn-fg); }
.badge-alert { background: var(--alert-bg); color: var(--alert-fg); }
.badge-danger { background: var(--danger-bg); color: var(--danger-fg); }
.badge-info { background: var(--info-bg); color: var(--info-fg); }
.badge-neutral { background: var(--neutral-bg); color: var(--neutral-fg); }
.in { color: var(--ok-fg); }
.out { color: var(--alert-fg); }

/* ===== kpis ===== */
.kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px; margin: 16px 0; }
.kpi { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md); box-shadow: var(--shadow); padding: 14px 16px; border-top: 4px solid var(--blue); }
.kpi small { color: var(--text-4); font-size: 12px; display: block; margin-bottom: 4px; }
.kpi strong { font-size: 20px; font-weight: 700; color: var(--navy); line-height: 1.1; letter-spacing: -.3px; }

.filters { display: flex; gap: 10px; flex-wrap: wrap; margin: 12px 0; }
.filters select, .filters input { width: auto; min-width: 140px; }
.filters-bar { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin: 12px 0; }
.filters-bar .filters { margin: 0; flex: 1; }
.filters-bar .btn { flex-shrink: 0; white-space: nowrap; }
.muted { color: var(--text-4); font-size: 12px; }
.err { color: var(--danger-fg); font-size: 13px; }
.stack { display: flex; flex-direction: column; gap: 14px; }
.gradient-line { height: 3px; background: var(--gradient); border-radius: 2px; }

/* ===== login ===== */
.login-wrap { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: var(--bg); }
.login-card { width: 400px; max-width: 100%; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md); box-shadow: 0 10px 40px rgba(11,35,120,.10); overflow: hidden; }
.login-card .gradient-line { border-radius: 0; }
.login-body { padding: 34px 34px 28px; }
.login-logo { display: block; height: 42px; width: auto; margin: 0 auto 6px; }
.login-title { text-align: center; font-style: italic; font-weight: 800; color: var(--navy); font-size: 24px; margin: 18px 0 2px; }
.login-title::after { content: "."; color: var(--orange); }
.login-sub { text-align: center; color: var(--text-4); font-size: 13px; margin-bottom: 24px; }
.login-card .btn { width: 100%; padding: 12px; font-size: 15px; margin-top: 6px; }
.login-foot { text-align: center; color: var(--text-4); font-size: 11px; padding: 0 34px 26px; }
.login-foot b { color: var(--orange); font-weight: 700; }
```
