# Entrega: seção de exemplos

Branch `feat/exemplos`, a partir de `f6d3b65`. Sem push.

O `git pull` não trouxe commits. O clone já estava em `f6d3b65`, o mesmo ponto do `origin/main`. Os "3 commits atrás" eram os commits que já tinham sido enviados nesta sessão.

## O que entrou

Quatro modelos no ar, tratados como demonstração. Nenhum é trabalho de cliente.

| id | tipo | destaque | URL |
| --- | --- | --- | --- |
| casa-do-campo | landing | sim | https://casadocampo-agropecuaria-demo.netlify.app/ |
| vale-firme | website | não | https://vale-firme-exemplo.netlify.app/ |
| brasa-da-vila | website | sim | https://brasadavila-demo.netlify.app/ |
| pizzaria | webapp | sim | https://cardapio-pizzaria-demo-488.netlify.app/ |

A Brasa da Vila é o site publicado por último (`brasadavila-demo`, 2026-12-01). Não existe automação na conta, então não inventei um quarto tipo.

Na home entram no máximo 3 destaques: Casa do Campo, Brasa da Vila e a pizzaria. O Vale Firme fica só em `/exemplos`. A escolha foi um de cada tipo na home, e o site novo no lugar do segundo site institucional.

## Arquivos

Criados:

- `src/data/examples.json`
- `scripts/capture-examples.mjs` e o script npm `capture:examples`
- `src/assets/examples/*.png` (8 capturas, Edge headless, 1440×900 e 390×844)
- `src/lib/examples.ts`
- `src/components/sections/ExampleCard.astro`
- `src/components/sections/Examples.astro`
- `src/pages/exemplos.astro`
- `src/pages/en/examples.astro`
- `docs/ENTREGA-EXEMPLOS.md`

Alterados:

- `package.json`
- `src/pages/index.astro`, `src/pages/en/index.astro`
- `src/components/layout/Header.astro`, `Footer.astro`
- `src/components/islands/CommandPaletteDialog.tsx`
- `src/components/ui/RevealText.astro`, `SectionHeading.astro` (o título da página aceita `h1`)
- `src/i18n/pt.json`, `src/i18n/en.json`

## Decisões

- O ícone do tipo vem de `ServiceIcon.astro`. `Services.astro` não exporta `KIND_ICONS`.
- As imagens passam por `<Picture>` (avif, webp, `loading="lazy"`, `decoding="async"`, width e height). Sem iframe e sem imagem remota.
- O link ao vivo abre em nova aba com `rel="noopener noreferrer"` e um texto só para leitor de tela: "Abre em uma nova aba" / "Opens in a new tab".
- Se `examples.json` ficar vazio, a seção não renderiza, o item sai do menu e as páginas redirecionam para a home do idioma. Com rotas estáticas o arquivo da página continua existindo.
- O atalho `g` depois `w` vai para `#work`. Na página de exemplos, um atalho de seção que não existe na página volta para a home daquele idioma, não para `/exemplos#services`.
- O menu horizontal passa a aparecer em 1024px. Com cinco itens, em 768px o rótulo "How it works" quebrava a linha. O menu hambúrguer cobre tablet até lá, e o fechamento no resize usa o mesmo 1024px.
- `og:title` e `og:description` saem do título e da descrição da página. A imagem continua sendo `og.png` / `og-en.png`.
- As exclusões `@source not` de Projects, ProjectCard e Marquee continuam. Tirar isso puxaria o CSS arquivado para o bundle.
- Não reativei Projects, ProjectCard nem os projetos antigos. Nenhuma dependência nova.

## Orçamento

Medido com `node scripts/check-performance-budget.mjs`. O limite não foi alterado. O número de ~89,8 KiB do handoff não bate com um build fresco desta árvore.

Antes da interface (build fresco em `f6d3b65`, antes do CSS dos exemplos):

- CSS 63,0 KiB cru / 13,8 KiB gzip
- JS 995,7 / 285,1 KiB
- `index.html` 69,5 / 17,9 KiB, JS inicial 325,7 / 110,0
- `en/index.html` 68,9 / 17,6 KiB, JS inicial 325,7 / 110,0
- `404.html` 33,8 / 10,3 KiB, JS inicial 367,5 / 121,1

Depois:

- CSS 65,2 KiB cru / 14,5 KiB gzip (limite 90 / 20)
- JS 995,7 / 285,1 KiB (limite 1200 / 360)
- `index.html` 80,8 / 19,7 KiB, JS inicial 325,7 / 110,0
- `en/index.html` 80,1 / 19,4 KiB, JS inicial 325,7 / 110,0
- `exemplos/index.html` 48,8 / 12,8 KiB, JS inicial 321,0 / 107,8
- `en/examples/index.html` 48,6 / 12,7 KiB, JS inicial 321,0 / 107,8
- `404.html` 34,5 / 10,3 KiB, JS inicial 367,5 / 121,1
- PASS

## Validação

`npm run check` (astro check): 0 erros, 0 warnings, 1 hint. O hint `Props is declared but never used` em `SectionHeading.astro` já existia; o compilador do Astro consome a interface.

`npm run build`: concluiu. 5 páginas. Aviso pré-existente de chunk acima de 500 kB (`LaptopScene`).

`node --test scripts/check-resilience.mjs`: 36 passou, 0 falhou.

`node scripts/check-mobile-motion.mjs`: portrait, landscape, desktop, reduced motion and cleanup passed.

Preview em `http://127.0.0.1:4321`:

- 1440, 768 e 375, claro e escuro, pt e en
- `scrollWidth - clientWidth` = 0 nesses tamanhos
- três cards na home em uma fileira a partir de 1024px; duas colunas em 768; uma coluna em 375
- `/exemplos` agrupa Casa do Campo, Vale Firme, Brasa da Vila e o cardápio
- botões com 44px de altura
- o print do celular fica dentro do print de desktop, no canto

## Pendências

- A escolha dos três destaques não foi confirmada. Se quiser o Vale Firme na home no lugar de outro, é o campo `featured` em `examples.json`.
- Sem push.

## Ligar e desligar

Os exemplos estão desligados. Para mostrar de novo a seção, o item do menu e a página /exemplos, troque `showExamples` para `true` em `src/data/features.json` e publique.
