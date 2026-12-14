# Guia: como fazer um avatar 2.5D no Mini VTuber

Este guia ensina a preparar a arte e a configurar o **movimento 2.5D** do Mini VTuber. Ele foi feito para quem desenha em Krita, Photoshop, GIMP, Ibis Paint, Canva ou qualquer programa que exporte PNG com transparência.

O 2.5D já vem ligado no app. Você não precisa de modelo 3D, de `.moc3` nem de internet: é só uma imagem (ou algumas camadas) e os ajustes certos.

---

## 1. O que é o 2.5D do Mini VTuber

O app pega a imagem do avatar e a transforma numa **malha WebGL**. Quando você vira a cabeça, a malha:

- comprime o lado que se afasta e estica o lado que se aproxima;
- inclina o topo junto com o pescoço;
- faz a respiração parada (sobe e desce de leve);
- balança cabelo/roupa com atraso, como uma mola.

É um efeito de **profundidade falsa**, parecido com o de PNGTuber 2.5D. Não é Live2D: no modo 2.5D, olhos, boca e cabelo não são articulados separadamente; o app troca as imagens de expressão como no PNGTuber normal. A vantagem é que fica pronto em minutos e usa pouca CPU.

| | PNGTuber comum | 2.5D do Mini VTuber | Live2D |
|---|---|---|---|
| Arte | 2 a 9 imagens | as mesmas imagens | PSD fatiado e rigado |
| Movimento | troca de imagem | malha deforma a imagem | cada parte se move sozinha |
| Tempo para fazer | minutos | minutos | dias/semanas |
| Custo no PC | baixo | baixo | médio/alto |

Se você quer olhos que se movem e boca articulada sem chegar ao Live2D, use o modo **Rosto articulado** da 1.8.0: ele importa a base e os PNGs separados dos olhos e da boca, e mantém o corpo parado. O passo a passo está em **[GUIA-ROSTO.md](GUIA-ROSTO.md)**. Para um rig completo, veja o `GUIA-LIVE2D.md`.

---

## 2. O que você precisa

### Caminho A — uma imagem só (mais simples)

- 1 PNG do avatar, de preferência só a cabeça/busto.
- Fundo transparente.
- Tamanho entre **768 e 1024 px** no maior lado. É o padrão do app e o que gasta menos.
- Se quiser expressões, uma imagem para cada estado: neutro, feliz, surpreso, bravo, triste, piscadinha, beijinho e medo.
- Se quiser piscada automática, pelo menos uma imagem com os **olhos fechados** (o nome do arquivo pode conter `fechado`, `piscando`, `closed` ou `blink`).

### Caminho B — com camadas (chapéu, óculos, cabelo)

- A imagem base do avatar.
- Uma imagem separada para cada acessório que deve se mover em profundidade: cabelo da frente, chapéu, óculos, brinco, roupa.
- **Todas as camadas no mesmo tamanho de tela e alinhadas com a base.** Se o chapéu está na posição certa sobre a cabeça na base, ele deve estar na mesma posição no PNG da camada.
- Fundo transparente em todas.

> Regra de ouro: a camada ocupa o mesmo espaço da imagem base, na frente ou atrás dela. Se você exportar o chapéu recortado no tamanho dele, ele vai aparecer no lugar errado. Exporte sempre a **tela inteira**, com o chapéu na posição final e o resto transparente.

### Caminho C — rosto articulado (olhos e boca separados)

Se você quer que os olhos olhem e pisquem e a boca abra, sem o corpo se mexer, prepare também:

- uma **base sem olhos e sem boca**;
- **dois olhos separados** (esquerdo e direito), cada um aberto e fechado;
- a **boca** fechada e aberta.

Todas as peças na mesma tela transparente do avatar, sem recortar. O modo é ligado na aba **Rosto** e o passo a passo completo está em **[GUIA-ROSTO.md](GUIA-ROSTO.md)**. Ele pode ser usado junto com as camadas 2.5D: as peças continuam aparecendo, mas ficam paradas enquanto o rosto articulado está ligado.

---

## 3. Checklist da arte

Antes de importar, confira:

- [ ] O avatar está **centralizado** na tela.
- [ ] Sobrou uma margem de 5–10% nas bordas (a malha estica um pouco; sem margem, o desenho pode cortar).
- [ ] O fundo é transparente (não é branco nem xadrez “de mentira”).
- [ ] A imagem não tem sombra ou fundo semitransparente grudado.
- [ ] O maior lado tem 768–1024 px. Não precisa ser 4K: o app reduz e você perde detalhe à toa.
- [ ] Se for camada, o tamanho e o alinhamento são **idênticos** aos da base.
- [ ] Os nomes dos arquivos ajudam o app: `feliz.png`, `boca_aberta.png`, `olhos_fechados.png`, `cabelo.png`, `oculos.png`.

