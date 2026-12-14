# 🌸 Bloomie

App de hábitos saudáveis com estética pixel art: cada hábito é uma planta na sua horta.
Cumpra a meta diária para ela crescer. Se falhar um dia, ela murcha e precisa ser replantada.

## Como rodar

```bash
npm install
npx expo start        # no PowerShell, se der erro de script: npx.cmd expo start
```

Escaneie o QR code com o app **Expo Go** (Android/iOS). Para ver no navegador: `npx expo start --web`.

## Como é a tela

- **Fazendinha (fundo)**: vista de cima, com o canteiro cercado, caminhos de terra, árvore, lago,
  galinhas, pintinhos e coelho. A luz muda com a hora do dia (amanhecer, dia, entardecer, noite).
  Toque numa planta para ver os detalhes.
- **Painel de check-in (arrastável)**: arraste para cima para regar seus hábitos, para baixo para ver
  a horta. Cada hábito tem seu saquinho de sementes; ao regar, o regador aparece sobre a planta na horta.

## Temas

Toque no ícone de paleta (canto superior direito) para escolher entre 6 temas:
**Bosque** (padrão), **Cerejeira**, **Oceano**, **Lavanda**, **Girassol** e **Noturno** (escuro).
Cada tema muda as cores do app (títulos, painel, botões) e da fazendinha (grama, caminhos, árvores e flores).
A escolha fica salva no aparelho, e a luz do cenário acompanha a hora do dia.

## Cada hábito, uma planta

| Hábito | Planta |
|---|---|
| 💧 Água | Melancia |
| 🏃 Exercício | Cenoura |
| 🥗 Alimentação | Tomateiro |
| 😴 Sono | Lavanda |
| 🧘 Mente | Girassol |
| ✨ Personalizado | Morango, Abóbora ou Tulipa (à escolha) |

## Regras de crescimento

| Dias de meta cumprida | Estágio |
|---|---|
| 0 | Semente |
| 1 | Broto |
| 3 | Muda (já com a cara da planta) |
| 6 | Adulta (florida / com frutos) |

- Todo dia após o plantio precisa ter a meta cumprida. O dia do plantio é perdoado.
- Se um dia passar sem a meta, a planta murcha e é preciso **replantar** (volta para a semente).
- **Modo demonstração** (botão `?`): avança o calendário para apresentar o crescimento.

## Paleta padrão (Bosque)

`#0A3323` dark green · `#839958` moss green · `#F7F4D5` beige · `#D3968C` rosy brown · `#105666` midnight green

## Estrutura

```
src/
  theme.tsx              temas (paletas), escala de pixel, fontes (Jersey 10 nos textos, Pixelify Sans no logo)
  data/sprites.ts        pixel art em texto (16x16) + paleta de pixels
  data/plants.ts         plantas, tipos de hábito e regras de crescimento/morte
  utils/rasterize.ts     gera o contorno automático das sprites
  hooks/useGarden.ts     estado, persistência (AsyncStorage), check-in, virada de dia
  components/            UI pixel, terreno (Field), cenário animado (Scenery),
                         painel arrastável (BottomSheet), cartão com saquinho (CheckInCard)
  screens/               tela principal e modais
```
