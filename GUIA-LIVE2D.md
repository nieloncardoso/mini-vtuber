# Guia: como fazer um modelo Live2D para o Mini VTuber

Este guia é para quando você quiser ir além do PNG/2.5D: um modelo **rigado**, com cabelo, olhos, boca e corpo em camadas que se movem de verdade.

O modo Live2D ainda **não está ligado** no app. Ele depende de duas coisas que só você pode fornecer:

1. um modelo `.moc3` exportado do Cubism Editor;
2. o **Cubism Core** (`live2dcubismcore.min.js`), que é baixado da Live2D e não pode ser redistribuído junto com o app.

Quando você tiver os dois, a integração no app é rápida (o plano está no fim deste guia).

---

## 1. Live2D x PNG x 2.5D

| | PNG / PNGTuber | 2.5D (o que o app já faz) | Live2D |
|---|---|---|---|
| Arte | 2 a 9 imagens prontas | 1 imagem por estado | 1 PSD fatiado em camadas |
| Movimento | troca de imagem | malha deforma a imagem inteira | cada parte se move sozinha |
| Cabelo | parado | balança junto com o corpo | balança com física própria |
| Olhos/boca | imagens trocadas | imagens trocadas | pálpebras e boca articuladas |
| Esforço | minutos | nenhum (já funciona) | dias/semanas de rigging |

O 2.5D dá 70% da sensação com 1% do trabalho. O Live2D só vale a pena se você quer olhos que fecham de verdade, boca que abre em formato de fala, cabelo com física e o corpo inteiro articulado.

---

## 2. Licença e custo (resumo honesto)

- **Cubism Editor FREE**: gratuito. Permite uso comercial só para pessoa física ou pequena empresa com faturamento anual **abaixo de ¥10 milhões** (aprox. R$ 350 mil/ano). Limites: 1 atlas de textura até 2048×2048, 100 malhas de arte, 30 parâmetros, 3 blend shapes, 50 deformers, 30 partes e 3 caminhos de arte (confira a página oficial, os limites mudam).
- **Cubism PRO for indie**: ¥2.288/mês (aprox. R$ 80/mês), com 42 dias de teste. Só é necessário se estourar os limites do FREE ou se você não se encaixar na regra de faturamento.
- **Cubism SDK for Web**: o download é gratuito. Para **publicar** um conteúdo com o SDK, pessoa física/pequena empresa é isenta da licença de publicação; empresas maiores precisam contratar.
- **Cubism Core**: proprietário. Você pode baixar e usar no seu app, mas **não pode incluir o arquivo no instalador para distribuição aberta** sem seguir os termos. Por isso o app vai pedir que você coloque o Core manualmente.

Para o seu caso (uso pessoal/pequeno), o caminho FREE resolve. 30 parâmetros são mais que suficientes: o app usa 9.

---

## 3. O que desenhar (checklist da arte)

Desenhe em **um PSD único**, com o personagem em tamanho grande. O ideal é um busto (cabeça + ombros + parte do tronco) ocupando quase toda a tela.

Camadas mínimas, de trás para frente:

```
cabelo_costas
corpo / roupa
pescoço
rosto_base (pele)
sobrancelha_L
sobrancelha_R
olho_L (esclera + íris + pupila)
olho_R
pálpebra_L (pele que cobre o olho fechado)
pálpebra_R
boca_interior
boca_contorno / lábios
nariz (opcional)
cabelo_frente
acessórios (brinco, óculos, chapéu)
```

Regras que evitam 90% dos problemas:

- **Sobreponha as partes**: o cabelo de trás precisa invadir a área da cabeça; a pálpebra precisa cobrir o olho inteiro quando fechada. No Live2D, quando uma parte se move, o que estava escondido aparece.
- **Não deixe buracos**: se o rosto virar, o outro lado precisa ter pele desenhada por baixo.
- **Olhos**: desenhe o olho aberto e uma pálpebra fechada separada (ou uma camada de pele que desça). O jeito mais simples para iniciante é ter `olho_aberto` e `olho_fechado` como duas artes e alternar por parâmetro, mas o resultado fica menos fluido.
- **Boca**: desenhe a boca fechada e a boca aberta (interior escuro + língua). O Live2D interpola entre as duas.
- **Resolução**: 2048×2048 é o limite do FREE e dá conta de um busto. Não desenhe em 4K.
- **Cores chapadas e sombras suaves** funcionam melhor que pintura muito texturizada, porque a malha vai esticar levemente.