---

## 4. Como separar as camadas (Krita, Photoshop ou GIMP)

Você não precisa separar tudo. Comece pela base e adicione só o que realmente ganha com parallax: franja/cabelo, chapéu, óculos e roupa.

### No Krita (grátis)

1. Abra o desenho do avatar.
2. No painel **Camadas**, separe o que for camada: `base`, `cabelo`, `oculos`, `chapeu`.
3. Deixe a `base` visível e esconda as outras.
4. **Arquivo → Exportar…** e salve `base.png` com transparência.
5. Repita: deixe só a camada desejada visível, exporte com o **mesmo tamanho de tela** e nomeie `cabelo.png`, `oculos.png`, etc.
6. Não recorte a tela. O Krita exporta a área do documento inteiro, que é o que queremos.

### No Photoshop

1. Organize as camadas.
2. Para cada camada, use **Arquivo → Exportar → Exportar como… → PNG**.
3. Mantenha a opção de **tamanho do documento** e transparência.
4. Se usar **Salvar uma cópia**, escolha PNG e não marque “aparar” nem “usar área de recorte”.

### No GIMP

1. Deixe visível só a camada que quer exportar.
2. **Arquivo → Exportar como…** → `.png`.
3. Não use “Exportar para” com recorte. O tamanho deve ser o da imagem inteira.
4. Repita para as outras camadas.

### Dica para alinhar

Antes de exportar, diminua a opacidade da camada e confira se ela “cai” exatamente sobre a base. Se estiver deslocada 2 px, corrija agora: no app é difícil acertar depois.

---

## 5. Como importar no app

1. Abra o Mini VTuber.
2. Vá para a aba **Imagens**.
3. Arraste os PNGs para a área de importação (ou clique e escolha todos).
4. O app abre o assistente de classificação. Para a base, escolha:
   - **Olhos:** aberto, meio, fechado ou qualquer;
   - **Boca:** fechada, meia, aberta ou qualquer;
   - **Expressão:** neutro, feliz, etc. (ou “qualquer”).
5. Para uma camada (chapéu, óculos, cabelo):
   - role até **Camada** e marque **Usar como camada (acessório)**;
   - escolha **Desenhar atrás do avatar** para cauda, asas ou cabelo comprido que fica atrás do corpo. Sem marcar, ela fica na frente;
   - ajuste a **Profundidade** (o app sugere um valor pelo nome do arquivo, mas você pode mudar);
   - ajuste a **Escala** se o PNG foi exportado um pouco maior ou menor;
   - use o **Balanço** para o cabelo/braço balançar com mola quando você mexe a cabeça. Óculos e chapéu ficam melhores com pouco ou nenhum balanço;
   - clique em **Definir pivô no desenho** e depois no ponto que deve ficar fixo (raiz do cabelo, ombro, base da cauda). É em volta dele que a peça gira;
   - escolha a **Expressão** em que ela aparece. `qualquer` mostra sempre; `neutro` só no rosto neutro; `feliz` só na expressão feliz.
6. Clique em **Concluir**.

### Quantas imagens eu preciso?

Você **não** precisa separar o corpo inteiro. Só vira camada o que deve se mover sozinho ou ficar na frente/atrás do avatar:

| O que você quer | Imagens |
|---|---|
| Avatar com olhos, boca e expressões | **1 PNG** (o conversor gera as 9 variações) |
| Cabelo ou cauda balançando | +1 PNG do cabelo/cauda |
| Chapéu/óculos com profundidade ou que dá para esconder | +1 PNG (senão pode deixar na base) |
| Braço que se mexe separado | +1 PNG por braço |

Todas as camadas usam o **mesmo tamanho e alinhamento da imagem base**, com o resto transparente. Um GIF, APNG ou WebP animado também funciona como camada (com **Animar GIF, APNG e WebP** ligado): a animação toca em loop e a mola balança a peça por cima.

Pode usar **quantas peças quiser**: franja, cabelo de trás, chapéu, óculos, brinco, cauda, asa, braço. Para controlar quem fica por cima, use profundidades levemente diferentes (ex.: 1,20 / 1,25 / 1,30) — com o mesmo valor, vale a ordem da lista. Todas as peças balançam **no mesmo sentido**; o Balanço muda só a intensidade. Duas caudas em sentidos opostos exigiriam um rig (Fase 2).

> A camada é rígida: ela gira em volta do pivô e ganha parallax, mas não entorta como a base. Para ondulação desenhada, use um GIF animado; para articulação real, seria um rig (Fase 2, fora do app).

### Ordem das camadas

O app desenha primeiro as camadas marcadas como **atrás**, depois o avatar e por último as camadas da **frente**. Dentro de cada grupo, vale a profundidade: menor primeiro, maior por último.

