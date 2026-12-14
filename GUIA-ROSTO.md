# Guia: rosto articulado por arquivos separados

Este guia ensina a montar o modo **Rosto articulado** do Mini VTuber (1.8.0). Nele, o corpo, o cabelo e as peças ficam parados; só os **olhos** e a **boca** se movem. É o meio-termo entre o PNGTuber comum e o Live2D: bem mais vivo que uma imagem parada e bem mais simples que um rig completo.

Você **não marca regiões** no conversor. A arte vem em PNGs separados, todos na mesma tela transparente do avatar. O app só encaixa as peças pelo nome do arquivo e pelo tamanho da tela.

---

## 1. Como funciona

O app desenha, nesta ordem:

1. a **base** (avatar sem olhos e sem boca);
2. o **olho esquerdo** e o **olho direito**, deslocados alguns pixels para olhar para os lados;
3. a **boca**, trocando entre fechada, meia e aberta conforme a voz ou a boca detectada pela câmera.

O corpo não balança, não respira e não recebe parallax nesse modo. Se você usa peças 2.5D, elas continuam aparecendo na frente/atrás, mas ficam paradas. Para voltar ao 2.5D normal, desligue **Mover só os olhos e a boca** na aba **Rosto**.

| Recurso | PNGTuber comum | Rosto articulado | Live2D |
|---|---|---|---|
| Corpo/cabelo | parado | parado | articulado |
| Olhos | troca a imagem inteira | olho separado olha e pisca | olho rigado |
| Boca | troca a imagem inteira | boca separada abre e fecha | boca rigada |
| Arte necessária | 1 a 9 imagens | base + 2 olhos + boca | PSD fatiado |
| Dificuldade | baixa | média | alta |

---

## 2. O que desenhar

Você precisa de **uma tela transparente** com o avatar inteiro (ou busto). Todas as peças usam exatamente o mesmo tamanho e a mesma posição dessa tela.

### Base

- O avatar completo, com cabelo, roupa, sobrancelhas, blush etc.
- **Sem olhos e sem boca.** Deixe só a pele nesses lugares.
- Se a sua arte original tem olhos e boca pintados, apague-os ou use uma camada de pele por cima antes de exportar.
- A base é o que fica visível quando os olhos estão fechados e a boca está fechada.

### Olhos (dois arquivos separados)

- **Olho esquerdo** e **olho direito**, cada um na sua camada.
- Cada olho precisa de pelo menos dois estados:
  - **aberto** (normal);
  - **fechado** (piscada).
- O estado **meio** é opcional. Se você não tiver, o app usa o aberto no lugar.
- Desenhe o olho fechado na **mesma posição** do aberto, cobrindo o mesmo espaço. O app troca um pelo outro sem mover a peça.
- Exporte a camada do olho inteira, **sem recortar**. A tela toda fica transparente, menos o olho.
- Não inclua sobrancelha, franja ou cabelo na camada do olho. Esses pixels vão se deslocar junto com o olho quando ele olhar para os lados.

### Boca

- Estados: **fechada**, **meia** (opcional) e **aberta**.
- A boca fechada deve cobrir qualquer resto de boca que exista na base.
- Desenhe os três estados na mesma posição e exporte cada um na tela inteira.
- A boca aberta pode ter céu da boca, língua e dentes; ela aparece por cima da base.

> **Regra de ouro:** todos os PNGs têm o mesmo tamanho em pixels e o desenho na mesma posição. Não recorte a peça no tamanho dela.

---

## 3. Nomes dos arquivos

O app reconhece português e inglês, com ou sem acento e com `-`, `_` ou espaço. Estes nomes funcionam de primeira:

