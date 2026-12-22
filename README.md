# Acolhe

Sistema para clínicas e unidades de saúde. Paciente, profissional e recepção usam o mesmo app, cada um com o seu fluxo: agendar em quatro passos, fazer check-in pelo celular, chamar o próximo da fila e acompanhar tudo num painel.

![Painel da clínica](docs/painel.png)

## O que dá para fazer

- **Paciente:** agendar consulta, fazer check-in, ver a posição na fila e pagar por Pix (simulado)
- **Profissional:** ver a fila do dia com prioridade legal, chamar, finalizar e organizar a semana
- **Recepção:** agenda de toda a equipe, cadastro de pacientes, cobranças e indicadores

Também tem um painel de acessibilidade com tamanho do texto, alto contraste, modo escuro, menos movimento e leitura facilitada.

![Telas no celular](docs/mobile.png)

## Rodando

```bash
npm install
npm run dev
```

Escolha um perfil na tela inicial para entrar. No desktop, o botão no canto inferior alterna entre a versão web e a mobile.

## Como está organizado

```
src/
  pages/        telas por perfil (patient, professional, admin)
  components/   peças reaproveitadas entre os perfis
  hooks/  lib/
  store.tsx     estado global (useReducer + Context)
  data.ts       tipos e dados de exemplo
```

Feito com React, TypeScript e Vite, sem biblioteca de UI. Não tem back-end: os dados são fictícios, gerados em `data.ts`, e ficam no `localStorage`.

## Próximos passos

- Lembrete por WhatsApp
- Lista de espera para encaixe
- Painel de chamada para a TV da recepção

---

Design e front-end por [Thiago Santos](https://thiago-santos-portfolio.vercel.app/#case-acolhe). O processo completo está no estudo de caso.