Se você não desenha, dá para comprar um modelo pronto com licença de uso (procure "Live2D model commission" ou modelos gratuitos com licença comercial). O trabalho de rigging continua sendo seu (ou de quem você contratar).

---

## 4. Passo a passo no Cubism Editor

### 4.1 Criar o projeto

1. Abra o **Cubism Editor** e crie um projeto novo importando o PSD.
2. Confira o tamanho do canvas do modelo (o mesmo do PSD).
3. O editor cria uma "parte" para cada camada. Renomeie para nomes claros (`Cabelo_frente`, `Olho_L`, etc.).

### 4.2 Montar a hierarquia (deformers)

Pense no corpo como uma boneca articulada:

```
Modelo
└─ Corpo (rotação)
   ├─ Pescoço
   └─ Cabeça (rotação)
      ├─ Rosto
      ├─ Olho_L / Olho_R
      ├─ Boca
      ├─ Sobrancelha_L / R
      └─ Cabelo_frente
```

- **Rotation Deformer**: gira uma parte em torno de um pivô (use no pescoço, na cabeça e nos olhos).
- **Warp Deformer**: entorta/estica uma região (use no cabelo e no corpo).
- Coloque o pivô da cabeça na base do pescoço. É ele que faz o "olhar para o lado" parecer natural.

### 4.3 Parâmetros que o app usa

Crie (ou use "Adicionar parâmetros padrão") estes parâmetros. Os nomes precisam ser **exatamente** estes:

| Parâmetro | Faixa | Quem mexe |
|---|---|---|
| `ParamAngleX` | -30 a 30 | virar a cabeça para os lados |
| `ParamAngleY` | -30 a 30 | olhar para cima/baixo |
| `ParamAngleZ` | -30 a 30 | inclinar a cabeça |
| `ParamEyeLOpen` | 0 a 1 | pálpebra esquerda |
| `ParamEyeROpen` | 0 a 1 | pálpebra direita |
| `ParamMouthOpenY` | 0 a 1 | boca aberta (voz/câmera) |
| `ParamBodyAngleX` | -10 a 10 | inclinação do corpo |
| `ParamBreath` | 0 a 1 | respiração |
| `ParamBrowLY` / `ParamBrowRY` | -1 a 1 | sobrancelha (expressões) |

O app também pode usar `ParamMouthForm` (-1 a 1) para sorriso/tristeza, se você criar.

### 4.4 Criar os keyforms

Para cada parâmetro:

1. Selecione o deformer/parte.
2. No painel de parâmetros, coloque o valor em **-30** (ou -1) e ajuste a pose.
3. Coloque em **0** e ajuste a pose neutra.
4. Coloque em **+30** (ou +1) e ajuste a pose oposta.

Exemplos:

- `ParamAngleX = -30`: cabeça vira para a esquerda; o olho do lado oposto fica mais fino, o cabelo de trás aparece de um lado.
- `ParamEyeLOpen = 0`: a pálpebra desce até cobrir o olho; `1`: olho aberto.
- `ParamMouthOpenY = 1`: maxilar desce, boca abre; `0`: boca fechada.
- `ParamBreath`: ombros sobem 1 a 2% e o peito expande levemente.

Regra de ouro: **pouca deformação**. Se a malha esticar demais, a arte "derrete". É melhor um movimento sutil e limpo.

### 4.5 Física do cabelo (opcional, mas é o que dá vida)

1. Crie uma cadeia de **Warp Deformers** no cabelo (raiz → meio → ponta).
2. Em **Physics**, crie uma configuração de pêndulo para cada cadeia.
3. Entrada: `ParamAngleX`, `ParamAngleY`, `ParamAngleZ`.
4. Saída: os ângulos da cadeia.
5. Ajuste comprimento, peso e amortecimento até o cabelo balançar sem tremer.

Duas ou três cadeias (frente, lado esquerdo, lado direito) já bastam. Mais que isso pesa e fica difícil de acertar.

### 4.6 Expressões

Crie arquivos de expressão (`.exp3`) para:

