# LILAC - E-commerce de Moda

Projeto desenvolvido para teste técnico de front-end, com foco em arquitetura modular, experiência responsiva e navegação orientada a URLs amigáveis.

## Tecnologias Utilizadas

- Vite (Build Tool)
- Tailwind CSS (Estilização)
- jQuery (Manipulação de DOM e Lógica)
- ES6 Modules (Arquitetura de Componentes)
- LocalStorage (Persistência do Carrinho)
- URLSearchParams (Deep Linking de Filtros)

## Funcionalidades Principais

- Vitrine dinâmica alimentada por JSON
- Sistema de filtros persistentes via URL
- Carrinho de compras com persistência no navegador
- Layout 100% responsivo (Mobile First)
- URLs amigáveis (Clean URLs)

## Como Executar

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

## Destaques de Arquitetura

A aplicação utiliza componentes reutilizáveis em JavaScript puro (Vanilla + jQuery), organizados por responsabilidade (components, pages, utils e data). Essa abordagem reduz duplicação de código (DRY), facilita manutenção e permite evolução incremental sem acoplamento excessivo entre páginas.
