# Memória: regras de CSS do PainelLog

Fonte: repositório `RodrigoVicenteDev/PainelLogLandingPage`, arquivo `assets/painellog.css`
(estilos compartilhados da landing auxiliar + blog; fonte `Exo 2`). Usar como referência de identidade visual.

## Design tokens (`:root`)
```css
--pl-navy:#0B2378; --pl-orange:#FF6320; --pl-blue:#1580DB; --pl-purple:#8A6FA0;
--pl-gradient:linear-gradient(90deg,#FF6320 0%,#8A6FA0 50%,#1580DB 100%);
--pl-bg:#F4F6FA; --pl-surface:#FFFFFF; --pl-surface-alt:#F7F9FD;
--pl-border:#D9DFEB; --pl-divider:#E3E8F2;
--pl-text:#1B2440; --pl-text-2:#34405E; --pl-text-3:#5B6680; --pl-text-4:#7A86A3;
--pl-info-bg:#E7F1FC; --pl-info-fg:#1267B8;
--pl-font:'Exo 2',system-ui,sans-serif;
--pl-radius-sm:10px; --pl-radius-md:16px; --pl-radius-lg:22px; --pl-radius-pill:999px;
--pl-shadow-card:0 2px 10px rgba(11,35,120,.06);
--pl-shadow-lift:0 18px 50px rgba(11,35,120,.12);
```

## Base
```css
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--pl-bg);color:var(--pl-text);font-family:var(--pl-font);line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:var(--pl-blue);text-decoration:none}  a:hover{color:var(--pl-navy)}
img{max-width:100%;display:block}
.wrap{max-width:1140px;margin:0 auto;padding:0 24px}
.grad-line{height:3px;background:var(--pl-gradient);border-radius:2px}
.pl-title{font-weight:800;font-style:italic;color:var(--pl-navy)}  .pl-title .dot{color:var(--pl-orange)}
```

## Header / Footer / Botões
```css
header{position:sticky;top:0;z-index:50;background:var(--pl-surface);box-shadow:0 1px 0 var(--pl-divider)}
header .bar{display:flex;align-items:center;justify-content:space-between;height:76px}
.brand-logo{display:inline-block;width:181px;height:38px;background:url(<logo webp em base64; ver assets/painellog-logo.webp>) no-repeat left center;background-size:contain;text-indent:-9999px;overflow:hidden;white-space:nowrap}
header nav{display:flex;gap:26px;align-items:center}
header nav a{color:var(--pl-text-2);font-weight:600;font-size:15px}  header nav a:hover{color:var(--pl-navy)}
header .grad-line{height:3px}
.btn{display:inline-flex;align-items:center;gap:9px;font:700 16px var(--pl-font);border-radius:var(--pl-radius-sm);padding:12px 22px;border:0;cursor:pointer;transition:.18s transform,.18s box-shadow}
.btn--primary{background:var(--pl-orange);color:#fff;box-shadow:0 8px 20px rgba(255,99,32,.25)}
.btn--primary:hover{color:#fff;transform:translateY(-2px)}
.btn--outline{background:#fff;color:var(--pl-navy);border:1.5px solid var(--pl-navy)}
.btn--outline:hover{background:var(--pl-navy);color:#fff}
footer{background:var(--pl-surface);border-top:1px solid var(--pl-divider);margin-top:48px}
footer .wrap{display:flex;align-items:center;justify-content:space-between;padding:26px 24px;flex-wrap:wrap;gap:14px}
footer small{color:var(--pl-text-4)}
```

## Blog: índice
```css
.blog-hero{padding:56px 0 8px;text-align:center}
.blog-hero .eyebrow{display:inline-flex;align-items:center;gap:8px;background:var(--pl-info-bg);color:var(--pl-info-fg);font-weight:700;font-size:13px;letter-spacing:.3px;text-transform:uppercase;padding:7px 14px;border-radius:var(--pl-radius-pill)}
.blog-hero h1{font-size:clamp(30px,4vw,44px);margin:16px 0 10px;font-weight:800;color:var(--pl-text)}
.blog-hero p{color:var(--pl-text-3);font-size:18px;margin:0 auto;max-width:620px}
.post-list{display:grid;grid-template-columns:1fr 1fr;gap:22px;padding:40px 0 20px}
.post-card{background:var(--pl-surface);border:1px solid var(--pl-divider);border-radius:var(--pl-radius-md);box-shadow:var(--pl-shadow-card);padding:28px;display:flex;flex-direction:column;transition:.2s transform,.2s box-shadow}
.post-card:hover{transform:translateY(-4px);box-shadow:var(--pl-shadow-lift)}
.post-card .tag{font-size:12.5px;font-weight:700;color:var(--pl-orange);text-transform:uppercase;letter-spacing:.5px}
.post-card h2{margin:10px 0 10px;font-size:22px;font-weight:800;color:var(--pl-navy);line-height:1.25}
.post-card h2 a{color:inherit}
.post-card p{color:var(--pl-text-3);font-size:15.5px;margin:0 0 18px;flex:1}
.post-card .meta{color:var(--pl-text-4);font-size:13.5px;font-weight:600}
.post-card .readmore{color:var(--pl-orange);font-weight:700;font-size:15px;margin-top:14px}
```