- `feliz` (sorriso, olhos semicerrados)
- `bravo` (sobrancelhas para baixo)
- `triste` (sobrancelhas para cima, boca para baixo)
- `surpreso` (olhos e boca abertos)
- `medo` (olhos arregalados, sobrancelhas para cima)

O app pode chamar a expressão pelo nome do arquivo. Se o seu modelo não tiver expressões, os parâmetros básicos ainda funcionam.

### 4.7 Exportar

1. **Arquivo → Exportar para runtime** (Export for Runtime).
2. Escolha o formato **model3.json** (Cubism 4/5).
3. Exporte para uma pasta com um nome curto, sem espaços: `MeuModelo`.
4. Confira se a pasta tem:

```
MeuModelo/
├─ MeuModelo.model3.json
├─ MeuModelo.moc3
├─ MeuModelo.physics3.json
├─ textures/
│  └─ texture_00.png
└─ expressions/  (se você criou)
```

5. **Não renomeie** os arquivos internos: o `model3.json` aponta para eles.

---

## 5. Como testar antes de colocar no app

- Abra o **Cubism Viewer** (vem com o editor) e arraste o `model3.json`. É o teste mais rápido.
- Ou use o **Live2D Viewer Online** (nizima) para ver no navegador.
- Verifique se os parâmetros respondem: no Viewer, mexa em `ParamAngleX` e veja se a cabeça vira sem rasgar.

---

## 6. O que falta para ligar no Mini VTuber

Quando você tiver o modelo e o Core, o app vai precisar de:

1. **`app/live2d/live2dcubismcore.min.js`** — baixe o Cubism SDK for Web em `live2d.com/en/sdk/download/web/`, aceite a licença e copie só esse arquivo.
2. **`app/live2d/`** — o runtime `live2d-web` (MIT, ~700 KB) será colocado aqui.
3. **`app/models/MeuModelo/`** — a pasta exportada inteira.

O app vai:

- listar os modelos encontrados em Ajustes;
- carregar o `model3.json`;
- ligar o rastreio da câmera nos parâmetros da tabela acima;
- usar o microfone em `ParamMouthOpenY`;
- desenhar o modelo no canvas do app e no Spout, igual ao avatar PNG;
- cair de volta para o PNG/2.5D se o modelo ou o Core não carregarem.

Enquanto isso não acontece, o 2.5D já entrega parallax, respiração e mola nas suas imagens atuais.

---

## 7. Dicas de desempenho

- **1 atlas de 2048** é o ideal. Vários atlas aumentam o custo de troca de textura.
- **30 parâmetros** é o teto do FREE e já é bastante. Não crie parâmetro para tudo.
- **Física só no cabelo e em acessórios**. Física no corpo inteiro treme e pesa.
- **Malhas com poucos vértices** onde não precisa (corpo), mais vértices no rosto e na boca.
- **Evite expressões com blend shapes** desnecessários (o FREE limita a 3).
- Rode a 30 fps (o app já limita o desenho). Em PC fraco, o Cubism Core em WebGL é leve; o gargalo é a quantidade de arte e o tamanho da textura.

---

## 8. Erros comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Buraco/rasgo quando a cabeça vira | parte sem sobreposição | desenhe a área escondida por baixo |
| Cabelo "derrete" | malha esticando demais | reduza a deformação ou adicione mais vértices |
| Olho fecha torto | pálpebra não cobre o olho todo | aumente a pálpebra ou ajuste o pivô |
| Modelo treme parado | física com amortecimento baixo | aumente o damping |
| Modelo não carrega | caminho interno errado | exporte de novo e não renomeie arquivos |
| Tela preta | Core não carregou | confira `live2dcubismcore.min.js` |
| Modelo gigante/fora da tela | `fit` errado | use `full` ou ajuste escala/offset no app |

---

## 9. Alternativa mais barata

Se o objetivo é só "parecer mais vivo" na live, o 2.5D do app já resolve sem desenhar nada novo. O Live2D compensa quando você quer:

- olhos que abrem e fecham de verdade;
- boca com formato de fala (não só troca de imagem);
- cabelo e roupa com física;
- corpo inteiro com braços e mãos.

Se for só rosto e busto, o 2.5D + suas imagens atuais é o melhor custo-benefício.