| Peça | Nome sugerido |
|---|---|
| Base | `base.png` |
| Olho esquerdo aberto | `olho-esquerdo-aberto.png` |
| Olho esquerdo meio (opcional) | `olho-esquerdo-meio.png` |
| Olho esquerdo fechado | `olho-esquerdo-fechado.png` |
| Olho direito aberto | `olho-direito-aberto.png` |
| Olho direito meio (opcional) | `olho-direito-meio.png` |
| Olho direito fechado | `olho-direito-fechado.png` |
| Boca fechada | `boca-fechada.png` |
| Boca meia (opcional) | `boca-meia.png` |
| Boca aberta | `boca-aberta.png` |

Também aceita `eye-left-open`, `mouth-closed`, `esq`/`dir`, `e1`/`e2`, `piscando`, `half` e `open`. Se um arquivo não for reconhecido, você pode encaixar na mão: clique no espaço correspondente e escolha o PNG.

A base também pode se chamar `avatar.png`, `personagem.png`, `corpo.png` ou `rosto.png`.

---

## 4. Como exportar (Krita, Photoshop, GIMP)

### Krita

1. Deixe visíveis a base, os dois olhos e a boca em camadas separadas.
2. Esconda as camadas de olhos e boca. Exporte **Arquivo → Exportar…** como `base.png`, com transparência e o **tamanho do documento**.
3. Deixe visível só o olho esquerdo aberto. Exporte `olho-esquerdo-aberto.png`.
4. Repita para o olho esquerdo fechado, olho direito aberto, olho direito fechado e para os estados da boca.
5. Não use “recortar para a camada” nem “aparar”. O tamanho tem que ser o mesmo da base.

### Photoshop

1. Use **Arquivo → Exportar → Exportar como… → PNG**.
2. Mantenha **tamanho do documento** e transparência.
3. Se usar **Salvar uma cópia**, não marque “aparar” nem “usar área de recorte”.
4. Exporte uma camada por vez, escondendo as outras.

### GIMP

1. Deixe visível só a camada que quer exportar.
2. **Arquivo → Exportar como… → .png**.
3. Não use “Exportar para” com recorte.
4. Repita para todas as peças.

### Conferir o alinhamento

Abra os PNGs em um visualizador com transparência e alterne entre eles. O olho aberto e o fechado devem ocupar o mesmo lugar; a boca também. Se estiver deslocado 2 px, corrija agora: o app não tem tela de ajuste fino nesta versão.

---

## 5. Montar no app

1. Abra o Mini VTuber.
2. Vá para a aba **Rosto**.
3. Clique em **Montar / trocar peças**. Abre a janela **Montar rosto articulado**.
4. Arraste todos os PNGs de uma vez para a área de peças. O app encaixa pelo nome.
5. Confira a prévia: ela pisca, olha para os lados e mexe a boca sozinha. Os botões **Olhar**, **Piscar** e **Falar** ligam e desligam cada teste.
6. Se o botão **Enviar para o Mini VTuber** estiver apagado, veja a lista **Falta:** acima dele e encaixe os arquivos que faltam.
7. Clique em **Enviar para o Mini VTuber**. O app volta para a aba **Rosto** com o modo ligado.
8. Clique em **Testar no avatar** para ver o movimento no palco, sem câmera.

O botão **Remover** apaga só o rosto articulado. As imagens comuns da aba **Imagens** não são apagadas.

### O que é obrigatório

- Base.
- Olho esquerdo aberto e fechado.
- Olho direito aberto e fechado.
- Boca fechada e aberta.

Os estados **meio** são opcionais. Se faltar o meio, a piscada usa aberto/fechado e a boca usa fechada/aberta.

---

## 6. Como usar na live

- Com o modo ligado, o app ignora o movimento da cabeça para a base: o corpo fica parado. Os olhos se deslocam para acompanhar o **yaw** e o **pitch** do seu rosto.
- A piscada automática e a piscada detectada pela câmera trocam o olho aberto pelo fechado.
- A boca abre pela voz do microfone (se **Boca pela voz** estiver ligado) ou pela boca detectada pela câmera (se o rastreio estiver ligado).
- O ajuste **Boca** (sensibilidade) e o **Limiar** do microfone continuam valendo.
- As expressões continuam funcionando: no rosto **neutro** o app usa o rosto articulado; em **feliz**, **bravo** etc., ele mostra a imagem daquela expressão (se existir). Se você não tiver imagem da expressão, o rosto articulado continua.
- Peças 2.5D da frente e de trás continuam aparecendo, mas **paradas**. Para esconder uma peça, desmarque a caixinha dela na aba **Imagens**.

