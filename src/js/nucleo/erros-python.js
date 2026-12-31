// Explica em português os erros mais comuns do Python.
// Lógica pura: recebe {tipo, mensagem, linha} e devolve textos simples (nunca HTML).

/** Tipos que têm página própria em /erros-do-python/<slug>/ */
export const PAGINAS_DE_ERRO = {
  SyntaxError: 'syntaxerror',
  IndentationError: 'indentationerror',
  TabError: 'indentationerror',
  NameError: 'nameerror',
  UnboundLocalError: 'nameerror',
  TypeError: 'typeerror',
  ValueError: 'valueerror',
  IndexError: 'indexerror',
  KeyError: 'keyerror',
  ZeroDivisionError: 'zerodivisionerror',
  AttributeError: 'attributeerror',
  ModuleNotFoundError: 'modulenotfounderror',
  ImportError: 'modulenotfounderror',
  FileNotFoundError: 'filenotfounderror',
  RecursionError: 'recursionerror',
  EOFError: 'eoferror',
};

const NOMES_DE_TIPO = {
  str: 'texto (str)',
  int: 'número inteiro (int)',
  float: 'número com vírgula (float)',
  bool: 'verdadeiro/falso (bool)',
  list: 'lista (list)',
  dict: 'dicionário (dict)',
  tuple: 'tupla (tuple)',
  set: 'conjunto (set)',
  NoneType: 'None (nada)',
  function: 'função',
  range: 'range',
};
const tipoPt = t => NOMES_DE_TIPO[t] || t;

