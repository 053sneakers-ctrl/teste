# Teia & Linho — Moda Sustentável

Loja de vestuário sustentável com vitrine editorial, rastreabilidade de fibras, sacola de compras, acompanhamento de pedidos e painel de administração.

## Desenvolvimento Local

```bash
npm install
npm run dev
```

## Build de Produção

```bash
npm run build
npm run preview
```

## Deploy na Vercel

O projeto já inclui `vercel.json` configurado para Vite (`dist/` como diretório de saída, rewrites de SPA e cache de ativos).

1. **Via GitHub (recomendado):** envie o repositório para o GitHub, acesse a Vercel, clique em **Add New Project**, importe o repositório e clique em **Deploy** (nenhuma variável de ambiente obrigatória é necessária para o funcionamento da loja e do painel admin).
2. **Via Vercel CLI:**

```bash
npm i -g vercel
vercel --prod
```