## Blog: artigo
```css
.post-wrap{max-width:760px;margin:0 auto;padding:0 24px}
.post-top{padding:42px 0 0}
.breadcrumb{font-size:14px;color:var(--pl-text-4);font-weight:600}  .breadcrumb a{color:var(--pl-text-3)}
.post-head{padding:18px 0 6px}
.post-head .tag{font-size:13px;font-weight:700;color:var(--pl-orange);text-transform:uppercase;letter-spacing:.5px}
.post-head h1{font-size:clamp(28px,3.8vw,40px);line-height:1.18;margin:12px 0 14px;font-weight:800;color:var(--pl-text)}
.post-meta{color:var(--pl-text-4);font-size:14.5px;font-weight:600;display:flex;gap:16px;flex-wrap:wrap}
.post-body{font-size:17.5px;color:var(--pl-text-2);padding:26px 0 10px}
.post-body h2{font-size:26px;font-weight:800;color:var(--pl-navy);margin:38px 0 14px;line-height:1.25}
.post-body h3{font-size:20px;font-weight:700;color:var(--pl-text);margin:28px 0 10px}
.post-body p{margin:0 0 18px}
.post-body ul,.post-body ol{margin:0 0 18px;padding-left:22px}
.post-body li{margin:0 0 9px}
.post-body strong{color:var(--pl-text);font-weight:700}
.post-body blockquote{margin:24px 0;padding:16px 22px;border-left:4px solid var(--pl-orange);background:var(--pl-surface);border-radius:0 var(--pl-radius-sm) var(--pl-radius-sm) 0;color:var(--pl-text-2);font-size:18px}
.cmp{width:100%;border-collapse:collapse;margin:22px 0;background:var(--pl-surface);border:1px solid var(--pl-divider);border-radius:var(--pl-radius-md);overflow:hidden;font-size:16px}
.cmp th,.cmp td{text-align:left;padding:13px 16px;border-bottom:1px solid var(--pl-divider)}
.cmp thead th{background:var(--pl-surface-alt);color:var(--pl-navy);font-weight:800}
.cmp tr:last-child td{border-bottom:0}
.callout{background:var(--pl-info-bg);border-radius:var(--pl-radius-md);padding:20px 22px;margin:24px 0;color:var(--pl-info-fg);font-size:16px}
.callout b{color:var(--pl-info-fg)}
.cta-box{background:var(--pl-navy);color:#fff;border-radius:var(--pl-radius-lg);padding:34px;margin:40px 0 8px;position:relative;overflow:hidden}
.cta-box::after{content:"";position:absolute;inset:0 0 auto 0;height:4px;background:var(--pl-gradient)}
.cta-box h3{margin:0 0 8px;font-size:24px;font-weight:800;color:#fff}
.cta-box p{margin:0 0 18px;color:#C9D2EC;font-size:16.5px}
.post-foot{border-top:1px solid var(--pl-divider);margin-top:38px;padding:24px 0 0;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
.post-foot a{font-weight:700}
.sign{margin-top:30px;font-weight:800;font-style:italic;color:var(--pl-navy);font-size:19px}
.sign .dot{color:var(--pl-orange)}
```

## Responsivo
```css
@media(max-width:760px){
  header nav a:not(.btn){display:none}
  .post-list{grid-template-columns:1fr}
  .post-body{font-size:17px}
}
```

## Resumo da identidade
- Cores: navy `#0B2378` (títulos/CTA), laranja `#FF6320` (ação/destaque), azul `#1580DB` (links), roxo `#8A6FA0`; gradiente laranja→roxo→azul em linhas/detalhes.
- Fundo `#F4F6FA`, cards brancos com borda `#E3E8F2`; fonte Exo 2; títulos 800 (itálico no wordmark, ponto laranja).
- Raios 10/16/22px e pílula 999px; sombras suaves navy; hover de card sobe 4px, botão sobe 2px.
- Breakpoint único: 760px.
- A landing `index.html` do mesmo repo tem ainda um bloco `<style>` inline próprio (não incluído aqui).
