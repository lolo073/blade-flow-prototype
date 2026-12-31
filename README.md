# Blade Flow — Protótipo 3D de Movimento e Combate com Espada (Android APK)

Protótipo inicial em 3D para Android focado em **fluidez de movimentação** e **animações detalhadas de espada de uma mão (mão direita)** com **12 golpes variados em sequência**, **3 ataques especiais** e um **dummy de treino com HP infinito**.

## Destaques

- **Menu inicial direto:** câmera 3D orbitando o personagem vivo na arena + botão **JOGAR**.
- **Arena 3D super plana quadriculada:** iluminação suave com sombras em tempo real e câmera em terceira pessoa atrás e moderadamente acima do personagem (arraste na tela para orbitar a câmera; botão `1.0x / 0.45x` para câmera lenta).
- **Stickman 3D articulado (19 juntas):** faixa dinâmica na cabeça, locomoção com caminhada, corrida inclinada com *turn banking* nas curvas e pivô de espada com suporte a giro de punho, floreios 360°/720° e troca para empunhadura invertida.
- **12 golpes básicos fluidos em combo (`ATACAR`):**
  1. Corte Diagonal
  2. Ascendente + Giro de Pulso
  3. Giro Horizontal 360°
  4. Empunhadura Invertida
  5. Giro Reverso + Troca Aérea
  6. Estocada Espiral
  7. Gancho Ascendente
  8. Salto com Corte Vertical
  9. Varredura Baixa
  10. Oito Fluido (2 hits)
  11. Passo Lateral Cruzado
  12. Tornado Final + Floreio 720°
- **3 ataques especiais (`ESP 1`, `ESP 2`, `ESP 3`):**
  - **ESP 1 — Corte Relâmpago:** saque *iaijutsu* com dash veloz + corte aéreo atrasado.
  - **ESP 2 — Dança das Lâminas:** sequência contínua de 4 hits com troca de empunhadura e floreio final de 720°.
  - **ESP 3 — Fúria Celeste:** subida em espiral giratória + mergulho vertical com onda de choque.
- **Dummy de treino (HP infinito):** reações físicas direcionais com mola (inclinação, torção, compressão e flash de impacto), faíscas, números de dano e contador de combo.
- **Arquitetura modular para novas espadas:** adicione novas armas e movesets facilmente em `app/src/main/assets/www/js/weapons/` e `app/src/main/assets/www/js/animation/`.

## Baixar o APK

Baixe o arquivo `BladeFlowPrototype.apk` pronto na aba **Releases** (ou em `dist/BladeFlowPrototype.apk`).

## Como compilar localmente

Requisitos: JDK 17+ e Android SDK (API 35).

```bash
gradle assembleDebug
```

O APK será gerado em `app/build/outputs/apk/debug/app-debug.apk`.
