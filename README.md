# Calendário Pro para Adobe Illustrator

Script gratuito e aberto que gera calendários completos no Adobe Illustrator, com vetores e textos 100% editáveis. Configure tudo numa janela com abas, veja a prévia na prancheta e gere o calendário anual ou um mês por prancheta.

<!-- Dica: troque a linha abaixo por uma imagem de um calendário gerado com o script -->
<!-- ![Exemplo de calendário](exemplo.png) -->

## Download

Baixe o arquivo **`Calendario_Pro.jsx`** na página de [Releases](../../releases) (a versão mais recente fica no topo).

## Como usar

1. Abra (ou crie) um documento no Illustrator.
2. Vá em **Arquivo ▸ Scripts ▸ Outro script…** e escolha `Calendario_Pro.jsx`.
3. Ajuste as opções nas abas. Marque **Pré-visualizar na prancheta** para ver o resultado enquanto configura.
4. Clique em **Gerar calendário**.

**Para o script aparecer direto no menu Arquivo ▸ Scripts**, copie o `.jsx` para a pasta de scripts do Illustrator e reinicie o programa:

- **Windows:** `C:\Program Files\Adobe\Adobe Illustrator <versão>\Presets\pt_BR\Scripts`
- **macOS:** `Aplicativos/Adobe Illustrator <versão>/Presets/pt_BR/Scripts`

(Troque `pt_BR` pelo idioma da sua instalação, se for diferente.)

## Funcionalidades

**Geral**
- Idiomas: português, inglês, espanhol, francês, árabe ou personalizado
- Ano, colunas × linhas, espaçamentos e margem
- Semana começando no domingo, na segunda ou no sábado; escolha dos dias de fim de semana
- Ajuste automático à prancheta ou medidas exatas de coluna e linha
- Cartão atrás de cada mês, modo de um só mês, direção da direita para a esquerda
- Número do dia no centro ou no canto da célula (estilo planner)
- Dias dos meses vizinhos em cor clara (opcional)

**Pranchetas**
- Gera na prancheta ativa ou **um mês por prancheta** nas pranchetas já criadas
- Escolha do primeiro mês, da quantidade de meses e da prancheta inicial
- Sequências que atravessam o ano (ex.: julho/2027 a junho/2028)

**Tipografia e cores**
- Fonte e tamanho para ano, mês, dias da semana, números e lista de feriados, com busca de fontes
- Cores em HEX para cada elemento, com seletor de cores

**Nomes**
- Todos os nomes de meses e dias da semana são editáveis

**Feriados**
- Digitação manual ou importação de CSV/TXT
- Botão que adiciona os feriados nacionais do Brasil do ano escolhido (com Carnaval, Sexta-feira Santa e Corpus Christi calculados automaticamente)
- Lista de eventos abaixo de cada mês ou num cartão separado

**Cartões, células e destaques**
- Cartões: respiro, raio, preenchimento e traço
- Células: cores para dias comuns, fins de semana e feriados; raio, espaçamento e traço; células vazias opcionais
- Barra dos dias da semana: contínua ou em células, com opção de fundo só nos fins de semana
- Destaques: círculo, quadrado, quadrado arredondado ou pílula, em feriados ou em feriados e fins de semana

**Outros**
- Prévia ao vivo na prancheta
- Configurações salvas automaticamente entre usos
- Funciona com documentos em CMYK e RGB

## Formato do arquivo de feriados

Um evento por linha, em CSV ou TXT (UTF-8):

```
2027-01-01, Confraternização Universal
2027-04-21, Tiradentes
25/12/2027, Natal
```

São aceitas datas `AAAA-MM-DD` ou `DD/MM/AAAA`, separadas do nome por vírgula, ponto e vírgula ou tabulação.

## Observações

- Medidas de layout em milímetros; tamanhos de fonte e traços em pontos.
- Enquanto a janela do script está aberta, o Illustrator não permite dar zoom; enquadre a prancheta antes de rodar.
- Textos em árabe exigem o suporte a idiomas do Oriente Médio ativado no Illustrator.

## Problemas e sugestões

Encontrou um erro ou tem uma ideia? Abra uma [issue](../../issues) contando a versão do Illustrator, o sistema operacional e o que aconteceu.

## Licença

[![CC BY-NC-SA 4.0](https://licensebuttons.net/l/by-nc-sa/4.0/88x31.png)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br)

© 2026 Cecilia Moronari Leite. Licenciado sob [Creative Commons Atribuição-NãoComercial-CompartilhaIgual 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br) (veja o arquivo [LICENSE](LICENSE)).

- ✅ Use, copie, modifique e compartilhe à vontade, dando o crédito à autora.
- ✅ Versões modificadas devem ser distribuídas sob esta mesma licença.
- ✅ **Os calendários e artes que você criar com o script são seus e podem ser vendidos.**
- ❌ Não é permitido vender ou cobrar pelo script, original ou modificado.
