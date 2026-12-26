# Nimbus Radio Widget

Mini app de rádio desktop minimalista com estética retrô (skeuomórfica), leve e **100% offline** usando Web Audio API + Electron. Não usa APIs externas, chaves secretas nem streams online.

## Estações incluídas

Todas as estações são sintetizadas em tempo real em `audio-engine.js`:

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
- Ícone na bandeja do sistema (System Tray) com controles rápidos
- **Sleep Timer** (`Off`, `15m`, `30m`, `60m`) com fade-out suave ao finalizar
- Atalhos de teclado: `Espaço` (Play/Pause), `←` / `→` (trocar estação), `↑` / `↓` (volume)

## Como usar sem instalar (Windows)

### Pré-requisito
- [Node.js](https://nodejs.org/) instalado.

### Passo a passo
1. Clone ou baixe este repositório e abra a pasta no terminal:
   ```powershell
   npm.cmd install --no-audit --no-fund
   ```
   *(Se o PowerShell bloquear `npm`, use `npm.cmd`. Caso o binário do Electron não tenha sido baixado automaticamente, rode `node node_modules/electron/install.js`.)*

2. Para abrir o widget sem janela de terminal, dê duplo clique em `start-widget.vbs`.

3. **Criar atalho bonito na Área de Trabalho (opcional):**
   Rode no PowerShell dentro da pasta do projeto:
   ```powershell
   $repo = (Get-Location).Path
   $desktop = [Environment]::GetFolderPath('Desktop')
   $wsh = New-Object -ComObject WScript.Shell
   $s = $wsh.CreateShortcut((Join-Path $desktop 'Nimbus Radio.lnk'))
   $s.TargetPath = Join-Path $repo 'start-widget.vbs'
   $s.WorkingDirectory = $repo
   $s.IconLocation = Join-Path $repo 'icon.ico'
   $s.Save()
   ```

## Usando com um Assistente de IA

Este repositório inclui o arquivo [`AGENTS.md`](AGENTS.md) com instruções diretas para qualquer IA configurar, criar o atalho com ícone e iniciar o widget automaticamente para você.