| Camada | Atrás? | Profundidade sugerida | Efeito |
|---|---|---|---|
| Cauda / asas / cabelo comprido | Sim | 0,5–1,0 | aparece atrás do corpo |
| Roupa / corpo | Não | 0,5–0,7 | quase parada, acompanha pouco a cabeça |
| Cabelo de trás | Sim | 0,8–1,0 | acompanha o corpo |
| Cabelo da frente / franja | Não | 1,1–1,3 | balança um pouco mais |
| Óculos | Não | 1,0–1,3 | colado ao rosto; acima disso ganha parallax forte |
| Chapéu / tiara | Não | 1,0–1,4 | colado à cabeça; acima disso pode descolar |

Profundidade **0** deixa a camada praticamente presa à base. **2** dá o maior parallax. Se ficar exagerado, diminua. O app sugere valores perto de 1,0 justamente para a peça não descolar da cabeça.

> Para uma camada **atrás** aparecer, o PNG do avatar precisa ser transparente na área em volta do corpo. Se a base for um retângulo opaco, a camada de trás fica escondida.

> A camada não é deformada pela malha como a base; ela recebe o movimento de parallax, rotação e profundidade, e pode girar em volta do pivô com a mola. Para acessórios, é o suficiente e evita distorção.

---

## 6. Ajustes que importam

Vá para **Ajustes → Movimento 2.5D**.

| Ajuste | O que faz | Comece com |
|---|---|---|
| **Dar vida ao avatar (malha)** | Liga o 2.5D. Desligado, volta ao desenho rígido. | Ligado |
| **Intensidade** | Quanto a imagem estica/inclina ao virar a cabeça. | 1,0 (1,2 se quiser mais) |
| **Respiração parada** | Sobe e desce de leve mesmo sem falar. | Desligado se for só cabeça; ligado se for busto/corpo |
| **Cabelo e roupa (mola)** | Atraso/balanço do topo da imagem. | 0,3–0,6 para cabeça; 0,6–1,0 para busto |
| **Qualidade da malha** | 12×12 leve, 20×20 normal, 28×28 alta. | 20×20 |
| **Movimento** (em Sensibilidade) | Amplitude geral do parallax. | 1,0 |
| **Estabilização** | One Euro: reduz tremor sem atrasar. | 1,0 |
| **Qualidade das imagens** | Resolução interna dos PNGs. | 768 px |

### Receita para avatar só de cabeça

- Malha ligada, intensidade **1,0–1,2**.
- Respiração **desligada** (cabeça flutuando sobe/desce estranho).
- Mola **0,3–0,6**.
- Malha **20×20**.
- Movimento **0,8–1,2**.

### Receita para busto/corpo

- Intensidade **0,8–1,0**.
- Respiração **ligada**.
- Mola **0,6–1,0**.
- Malha **20×20** ou **28×28** se o PC aguentar.
- Movimento **1,0**.

### Testar sem câmera

Na seção **Movimento 2.5D**, clique em **Testar movimento**. O avatar faz uma sequência de “olhadas” para os lados, inclinação e sobe/desce por cerca de 3 segundos. Serve para ver a malha funcionando e comparar ajustes antes de ligar a câmera.

O botão **Guia do 2.5D** abre este arquivo no GitHub.

---

## 7. Como o app desenha (para entender os limites)

- A imagem escolhida pela expressão/olhos/boca é texturizada uma vez e desenhada com uma malha de 12×12, 20×20 ou 28×28 vértices.
- O topo da imagem se move mais que a base: é o que dá a sensação de pescoço/tronco.
- A respiração altera a escala vertical de leve; a mola usa a velocidade da cabeça para balançar o topo com atraso.
- As camadas de trás são desenhadas antes da base; as da frente, depois. Cada uma tem parallax multiplicado pela profundidade.
- A mola da camada usa a velocidade da cabeça para girar a peça em volta do pivô, com atraso. O balanço volta sozinho quando você para de mexer.
- O app só redesenha quando algo muda (rosto, expressão, piscada, respiração, animação ou camada). Avatar parado quase não gasta CPU.
- O desenho da prévia custa 0,1–0,3 ms por quadro. O custo maior é o rastreio e o Spout.

### O que o 2.5D **não** faz

- Não cria ângulos novos que não existem na arte (não vira a cabeça 90°).
- Não separa olhos, boca e cabelo automaticamente. Para olhos e boca separados, use o modo **Rosto articulado** (veja o `GUIA-ROSTO.md`); ele exige que você desenhe e exporte as peças.
- Não substitui um modelo Live2D rigado.
- Não anima o corpo inteiro com física independente.

Se você exagerar na intensidade, o rosto pode esticar. O ponto bom costuma ser **1,0–1,4**.

---

## 8. Desempenho

Medições no PC de teste (Windows, webcam comum):