// Cada regra: [tipo(s), regex da mensagem, função que monta a explicação]
// /^/ aceita qualquer mensagem, inclusive vazia (um assert sem texto, por exemplo).
const REGRAS = [
  // ---------- SyntaxError ----------
  [
    'SyntaxError',
    /'(\(|\[|\{)' was never closed/,
    m => ({
      titulo: `Faltou fechar um ${m[1]}`,
      explicacao: `Você abriu um "${m[1]}" e o Python chegou ao fim sem encontrar o fechamento.`,
      dicas: [
        'Conte os símbolos: cada ( precisa de um ), cada [ de um ] e cada { de um }.',
        'O erro costuma estar na linha indicada ou na linha de cima.',
      ],
    }),
  ],
  [
    'SyntaxError',
    /unmatched '(\)|\]|\})'/,
    m => ({
      titulo: `Sobrou um ${m[1]}`,
      explicacao: `Existe um "${m[1]}" fechando algo que não foi aberto.`,
      dicas: ['Apague o símbolo que sobrou ou abra o par dele no lugar certo.'],
    }),
  ],
  [
    'SyntaxError',
    /closing parenthesis '(.)' does not match opening parenthesis '(.)'/,
    m => ({
      titulo: 'Abriu com um símbolo e fechou com outro',
      explicacao: `Você abriu com "${m[2]}" e fechou com "${m[1]}". Os pares precisam combinar.`,
      dicas: ['( fecha com ), [ fecha com ] e { fecha com }.'],
    }),
  ],
  [
    'SyntaxError',
    /unterminated (triple-quoted )?(f-)?string literal/,
    () => ({
      titulo: 'Texto sem aspas no final',
      explicacao: 'Um texto começou com aspas e não foi fechado na mesma linha.',
      dicas: [
        'Todo texto precisa abrir e fechar com o mesmo tipo de aspas: "assim" ou \'assim\'.',
        'Se o texto tem aspas dentro, use o outro tipo por fora: "caixa d\'água".',
      ],
    }),
  ],
  [
    'SyntaxError',
    /Missing parentheses in call to 'print'/,
    () => ({
      titulo: 'O print precisa de parênteses',
      explicacao: 'No Python 3, print é uma função: o que vai ser mostrado fica entre parênteses.',
      dicas: ['Escreva print("Olá") em vez de print "Olá".'],
    }),
  ],
  [
    'SyntaxError',
    /expected ':'/,
    () => ({
      titulo: 'Faltou o dois-pontos (:)',
      explicacao:
        'Linhas que começam com if, elif, else, for, while, def, class, try ou except terminam com dois-pontos.',
      dicas: ['Coloque : no fim da linha indicada.'],
    }),
  ],
  // Antes da regra do ==: o Python acrescenta "Maybe you meant '=='" também nesta mensagem.
  [
    'SyntaxError',
    /cannot assign to (literal|expression|function call|comparison)/,
    () => ({
      titulo: 'O lado esquerdo do = precisa ser um nome',
      explicacao: 'Para guardar um valor, o nome da variável fica à esquerda e o valor à direita: idade = 20.',
      dicas: ['Confira se a ordem não está invertida.', 'Se a ideia era comparar, use ==.'],
    }),
  ],
  [
    'SyntaxError',
    /Maybe you meant '==' (or ':=' )?instead of '='/,
    () => ({
      titulo: 'Para comparar, use ==',
      explicacao:
        'Um sinal de igual (=) guarda um valor em uma variável. Para perguntar "é igual?", o Python usa dois sinais (==).',
      dicas: ['Em um if ou while, troque = por ==.'],
    }),
  ],
  [
    'SyntaxError',
    /Perhaps you forgot a comma/,
    () => ({
      titulo: 'Parece que faltou uma vírgula (ou aspas)',
      explicacao: 'O Python encontrou duas coisas seguidas sem nada separando.',
      dicas: [
        'Dentro de print() e de listas, separe os itens com vírgula.',
        'Se era para ser um texto, coloque entre aspas.',
      ],
    }),
  ],
  [
    'SyntaxError',
    /invalid character '([^']+)'/,
    m => ({
      titulo: `Caractere estranho no código: ${m[1]}`,
      explicacao:
        'Esse caractere não faz parte da linguagem. Isso é comum quando o código é copiado de um site ou do celular e as aspas viram aspas curvas (“ ”).',
      dicas: ['Apague o caractere e digite de novo pelo teclado.', 'Use aspas retas: " ou \'.'],
    }),
  ],
  [
    'SyntaxError',
    /invalid decimal literal/,
    () => ({
      titulo: 'Número escrito de um jeito que o Python não entende',
      explicacao: 'Nomes de variável não podem começar com número, e números decimais usam ponto, não vírgula.',
      dicas: ['Troque 2nota por nota2.', 'Escreva 3.5 em vez de 3,5.'],
    }),
  ],
  [
    'SyntaxError',
    /f-string/,
    () => ({
      titulo: 'Problema dentro de uma f-string',
      explicacao: 'O que fica entre chaves { } em uma f-string precisa ser um código Python válido.',
      dicas: ['Confira se toda chave aberta foi fechada.', 'Dentro das chaves, use o outro tipo de aspas.'],
    }),
  ],
  [
    'SyntaxError',
    /'(return|break|continue)' outside (function|loop)/,
    m => ({
      titulo: `${m[1]} fora do lugar`,
      explicacao:
        m[1] === 'return'
          ? 'O return só pode aparecer dentro de uma função (dentro de um def).'
          : `O ${m[1]} só pode aparecer dentro de um laço (for ou while).`,
      dicas: ['Confira a indentação: a linha pode ter ficado fora do bloco.'],
    }),
  ],
  [
    'SyntaxError',
    /expected 'except' or 'finally' block/,
    () => ({
      titulo: 'Todo try precisa de um except',
      explicacao: 'Depois do bloco try, o Python espera um except (ou finally) alinhado com ele.',
      dicas: ['Confira se o except existe e se está na mesma coluna do try.'],
    }),
  ],
  [
    'SyntaxError',
    /invalid syntax|unexpected EOF/,
    () => ({
      titulo: 'O Python não entendeu essa linha',
      explicacao: 'Erro de sintaxe é erro de "gramática": alguma coisa foi escrita fora das regras da linguagem.',
      dicas: [
        'Olhe a linha indicada e também a linha de cima.',
        'Procure aspas, parênteses, vírgulas ou dois-pontos faltando.',
        'Confira se alguma palavra do Python foi escrita errada (por exemplo, esle em vez de else).',
      ],
    }),
  ],

  // ---------- IndentationError ----------
  [
    ['IndentationError'],
    /expected an indented block/,
    () => ({
      titulo: 'Faltou o recuo (indentação)',
      explicacao:
        'Depois de uma linha que termina com dois-pontos, as linhas de dentro do bloco precisam começar mais à direita.',
      dicas: ['Dê 4 espaços (ou aperte Tab) no início da linha indicada.'],
    }),
  ],
  [
    ['IndentationError'],
    /unexpected indent/,
    () => ({
      titulo: 'Recuo sobrando',
      explicacao: 'Essa linha começa com espaços a mais, sem estar dentro de um bloco (if, for, while, def...).',
      dicas: ['Apague os espaços do começo da linha, ou alinhe com as linhas vizinhas do mesmo bloco.'],
    }),
  ],
  [
    ['IndentationError'],
    /unindent does not match/,
    () => ({
      titulo: 'Recuo desalinhado',
      explicacao: 'As linhas de um mesmo bloco precisam começar exatamente na mesma coluna.',
      dicas: ['Use sempre 4 espaços por nível.', 'Confira se a linha indicada está alinhada com as outras do bloco.'],
    }),
  ],
  [
    ['TabError'],
    /^/,
    () => ({
      titulo: 'Mistura de Tab com espaços',
      explicacao: 'No mesmo bloco, parte das linhas foi recuada com Tab e parte com espaços.',
      dicas: ['Apague o recuo das linhas do bloco e refaça todas do mesmo jeito (4 espaços).'],
    }),
  ],

  // ---------- NameError ----------
  [
    'NameError',
    /name '([^']+)' is not defined(?:\. Did you mean: '([^']+)')?/,
    m => ({
      titulo: `O Python não conhece o nome "${m[1]}"`,
      explicacao: `Você usou "${m[1]}", mas nada com esse nome foi criado antes dessa linha.`,
      dicas: [
        ...(m[2] ? [`Será que você quis escrever "${m[2]}"?`] : []),
        'Confira a escrita: maiúsculas e minúsculas fazem diferença (nome é diferente de Nome).',
        'Se era para ser um texto, faltaram as aspas.',
        'A variável precisa ser criada em uma linha anterior à linha que a usa.',
      ],
    }),
  ],
  [
    'UnboundLocalError',
    /^/,
    () => ({
      titulo: 'Variável usada antes de receber um valor dentro da função',
      explicacao: 'Dentro de uma função, a variável foi usada antes da linha que dá um valor a ela.',
      dicas: [
        'Dê um valor inicial à variável no começo da função.',
        'Se o valor vem de fora, receba-o como parâmetro.',
      ],
    }),
  ],

  // ---------- TypeError ----------
  [
    'TypeError',
    /can only concatenate str \(not "([^"]+)"\) to str/,
    m => ({
      titulo: 'Não dá para juntar texto com número usando +',
      explicacao: `Você tentou somar um texto com um valor do tipo ${tipoPt(m[1])}. O + só junta texto com texto.`,
      dicas: [
        'Transforme o número em texto: "Idade: " + str(idade).',
        'Ou use uma f-string: f"Idade: {idade}".',
        'Ou separe por vírgula no print: print("Idade:", idade).',
      ],
    }),
  ],
  [
    'TypeError',
    /unsupported operand type\(s\) for (\S+): '([^']+)' and '([^']+)'/,
    m => ({
      titulo: `A operação ${m[1]} não funciona entre esses dois tipos`,
      explicacao: `De um lado há um valor do tipo ${tipoPt(m[2])} e do outro um valor do tipo ${tipoPt(m[3])}.`,
      dicas: [
        'Tudo o que vem do input() é texto. Para fazer conta, converta: int(input()) ou float(input()).',
        'Se um dos lados é None, alguma função não devolveu valor (faltou return).',
      ],
    }),
  ],
  [
    'TypeError',
    /'([^']+)' not supported between instances of '([^']+)' and '([^']+)'/,
    m => ({
      titulo: `Não dá para comparar com ${m[1]} valores de tipos diferentes`,
      explicacao: `Você comparou um valor do tipo ${tipoPt(m[2])} com um do tipo ${tipoPt(m[3])}.`,
      dicas: ['Se o valor veio do input(), converta com int() ou float() antes de comparar.'],
    }),
  ],
  [
    'TypeError',
    /'([^']+)' object is not callable/,
    m => ({
      titulo: 'Você colocou parênteses em algo que não é função',
      explicacao: `Um valor do tipo ${tipoPt(m[1])} foi usado como se fosse uma função.`,
      dicas: [
        'Confira se você não criou uma variável com nome de função (print, input, len, sum, list, str...).',
        'Entre um número e um parêntese, falta o sinal: 2 * (3 + 1).',
      ],
    }),
  ],
  [
    'TypeError',
    /'([^']+)' object is not iterable/,
    m => ({
      titulo: 'Esse valor não pode ser percorrido',
      explicacao: `O for (ou uma função como sum, list, max) recebeu um valor do tipo ${tipoPt(m[1])}, que não é uma sequência.`,
      dicas: ['Para repetir N vezes, use for i in range(n).'],
    }),
  ],
  [
    'TypeError',
    /'([^']+)' object is not subscriptable/,
    m => ({
      titulo: 'Esse valor não aceita colchetes',
      explicacao: `Você usou [ ] em um valor do tipo ${tipoPt(m[1])}. Colchetes servem para listas, textos, tuplas e dicionários.`,
      dicas: ['Confira se a variável guarda mesmo o que você imagina. Use print(type(variavel)).'],
    }),
  ],
  [
    'TypeError',
    /(list|tuple|string) indices must be integers/,
    () => ({
      titulo: 'A posição precisa ser um número inteiro',
      explicacao:
        'Entre os colchetes de uma lista, tupla ou texto vai a posição (0, 1, 2...), e ela precisa ser um int.',
      dicas: [
        'Se a posição veio do input(), converta com int().',
        'Para buscar por nome, a estrutura certa é o dicionário.',
      ],
    }),
  ],
  [
    'TypeError',
    /missing (\d+) required positional argument/,
    m => ({
      titulo: 'Faltou passar valor para a função',
      explicacao: `A função esperava mais ${m[1]} valor(es) entre os parênteses na hora da chamada.`,
      dicas: ['Compare a linha do def com a linha em que você chama a função: a quantidade de valores tem de bater.'],
    }),
  ],
  [
    'TypeError',
    /takes (\d+) positional arguments? but (\d+) (was|were) given/,
    m => ({
      titulo: 'Valores demais na chamada da função',
      explicacao: `A função aceita ${m[1]} valor(es), mas recebeu ${m[2]}.`,
      dicas: ['Compare a linha do def com a linha em que você chama a função.'],
    }),
  ],
  [
    'TypeError',
    /object of type '([^']+)' has no len\(\)/,
    m => ({
      titulo: 'len() não funciona com esse valor',
      explicacao: `len() conta os itens de textos, listas, tuplas e dicionários. Um valor do tipo ${tipoPt(m[1])} não tem tamanho.`,
      dicas: ['Para contar os dígitos de um número, transforme em texto antes: len(str(numero)).'],
    }),
  ],
  [
    'TypeError',
    /can't multiply sequence by non-int/,
    () => ({
      titulo: 'Multiplicação entre texto e número quebrado (ou entre dois textos)',
      explicacao: 'Um dos valores da multiplicação é texto. Texto só pode ser repetido por um número inteiro.',
      dicas: ['Tudo o que vem do input() é texto: converta com int() ou float() antes de multiplicar.'],
    }),
  ],
  [
    'TypeError',
    /must be str, not ([a-zA-Z]+)|expected str instance, ([a-zA-Z]+) found/,
    () => ({
      titulo: 'Aqui era esperado um texto',
      explicacao: 'Essa operação só aceita texto (str), e recebeu outro tipo de valor.',
      dicas: ['Converta com str(valor).'],
    }),
  ],
  [
    'TypeError',
    /^/,
    () => ({
      titulo: 'Tipo de valor errado para essa operação',
      explicacao: 'O Python tentou fazer uma operação com um valor de um tipo que não combina com ela.',
      dicas: [
        'Use print(type(variavel)) para ver o tipo de cada valor envolvido.',
        'Lembre que input() sempre devolve texto.',
      ],
    }),
  ],

  // ---------- ValueError ----------
  [
    'ValueError',
    /invalid literal for int\(\) with base 10: '([^']*)'/,
    m => ({
      titulo: 'Esse texto não é um número inteiro',
      explicacao: `int() tentou transformar "${m[1]}" em número inteiro e não conseguiu.`,
      dicas: [
        m[1] === ''
          ? 'O texto estava vazio: nenhuma entrada foi digitada.'
          : 'int() só aceita dígitos (e um sinal de menos na frente).',
        'Para números com casas decimais, use float(). E o separador é ponto: 3.5.',
      ],
    }),
  ],
  [
    'ValueError',
    /could not convert string to float: '([^']*)'/,
    m => ({
      titulo: 'Esse texto não é um número',
      explicacao: `float() tentou transformar "${m[1]}" em número e não conseguiu.`,
      dicas: ['Use ponto no lugar da vírgula: 3.5.', 'Confira se a entrada não veio vazia ou com letras.'],
    }),
  ],
  [
    'ValueError',
    /not enough values to unpack \(expected (\d+), got (\d+)\)/,
    m => ({
      titulo: 'Faltaram valores para preencher as variáveis',
      explicacao: `Do lado esquerdo há ${m[1]} variáveis, mas do lado direito só vieram ${m[2]} valor(es).`,
      dicas: ['A quantidade de variáveis e de valores precisa ser igual.'],
    }),
  ],
  [
    'ValueError',
    /too many values to unpack \(expected (\d+)/,
    m => ({
      titulo: 'Sobraram valores',
      explicacao: `Do lado esquerdo há ${m[1]} variáveis, mas do lado direito vieram mais valores do que isso.`,
      dicas: ['A quantidade de variáveis e de valores precisa ser igual.'],
    }),
  ],
  [
    'ValueError',
    /not in list|substring not found/,
    () => ({
      titulo: 'O item procurado não existe',
      explicacao: 'Você pediu a posição de algo que não está na lista (ou no texto).',
      dicas: ['Antes de procurar, confira com: if item in lista.'],
    }),
  ],
  [
    'ValueError',
    /^/,
    () => ({
      titulo: 'Valor inválido para essa operação',
      explicacao: 'O tipo do valor está certo, mas o conteúdo não serve para o que foi pedido.',
      dicas: ['Mostre o valor com print() logo antes da linha do erro para ver o que chegou ali.'],
    }),
  ],

  // ---------- IndexError / KeyError ----------
  [
    'IndexError',
    /(list|string|tuple) index out of range|pop from empty list/,
    () => ({
      titulo: 'Essa posição não existe',
      explicacao: 'Você pediu uma posição maior do que o tamanho da lista (ou do texto).',
      dicas: [
        'As posições começam em 0. Em uma lista com 3 itens, as posições são 0, 1 e 2.',
        'A última posição é sempre len(lista) - 1 (ou use lista[-1]).',
        'Confira se a lista não está vazia.',
      ],
    }),
  ],
  [
    'KeyError',
    /(.*)/,
    m => ({
      titulo: 'Essa chave não existe no dicionário',
      explicacao: `Você pediu a chave ${m[1]}, e o dicionário não tem essa chave.`,
      dicas: [
        'Confira a escrita da chave (maiúsculas, acentos e espaços contam).',
        'Use dicionario.get(chave) para receber None em vez de erro quando a chave não existir.',
        'Ou confira antes: if chave in dicionario.',
      ],
    }),
  ],

  // ---------- outros ----------
  [
    'ZeroDivisionError',
    /^/,
    () => ({
      titulo: 'Divisão por zero',
      explicacao: 'Não existe divisão por zero na matemática, e o Python também não faz.',
      dicas: ['Antes de dividir, confira com um if se o divisor é diferente de zero.'],
    }),
  ],
  [
    'AttributeError',
    /'NoneType' object has no attribute '([^']+)'/,
    m => ({
      titulo: 'Você tentou usar algo que é None (nada)',
      explicacao: `O valor antes do ponto em .${m[1]} é None. Isso acontece quando uma função não devolveu nada.`,
      dicas: [
        'Funções como lista.sort() e lista.append() mudam a lista e devolvem None: não guarde o resultado delas em uma variável.',
        'Se a função é sua, confira se ela tem return.',
      ],
    }),
  ],
  [
    'AttributeError',
    /'([^']+)' object has no attribute '([^']+)'(?:\. Did you mean: '([^']+)')?/,
    m => ({
      titulo: `"${m[2]}" não existe para esse tipo de valor`,
      explicacao: `Um valor do tipo ${tipoPt(m[1])} não tem nada chamado "${m[2]}".`,
      dicas: [
        ...(m[3] ? [`Será que você quis escrever "${m[3]}"?`] : []),
        'Confira a escrita do que vem depois do ponto.',
        'Confira se a variável guarda o tipo que você imagina: print(type(variavel)).',
      ],
    }),
  ],
  [
    ['ModuleNotFoundError', 'ImportError'],
    /No module named '([^']+)'/,
    m => ({
      titulo: `O módulo "${m[1]}" não está disponível`,
      explicacao:
        'O Python não encontrou esse módulo. Aqui no navegador funciona a biblioteca padrão do Python (math, random, datetime, json e outros).',
      dicas: [
        'Confira a escrita do nome do módulo.',
        'Bibliotecas que precisam ser instaladas (como requests ou pandas) não estão disponíveis neste site.',
      ],
    }),
  ],
  [
    'FileNotFoundError',
    /^/,
    () => ({
      titulo: 'Arquivo não encontrado',
      explicacao: 'O programa tentou abrir para leitura um arquivo que não existe.',
      dicas: [
        'Confira o nome do arquivo, com a extensão (por exemplo, notas.txt).',
        'Para criar o arquivo, abra com o modo "w".',
      ],
    }),
  ],
  [
    'RecursionError',
    /^/,
    () => ({
      titulo: 'A função chamou a si mesma vezes demais',
      explicacao: 'Uma função que chama a si mesma precisa de um caso em que ela para. Aqui ela nunca parou.',
      dicas: ['Confira se existe um if que devolve um valor sem chamar a função de novo.'],
    }),
  ],
  [
    'EOFError',
    /^/,
    () => ({
      titulo: 'O programa pediu uma entrada que não existe',
      explicacao:
        'Cada input() do programa lê uma linha do campo Entradas. O programa chamou input() mais vezes do que há linhas ali.',
      dicas: [
        'Escreva no campo Entradas uma linha para cada input() do programa.',
        'Se o input() está dentro de um laço, confira se o laço termina.',
      ],
    }),
  ],
  [
    'AssertionError',
    /^/,
    () => ({
      titulo: 'Uma verificação (assert) falhou',
      explicacao: 'O programa tem um assert, e a condição dele deu falso.',
      dicas: [],
    }),
  ],
  [
    'OverflowError',
    /^/,
    () => ({
      titulo: 'Número grande demais',
      explicacao: 'O resultado da conta ficou grande demais para um número com casas decimais.',
      dicas: ['Confira se algum laço não está multiplicando o valor mais vezes do que deveria.'],
    }),
  ],
  [
    'MemoryError',
    /^/,
    () => ({
      titulo: 'Faltou memória',
      explicacao: 'O programa tentou guardar dados demais na memória.',
      dicas: ['Confira se alguma lista não está crescendo sem parar dentro de um laço.'],
    }),
  ],
];

