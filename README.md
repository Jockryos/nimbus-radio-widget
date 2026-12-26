# Nimbus Radio Widget

Mini app de rádio desktop minimalista com estética retrô (skeuomórfica), leve e **100% offline** usando Web Audio API + Electron.

## Estações incluídas

Todas as estações são sintetizadas em tempo real sem depender de arquivos externos:

- **88.5 FM — Lo-Fi Chill**: acordes quentes estilo piano elétrico, batida suave e textura de vinil
- **91.2 FM — Ruído Marrom**: grave profundo e contínuo para foco
- **94.0 FM — Ruído Branco**: estática equilibrada suavizada
- **96.4 FM — Ruído Rosa**: ruído natural 1/f
- **99.1 FM — Ruído Preto**: sub-grave cósmico sutil
- **101.8 FM — Chuva**: garoa contínua com gotas aleatórias
- **104.3 FM — Praia**: ondas do mar com ciclo orgânico de maré
- **107.6 FM — Lareira**: crepitar aconchegante de madeira

## Recursos

- Janela flutuante horizontal arrastável com opção **Fixar no topo** (`Always on Top`)
- Bandeja do sistema (System Tray) com controles rápidos
- **Sleep Timer** (`Off`, `15m`, `30m`, `60m`) com fade-out suave ao finalizar
- Atalhos de teclado: `Espaço` (Play/Pause), `←` / `→` (trocar estação), `↑` / `↓` (volume)

## Como rodar localmente

```bash
npm install
npm start
```

No Windows, você também pode abrir direto pelo arquivo `start-widget.vbs` (sem janela de terminal).