| Item | Custo aproximado |
|---|---|
| Desenho da prévia 2.5D | 0,1–0,3 ms por quadro |
| Spout 512×512 | ~6 ms por quadro |
| Spout 720×720 | ~10 ms por quadro |
| Spout 1080×1080 | ~18 ms por quadro |
| Rastreio Face Landmarker | ~18–21 ms por inferência |
| Rastreio Face Mesh clássico | ~9 ms por inferência |

Dicas:

- Prefira **Spout 512** e imagens **768 px**. É o que a maioria das lives precisa.
- Se o PC engasgar, use **Modo econômico**: 768 px, Spout 512, 12 FPS, malha 12×12 e prévia escondida.
- A malha 12×12 é bem mais leve que a 28×28 e quase não se nota em avatar de cabeça.
- Desligue a **prévia da câmera** durante a live.
- Com o Spout ligado, você pode minimizar a janela: o rastreio e o desenho continuam.
- Sem Spout, a janela minimizada pausa o rastreio/desenho para economizar CPU (a câmera continua ligada).

---

## 9. Usar na OBS

### Windows — Spout2

1. **Ajustes → Spout (OBS)** → ligue **Enviar avatar com fundo transparente**.
2. Tamanho: **512×512** (recomendado) ou 720 se o avatar for grande.
3. Na OBS, adicione a fonte **Spout2 Capture** e escolha **Mini VTuber**.
4. O fundo sai transparente; não precisa de chroma key.

### Linux — captura de janela

1. Deixe a janela do Mini VTuber visível (não minimize).
2. Aperte **H** para esconder o painel e deixar só o avatar no fundo verde.
3. Na OBS, use **Captura de Janela** apontando para o Mini VTuber.
4. Aplique **Chroma Key** na cor do fundo (verde, magenta ou escuro).

No Linux não existe Spout; o caminho é captura de janela + chroma key. O 2.5D funciona igual.

---

## 10. Problemas comuns

| Problema | Causa provável | Solução |
|---|---|---|
| A camada aparece deslocada | O PNG da camada foi recortado no tamanho dela | Exporte de novo com o mesmo tamanho e alinhamento da base |
| O avatar estica demais | Intensidade/movimento altos | Baixe a intensidade para 0,8–1,0 e o movimento para 0,8 |
| O avatar parece “de borracha” | Mola alta ou malha muito fina | Mola 0,3–0,6 e malha 20×20 |
| A borda do desenho corta | Falta margem na arte | Deixe 5–10% de margem e reimporte |
| A imagem fica borrada | Arquivo pequeno ou qualidade baixa | Use 768–1024 px no maior lado |
| A piscada automática não aparece | Não há imagem com olhos fechados | Importe um PNG com olhos fechados (`olhos_fechados.png`) |
| O 2.5D não move | Malha desligada ou imagem sem margem | Ligue **Dar vida ao avatar** e clique em **Testar movimento** |
| A camada some em certas expressões | Expressão da camada é específica | Marque a camada como `qualquer` para aparecer sempre |
| O PC esquenta | Spout 1080 + malha 28 + Face Landmarker | Use 512, malha 20, rastreio 12/15 FPS |
| Fundo escuro ao redor do PNG | Alpha “sujo” na arte | Use transparência limpa; o app já pré-multiplica o alpha para evitar borda escura |

---

## 11. Checklist final

- [ ] PNG base com fundo transparente e margem.
- [ ] Camadas no mesmo tamanho e alinhadas.
- [ ] Imagens entre 768 e 1024 px.
- [ ] Camadas marcadas como **Camada** com profundidade 0,5–2,0.
- [ ] Camadas de trás marcadas com **Desenhar atrás do avatar** e base com transparência.
- [ ] Pivô definido nas peças que balançam (raiz do cabelo, ombro, base da cauda).
- [ ] **Dar vida ao avatar** ligado.
- [ ] Intensidade 1,0–1,2; mola 0,3–0,6 (só cabeça).
- [ ] **Testar movimento** passou sem estranheza.
- [ ] Câmera ligada e rosto calibrado.
- [ ] Spout 512 (Windows) ou captura de janela + chroma key (Linux).
- [ ] Se usa piscada automática, existe imagem de olhos fechados.

---

## 12. Próximo nível

O 2.5D dá parallax, respiração e mola com as imagens que você já tem. Se quiser olhos e boca separados, o passo intermediário é o **Rosto articulado** (`GUIA-ROSTO.md`): só os olhos e a boca se movem, com o corpo parado. Se quiser um modelo com olhos, boca e cabelo articulados de verdade, o caminho é o Live2D — veja o **[GUIA-LIVE2D.md](GUIA-LIVE2D.md)**. Ele explica a arte em camadas, o Cubism Editor, a licença e o que precisa ser baixado.

Para o uso do dia a dia, comece pelo 2.5D: é rápido, leve e já deixa o avatar com vida.
