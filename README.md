# Boardview Lab

Boardview de placas de vídeo para bancada: abre .cad, .brd, .bdv e .tvw, mostra a função de cada componente, power sequence, medição com multímetro e agente de reparo guiado.

- `index.html` — o app (página única)
- `boards/` — biblioteca de placas (`index.json` + uma placa por arquivo)
- `api/agent.js` — função da Vercel que liga o agente à IA (Vercel AI Gateway)