/** Primeira regra do tipo cuja mensagem casa; null se o erro não tem explicação própria. */
function acharExplicacao(tipo, mensagem) {
  for (const [tipos, regex, montar] of REGRAS) {
    if (![tipos].flat().includes(tipo)) continue;
    const m = regex.exec(mensagem);
    if (m) return montar(m);
  }
  return null;
}

/** A sugestão "Did you mean" só aparece no texto do traceback, não na mensagem da exceção. */
function mensagemComSugestao(erro) {
  const mensagem = String(erro?.mensagem || '').slice(0, 500);
  const sugestao = /\. Did you mean: '[^']+'/.exec(String(erro?.texto || '').slice(-600));
  return sugestao && !mensagem.includes('Did you mean') ? mensagem + sugestao[0] : mensagem;
}

/**
 * @param {{tipo?:string, mensagem?:string, texto?:string, linha?:number|null}} erro
 * @returns {{titulo:string, explicacao:string, dicas:string[], linha:number|null, pagina:string|null, tipo:string}}
 */
export function explicarErro(erro) {
  const tipo = String(erro?.tipo || 'Erro').slice(0, 60);
  const linha = Number.isInteger(erro?.linha) && erro.linha > 0 ? erro.linha : null;
  const achado = acharExplicacao(tipo, mensagemComSugestao(erro)) || {
    titulo: `O programa parou com um erro (${tipo})`,
    explicacao: 'Leia a última linha da mensagem do Python abaixo: ela diz o tipo do erro e o motivo.',
    dicas: ['Procure a linha indicada e confira o que acontece nela, passo a passo.'],
  };
  return { ...achado, linha, tipo, pagina: Object.hasOwn(PAGINAS_DE_ERRO, tipo) ? PAGINAS_DE_ERRO[tipo] : null };
}
