# Blade Flow — Protótipo 3D de Movimento e Combate com Katana (Android APK)

Protótipo inicial em 3D para Android focado em **fluidez orgânica de movimentação** (física de mola contínua de 2ª ordem + splines Catmull-Rom sem puxões duros), **katana curva de uma mão segurada mais para baixo**, **24 golpes variados em sequência**, **3 ataques especiais**, **sons procedurais de corte/hit** e um **dummy de treino com HP infinito**.

## Novidades da v0.2.0-alpha

- **Katana 3D curva (`Katana.js`)**: lâmina curva (`sori`), `tsuba` circular com aro dourado, `tsuka` alongado com empunhadura mais baixa e postura relaxada mais abaixo na mão direita.
- **Fluidez reescrita do zero (`AnimationBlender.js` + `LocomotionAnim.js`)**:
  - Interpolação por **spline Catmull-Rom contínua** entre keyframes (sem paradas robóticas entre quadros).
  - **Solver de mola amortecida de 2ª ordem por articulação** (pelve, coluna, ombros, cotovelos, punho e katana com inércia em cascata — zero puxões duros nas transições entre andar, correr, girar, parar e atacar).
  - Curvas `softPlus` nos joelhos/passos, balanço de quadril, inclinação nas curvas e desaceleração amortecida.
- **Dobro de animações de ataque — 24 golpes distintos no botão `ATACAR` (`KatanaMoveset.js`)**:
  1. Saque Rápido
  2. Kesa Ascendente + Giro
  3. Kesa Descendente
  4. Giro Horizontal 360°
  5. Gyakute (Pegada Invertida)
  6. Giro Reverso + Troca Aérea
  7. Estocada Espiral (Tsuki)
  8. Recuo Cortante
  9. Gancho Celeste
  10. Salto Kabutowari
  11. Varredura Rente
  12. Oito Fluido (2 Hits)
  13. Passo Lateral Cruzado
  14. Meia-Lua Aérea 360°
  15. Duplo Corte em X (2 Hits)
  16. Estocada Deslizante
  17. Floreio Giratório 360°
  18. Corte Sombrio Invertido
  19. Espiral Dupla (2 Hits)
  20. Queda da Andorinha
  21. Tsubame-Gaeshi (2 Hits)
  22. Dança Lateral em Arco
  23. Giro Relâmpago 540° (2 Hits)
  24. Tornado Final + Floreio 720° (2 Hits)
- **3 ataques especiais (`ESP 1`, `ESP 2`, `ESP 3`)**:
  - **ESP 1 — Corte Relâmpago:** postura *iaijutsu* + dash veloz + corte aéreo atrasado.
  - **ESP 2 — Dança das Lâminas:** sequência contínua de 5 hits com troca de empunhadura e floreio final de 720°.
  - **ESP 3 — Fúria Celeste:** subida em espiral giratória + mergulho vertical com onda de choque.
- **Sons procedurais offline (`SoundEngine.js`)**: cortes no ar (whoosh), impactos em camadas no dummy (lâmina de aço + batida seca na madeira/estofado + timbre crescente no combo), brilho metálico nos floreios/giros e passos suaves. Botão `SOM: ON/OFF` no topo da tela.

## Baixar o APK

Baixe diretamente o arquivo compilado e assinado:
- [`dist/BladeFlowPrototype.apk`](https://github.com/lolo073/blade-flow-prototype/raw/main/dist/BladeFlowPrototype.apk)

## Como compilar localmente

Requisitos: JDK 17+ e Android SDK (API 35).

```bash
gradle assembleDebug
```

O APK será gerado em `app/build/outputs/apk/debug/app-debug.apk`.