### Dica de arte

- Olhos grandes e com bastante contraste ficam melhores: o deslocamento é de poucos pixels, cerca de 7% da largura do olho.
- A boca aberta pode ser mais larga que a fechada; só não mude a posição do centro.
- Se o seu avatar tem franja sobre os olhos, desenhe a franja na base ou em uma camada 2.5D separada. **Não** coloque a franja na camada do olho.

---

## 7. Backup e perfis

- **Exportar backup** na aba **Imagens** inclui o rosto articulado (`rosto-articulado.json`) junto com as imagens.
- **Importar backup** restaura a base, os olhos e a boca.
- **Perfis de avatar** também guardam o rosto articulado. Ao carregar um perfil, o rosto daquele personagem volta junto.
- O rosto fica salvo no IndexedDB do app (`__rig__current`) e reaparece ao abrir o programa.

---

## 8. Problemas comuns

| Problema | Causa provável | Solução |
|---|---|---|
| A peça aparece deslocada | O PNG foi recortado no tamanho da peça | Exporte de novo com o tamanho da tela inteira |
| A peça foi recusada | Tamanho ou proporção diferente da base | Use a mesma tela da base, sem recortar |
| O olho “arrasta” a sobrancelha | A sobrancelha está na camada do olho | Apague a sobrancelha da camada do olho e deixe na base |
| A boca fechada não cobre a boca da base | A base tem boca desenhada | Apague a boca da base |
| Os olhos não se movem | Modo desligado, expressão ativa ou peça sem estado aberto | Ligue **Mover só os olhos e a boca**, volte ao rosto neutro e confira as peças |
| O corpo ainda se mexe | Uma camada 2.5D está com balanço | No modo articulado as camadas ficam paradas; desligue o modo para o 2.5D normal |
| A prévia pisca, mas o avatar não | O modo está desligado | Ligue a caixinha na aba **Rosto** ou clique em **Testar no avatar** |
| O envio não completa | Faltam peças obrigatórias | Veja a lista **Falta:** e encaixe os arquivos |
| O rosto sumiu depois de reiniciar | O rosto foi removido ou o perfil não o incluía | Monte de novo ou importe o backup |

---

## 9. Limites desta versão

- O rosto articulado é **rígido**: os olhos deslizam e trocam de imagem; não giram em 3D nem mudam de forma.
- Não há detecção automática de olhos/boca na arte. A separação é feita por você, nos arquivos.
- As peças precisam estar na mesma tela da base. Peças recortadas são recusadas para não desalinhar.
- O modo funciona melhor com **cores chapadas** e olhos desenhados inteiros (não só a pupila).
- Não é Live2D: não há física de cabelo nem boca com vários pontos. Para isso, veja `GUIA-LIVE2D.md`.

---

## 10. Checklist final

- [ ] Base sem olhos e sem boca, na tela transparente.
- [ ] Dois olhos separados, aberto e fechado, na mesma posição.
- [ ] Boca fechada e aberta (meia é opcional).
- [ ] Todos os PNGs com o **mesmo tamanho** da base.
- [ ] Nomes reconhecíveis (`olho-esquerdo-aberto.png` etc.).
- [ ] Nenhuma sobrancelha/franja dentro da camada do olho.
- [ ] Prévia do montador piscando, olhando e falando.
- [ ] **Enviar para o Mini VTuber** concluído.
- [ ] **Mover só os olhos e a boca** ligado.
- [ ] **Testar no avatar** passou sem estranheza.
- [ ] Backup exportado depois de acertar.
