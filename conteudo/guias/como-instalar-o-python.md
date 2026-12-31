---
titulo: "Como instalar o Python no Windows, macOS e Linux"
descricao: "Passo a passo para instalar o Python no Windows, no macOS e no Linux, conferir a versão no terminal, escolher um editor e rodar o primeiro programa."
resumo: "Passo a passo para instalar o Python no Windows, no macOS e no Linux, conferir se deu certo no terminal e rodar o primeiro programa. Inclui o que fazer no celular e os problemas mais comuns."
ordem: 4
atualizado: 2026-12-30
---

## Você precisa instalar agora?

Para começar a aprender, não. O [curso Python do Zero](/python/) e o [interpretador Python online](/interpretador-python-online/) rodam o código dentro do navegador, sem instalar nada.

Instalar o Python no computador passa a valer a pena quando você quiser:

- salvar seus programas em arquivos e organizar em pastas;
- ler e gravar arquivos do seu computador (planilhas, textos, imagens);
- usar bibliotecas que não vêm com o Python e precisam ser instaladas;
- trabalhar sem depender da internet.

Se você está nas primeiras aulas, pode deixar a instalação para depois. Se já quer dar esse passo, siga o roteiro do seu sistema.

## Qual versão baixar

Baixe sempre a **versão estável mais recente** que aparece em [python.org/downloads](https://www.python.org/downloads/). O site reconhece o seu sistema e mostra o botão certo.

Em dezembro de 2026, a série estável mais recente é a 3.15. Esse número muda todo ano, então confie no que o site mostra, e não em um número que você leu em um tutorial.

Duas observações:

- Tudo o que você aprende no curso funciona em qualquer versão recente do Python 3. Você não precisa da última versão para estudar.
- Fuja de tutoriais que falam em Python 2. Ele foi aposentado, e os comandos são diferentes.

## Windows

A documentação oficial recomenda hoje o **Python install manager** (gerenciador de instalação do Python). É um programa pequeno que instala o Python, cria os comandos `python` e `py` e cuida das atualizações.

1. Acesse [python.org/downloads](https://www.python.org/downloads/) e baixe o Python install manager. Ele também está disponível na Microsoft Store.
2. Abra o arquivo baixado e clique em **Install**.
3. Abra o terminal: clique no menu Iniciar, digite `terminal` ou `powershell` e aperte <kbd>Enter</kbd>.
4. Digite `python` e aperte <kbd>Enter</kbd>. Na primeira vez, se ainda não houver nenhuma versão instalada, o gerenciador baixa e instala a versão estável mais recente.
5. Se aparecer uma pergunta sobre adicionar uma pasta ao PATH, você pode aceitar. Segundo a documentação, esse passo é opcional.
6. Quando aparecer o sinal `>>>`, o Python está funcionando. Digite `exit()` para sair.

Para conferir a versão instalada, feche o terminal, abra de novo e digite:

```
python --version
```

A resposta deve ser algo como `Python 3.15.3`. Se o comando `python` não for reconhecido, tente:

```
py --version
```

O comando `py list` mostra todas as versões do Python instaladas pelo gerenciador.

### O que é o PATH

PATH é uma lista de pastas que o Windows consulta quando você digita um comando no terminal. Se a pasta do Python não está nessa lista, o Windows responde que o comando não foi reconhecido, mesmo com o Python instalado.

### Se você usar o instalador tradicional

Para algumas versões, o python.org ainda oferece o instalador antigo, um arquivo `.exe`. A documentação oficial avisa que ele está sendo descontinuado e que deixará de ser produzido a partir do Python 3.16.

Se você usar esse instalador, **marque a caixa que adiciona o Python ao PATH** na primeira tela, antes de clicar em **Install Now**. Esquecer essa caixa é uma causa clássica do erro "python não é reconhecido como um comando".

### Se o comando python abrir a loja ou não for encontrado

A documentação oficial indica estes passos:

1. No menu Iniciar, procure a tela de aliases de execução de aplicativo (em inglês, *Manage app execution aliases*).
2. Confira se os itens do Python estão ativados. Se já estiverem, desative e ative de novo.
3. Feche o terminal e abra outro, para ele carregar as mudanças.

## macOS

O macOS pode trazer um comando `python3` instalado pela Apple para as ferramentas de desenvolvimento dela. A documentação oficial avisa que ele costuma ser mais antigo e que não deve ser alterado nem apagado. O caminho recomendado é instalar a versão do python.org, que passa a ser usada no lugar.

1. Acesse [python.org/downloads](https://www.python.org/downloads/) e baixe o instalador para macOS. É um arquivo `.pkg`, que funciona em Macs com processador Apple e Intel.
2. Abra o arquivo e avance pelas telas: introdução, licença (clique em **Agree** para aceitar) e instalação. O instalador pede a senha de um usuário administrador.
3. Ao terminar, abra a pasta **Aplicativos**. Haverá uma pasta com o nome do Python e o número da versão.
4. Dentro dela, dê dois cliques em **Install Certificates.command**. Uma janela do Terminal abre, instala os certificados de segurança que o Python usa para acessar a internet e avisa quando termina.
5. Abra o aplicativo **Terminal** e confira a versão.

```
python3 --version
```

No macOS, o comando é `python3`, com o 3 no final.

## Linux

A maioria das distribuições Linux já vem com o Python instalado. Abra o terminal e confira:

```
python3 --version
```

Se aparecer um número de versão, está pronto. A versão da sua distribuição pode ser um pouco mais antiga que a do python.org. Para estudar, isso não é problema.

Se o Python não estiver instalado, use o gerenciador de pacotes da distribuição. No Ubuntu, no Debian e nos sistemas derivados deles:

```
sudo apt update
sudo apt install python3
```

Em algumas distribuições, o IDLE (o editor que acompanha o Python) vem em um pacote separado. A documentação oficial lista os comandos:

```
sudo apt install idle
sudo dnf install python3-idle
```

A primeira linha é para Debian e Ubuntu. A segunda é para Fedora e sistemas da mesma família.

> [!nota] No Linux e no macOS, use `python3`. O comando `python`, sem o número, pode não existir ou apontar para outra coisa.

## Celular e tablet

Não existe um aplicativo oficial do Python para instalar no celular e sair escrevendo programas. A documentação oficial explica que, no Android e no iPhone, o Python só funciona embutido dentro de um aplicativo, o que é assunto para quem desenvolve aplicativos, e não para quem está começando.

Existem aplicativos de terceiros que rodam Python no celular, com qualidade e limitações variadas. Para aprender, o caminho mais simples é continuar no navegador: o [curso](/python/) e o [interpretador online](/interpretador-python-online/) funcionam no celular do mesmo jeito que no computador.

## Teste a instalação

Com o Python instalado, faça dois testes.

**Teste 1: o modo interativo.** No terminal, digite `python` (Windows) ou `python3` (macOS e Linux) e aperte <kbd>Enter</kbd>. Vai aparecer o sinal `>>>`, que significa "pode digitar". Escreva a linha abaixo e aperte <kbd>Enter</kbd>:

```
print("Python instalado e funcionando!")
```

A frase deve aparecer logo embaixo.

Para sair do modo interativo, digite `exit()`.

**Teste 2: um arquivo.** Programas de verdade ficam salvos em arquivos com a extensão `.py`.

1. Crie uma pasta para os seus estudos, por exemplo `estudos-python`.
2. Em um editor de código, crie um arquivo chamado `ola.py` dentro dessa pasta, com a linha `print("Olá, mundo!")`.
3. No terminal, entre na pasta com o comando `cd` seguido do caminho dela.
4. Rode o arquivo.

```
python ola.py
```

No macOS e no Linux, troque `python` por `python3`. Se a frase aparecer no terminal, a instalação está completa.

## Escolha um editor de código

Você pode escrever Python em qualquer editor de texto simples, mas um editor de código ajuda: ele colore o programa, cuida do recuo e roda o arquivo com um atalho.

### IDLE, o editor que vem com o Python

O IDLE é o ambiente de desenvolvimento que acompanha o Python. É simples, e isso é uma vantagem para quem está começando: poucos botões e nada para configurar.

1. Abra o IDLE. No Windows, procure por IDLE no menu Iniciar. No macOS, ele fica na pasta do Python, dentro de Aplicativos.
2. Vá em **File** e escolha **New File** para abrir uma janela de edição.
3. Escreva o programa e salve com um nome terminado em `.py`.
4. Vá em **Run** e escolha **Run Module**, ou aperte <kbd>F5</kbd>. A saída aparece na janela principal, chamada Shell.

Se você não encontrar o IDLE nos menus, ele também abre pelo terminal:

```
python -m idlelib
```

### Outros editores gratuitos

Existem vários editores gratuitos que funcionam bem com Python. O Visual Studio Code é um editor de uso geral, usado com muitas linguagens. O Thonny foi criado pensando em iniciantes. Há muitos outros.

Não existe o melhor editor. Escolha um, aprenda o básico (criar arquivo, salvar, rodar) e siga em frente. Trocar de editor mais tarde é fácil, e o seu código funciona em qualquer um.

## Problemas comuns

| Sintoma | O que fazer |
|---|---|
| "python não é reconhecido" no Windows | Feche e abra o terminal. Tente `py --version`. Confira os aliases de execução de aplicativo, como explicado na seção do Windows. |
| O comando `python` abre a Microsoft Store | O Python ainda não foi instalado, ou os aliases precisam ser ajustados. Veja a seção do Windows. |
| `python --version` mostra uma versão antiga | Há mais de um Python instalado. No Windows, `py list` mostra todos. No macOS e no Linux, use `python3`. |
| "command not found" no macOS ou no Linux | Use `python3` em vez de `python`. Se continuar, a instalação não terminou. |
| O programa pede um módulo e dá erro | Veja a página do [ModuleNotFoundError](/erros-do-python/modulenotfounderror/). |
| O programa não encontra um arquivo | Veja a página do [FileNotFoundError](/erros-do-python/filenotfounderror/). |

## Fontes

Os passos deste guia foram conferidos na documentação oficial do Python em 30 de dezembro de 2026:

- [Python Setup and Usage](https://docs.python.org/3/using/index.html), a parte da documentação que trata da instalação em cada sistema.
- [Using Python on Windows](https://docs.python.org/3/using/windows.html), [Using Python on macOS](https://docs.python.org/3/using/mac.html) e [Using Python on Unix platforms](https://docs.python.org/3/using/unix.html).
- [Using Python on Android](https://docs.python.org/3/using/android.html) e [Using Python on iOS](https://docs.python.org/3/using/ios.html).
- [IDLE](https://docs.python.org/3/library/idle.html), a página do editor que acompanha o Python.
- [Página de downloads do python.org](https://www.python.org/downloads/), para a versão estável atual.

A instalação muda com o tempo. Se alguma tela estiver diferente do que está descrito aqui, vale o que diz a documentação oficial.

## E agora?

Com o Python instalado, você pode repetir no seu computador tudo o que faz aqui no site. Se ainda está aprendendo os fundamentos, continue pelo [curso Python do Zero](/python/): as aulas e os exercícios funcionam do mesmo jeito, e você usa a instalação para os seus próprios experimentos.

:::faq
P: Preciso instalar o Python para fazer o curso?
R: Não. O curso roda o Python dentro do navegador, no computador ou no celular. A instalação só é necessária quando você quiser trabalhar com arquivos do seu computador ou usar bibliotecas que precisam ser instaladas.

P: O Python é gratuito?
R: Sim. O Python é um projeto de código aberto, com download gratuito em python.org, inclusive para uso comercial. Desconfie de sites que cobram pelo download.

P: Qual é a diferença entre os comandos python, python3 e py?
R: Todos iniciam o Python. No macOS e no Linux, o comando usual é python3. No Windows, a instalação oficial cria os comandos python e py. O comando py também serve para escolher entre várias versões instaladas.

P: Posso ter mais de uma versão do Python instalada?
R: Pode. As versões convivem sem problema. O cuidado é saber qual delas está rodando o seu programa: confira com o comando de versão e, ao instalar bibliotecas, use python -m pip install para instalar na mesma versão que executa o programa.

P: Dá para instalar o Python no celular?
R: Não há um aplicativo oficial do Python para programar no celular. Existem aplicativos de terceiros, mas, para aprender, o mais simples é usar o navegador: o curso e o interpretador online deste site funcionam no celular.

P: Instalei e o terminal diz que o comando não existe. O que eu faço?
R: Feche o terminal e abra de novo, porque ele só enxerga a instalação depois de reiniciado. No Windows, tente o comando py. No macOS e no Linux, use python3. Se continuar, siga a seção de problemas comuns deste guia.
:::fim
