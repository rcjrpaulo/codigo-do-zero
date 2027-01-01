// Explains the most common Python errors in Portuguese.
// Pure logic: receives {type, message, line} and returns plain text (never HTML).

/** Types that have their own page at /erros-do-python/<slug>/ */
export const ERROR_PAGES = {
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

const TYPE_NAMES = {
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
const typeLabel = t => TYPE_NAMES[t] || t;

// Each rule: [type(s), message regex, function that builds the explanation]
// /^/ accepts any message, including an empty one (an assert without text, for example).
const RULES = [
  // ---------- SyntaxError ----------
  [
    'SyntaxError',
    /'(\(|\[|\{)' was never closed/,
    m => ({
      title: `Faltou fechar um ${m[1]}`,
      explanation: `Você abriu um "${m[1]}" e o Python chegou ao fim sem encontrar o fechamento.`,
      hints: [
        'Conte os símbolos: cada ( precisa de um ), cada [ de um ] e cada { de um }.',
        'O erro costuma estar na linha indicada ou na linha de cima.',
      ],
    }),
  ],
  [
    'SyntaxError',
    /unmatched '(\)|\]|\})'/,
    m => ({
      title: `Sobrou um ${m[1]}`,
      explanation: `Existe um "${m[1]}" fechando algo que não foi aberto.`,
      hints: ['Apague o símbolo que sobrou ou abra o par dele no lugar certo.'],
    }),
  ],
  [
    'SyntaxError',
    /closing parenthesis '(.)' does not match opening parenthesis '(.)'/,
    m => ({
      title: 'Abriu com um símbolo e fechou com outro',
      explanation: `Você abriu com "${m[2]}" e fechou com "${m[1]}". Os pares precisam combinar.`,
      hints: ['( fecha com ), [ fecha com ] e { fecha com }.'],
    }),
  ],
  [
    'SyntaxError',
    /unterminated (triple-quoted )?(f-)?string literal/,
    () => ({
      title: 'Texto sem aspas no final',
      explanation: 'Um texto começou com aspas e não foi fechado na mesma linha.',
      hints: [
        'Todo texto precisa abrir e fechar com o mesmo tipo de aspas: "assim" ou \'assim\'.',
        'Se o texto tem aspas dentro, use o outro tipo por fora: "caixa d\'água".',
      ],
    }),
  ],
  [
    'SyntaxError',
    /Missing parentheses in call to 'print'/,
    () => ({
      title: 'O print precisa de parênteses',
      explanation: 'No Python 3, print é uma função: o que vai ser mostrado fica entre parênteses.',
      hints: ['Escreva print("Olá") em vez de print "Olá".'],
    }),
  ],
  [
    'SyntaxError',
    /expected ':'/,
    () => ({
      title: 'Faltou o dois-pontos (:)',
      explanation:
        'Linhas que começam com if, elif, else, for, while, def, class, try ou except terminam com dois-pontos.',
      hints: ['Coloque : no fim da linha indicada.'],
    }),
  ],
  // Before the == rule: Python also adds "Maybe you meant '=='" to this message.
  [
    'SyntaxError',
    /cannot assign to (literal|expression|function call|comparison)/,
    () => ({
      title: 'O lado esquerdo do = precisa ser um nome',
      explanation: 'Para guardar um valor, o nome da variável fica à esquerda e o valor à direita: idade = 20.',
      hints: ['Confira se a ordem não está invertida.', 'Se a ideia era comparar, use ==.'],
    }),
  ],
  [
    'SyntaxError',
    /Maybe you meant '==' (or ':=' )?instead of '='/,
    () => ({
      title: 'Para comparar, use ==',
      explanation:
        'Um sinal de igual (=) guarda um valor em uma variável. Para perguntar "é igual?", o Python usa dois sinais (==).',
      hints: ['Em um if ou while, troque = por ==.'],
    }),
  ],
  [
    'SyntaxError',
    /Perhaps you forgot a comma/,
    () => ({
      title: 'Parece que faltou uma vírgula (ou aspas)',
      explanation: 'O Python encontrou duas coisas seguidas sem nada separando.',
      hints: [
        'Dentro de print() e de listas, separe os itens com vírgula.',
        'Se era para ser um texto, coloque entre aspas.',
      ],
    }),
  ],
  [
    'SyntaxError',
    /invalid character '([^']+)'/,
    m => ({
      title: `Caractere estranho no código: ${m[1]}`,
      explanation:
        'Esse caractere não faz parte da linguagem. Isso é comum quando o código é copiado de um site ou do celular e as aspas viram aspas curvas (“ ”).',
      hints: ['Apague o caractere e digite de novo pelo teclado.', 'Use aspas retas: " ou \'.'],
    }),
  ],
  [
    'SyntaxError',
    /invalid decimal literal/,
    () => ({
      title: 'Número escrito de um jeito que o Python não entende',
      explanation: 'Nomes de variável não podem começar com número, e números decimais usam ponto, não vírgula.',
      hints: ['Troque 2nota por nota2.', 'Escreva 3.5 em vez de 3,5.'],
    }),
  ],
  [
    'SyntaxError',
    /f-string/,
    () => ({
      title: 'Problema dentro de uma f-string',
      explanation: 'O que fica entre chaves { } em uma f-string precisa ser um código Python válido.',
      hints: ['Confira se toda chave aberta foi fechada.', 'Dentro das chaves, use o outro tipo de aspas.'],
    }),
  ],
  [
    'SyntaxError',
    /'(return|break|continue)' outside (function|loop)/,
    m => ({
      title: `${m[1]} fora do lugar`,
      explanation:
        m[1] === 'return'
          ? 'O return só pode aparecer dentro de uma função (dentro de um def).'
          : `O ${m[1]} só pode aparecer dentro de um laço (for ou while).`,
      hints: ['Confira a indentação: a linha pode ter ficado fora do bloco.'],
    }),
  ],
  [
    'SyntaxError',
    /expected 'except' or 'finally' block/,
    () => ({
      title: 'Todo try precisa de um except',
      explanation: 'Depois do bloco try, o Python espera um except (ou finally) alinhado com ele.',
      hints: ['Confira se o except existe e se está na mesma coluna do try.'],
    }),
  ],
  [
    'SyntaxError',
    /invalid syntax|unexpected EOF/,
    () => ({
      title: 'O Python não entendeu essa linha',
      explanation: 'Erro de sintaxe é erro de "gramática": alguma coisa foi escrita fora das regras da linguagem.',
      hints: [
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
      title: 'Faltou o recuo (indentação)',
      explanation:
        'Depois de uma linha que termina com dois-pontos, as linhas de dentro do bloco precisam começar mais à direita.',
      hints: ['Dê 4 espaços (ou aperte Tab) no início da linha indicada.'],
    }),
  ],
  [
    ['IndentationError'],
    /unexpected indent/,
    () => ({
      title: 'Recuo sobrando',
      explanation: 'Essa linha começa com espaços a mais, sem estar dentro de um bloco (if, for, while, def...).',
      hints: ['Apague os espaços do começo da linha, ou alinhe com as linhas vizinhas do mesmo bloco.'],
    }),
  ],
  [
    ['IndentationError'],
    /unindent does not match/,
    () => ({
      title: 'Recuo desalinhado',
      explanation: 'As linhas de um mesmo bloco precisam começar exatamente na mesma coluna.',
      hints: ['Use sempre 4 espaços por nível.', 'Confira se a linha indicada está alinhada com as outras do bloco.'],
    }),
  ],
  [
    ['TabError'],
    /^/,
    () => ({
      title: 'Mistura de Tab com espaços',
      explanation: 'No mesmo bloco, parte das linhas foi recuada com Tab e parte com espaços.',
      hints: ['Apague o recuo das linhas do bloco e refaça todas do mesmo jeito (4 espaços).'],
    }),
  ],

  // ---------- NameError ----------
  [
    'NameError',
    /name '([^']+)' is not defined(?:\. Did you mean: '([^']+)')?/,
    m => ({
      title: `O Python não conhece o nome "${m[1]}"`,
      explanation: `Você usou "${m[1]}", mas nada com esse nome foi criado antes dessa linha.`,
      hints: [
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
      title: 'Variável usada antes de receber um valor dentro da função',
      explanation: 'Dentro de uma função, a variável foi usada antes da linha que dá um valor a ela.',
      hints: [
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
      title: 'Não dá para juntar texto com número usando +',
      explanation: `Você tentou somar um texto com um valor do tipo ${typeLabel(m[1])}. O + só junta texto com texto.`,
      hints: [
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
      title: `A operação ${m[1]} não funciona entre esses dois tipos`,
      explanation: `De um lado há um valor do tipo ${typeLabel(m[2])} e do outro um valor do tipo ${typeLabel(m[3])}.`,
      hints: [
        'Tudo o que vem do input() é texto. Para fazer conta, converta: int(input()) ou float(input()).',
        'Se um dos lados é None, alguma função não devolveu valor (faltou return).',
      ],
    }),
  ],
  [
    'TypeError',
    /'([^']+)' not supported between instances of '([^']+)' and '([^']+)'/,
    m => ({
      title: `Não dá para comparar com ${m[1]} valores de tipos diferentes`,
      explanation: `Você comparou um valor do tipo ${typeLabel(m[2])} com um do tipo ${typeLabel(m[3])}.`,
      hints: ['Se o valor veio do input(), converta com int() ou float() antes de comparar.'],
    }),
  ],
  [
    'TypeError',
    /'([^']+)' object is not callable/,
    m => ({
      title: 'Você colocou parênteses em algo que não é função',
      explanation: `Um valor do tipo ${typeLabel(m[1])} foi usado como se fosse uma função.`,
      hints: [
        'Confira se você não criou uma variável com nome de função (print, input, len, sum, list, str...).',
        'Entre um número e um parêntese, falta o sinal: 2 * (3 + 1).',
      ],
    }),
  ],
  [
    'TypeError',
    /'([^']+)' object is not iterable/,
    m => ({
      title: 'Esse valor não pode ser percorrido',
      explanation: `O for (ou uma função como sum, list, max) recebeu um valor do tipo ${typeLabel(m[1])}, que não é uma sequência.`,
      hints: ['Para repetir N vezes, use for i in range(n).'],
    }),
  ],
  [
    'TypeError',
    /'([^']+)' object is not subscriptable/,
    m => ({
      title: 'Esse valor não aceita colchetes',
      explanation: `Você usou [ ] em um valor do tipo ${typeLabel(m[1])}. Colchetes servem para listas, textos, tuplas e dicionários.`,
      hints: ['Confira se a variável guarda mesmo o que você imagina. Use print(type(variavel)).'],
    }),
  ],
  [
    'TypeError',
    /(list|tuple|string) indices must be integers/,
    () => ({
      title: 'A posição precisa ser um número inteiro',
      explanation:
        'Entre os colchetes de uma lista, tupla ou texto vai a posição (0, 1, 2...), e ela precisa ser um int.',
      hints: [
        'Se a posição veio do input(), converta com int().',
        'Para buscar por nome, a estrutura certa é o dicionário.',
      ],
    }),
  ],
  [
    'TypeError',
    /missing (\d+) required positional argument/,
    m => ({
      title: 'Faltou passar valor para a função',
      explanation: `A função esperava mais ${m[1]} valor(es) entre os parênteses na hora da chamada.`,
      hints: ['Compare a linha do def com a linha em que você chama a função: a quantidade de valores tem de bater.'],
    }),
  ],
  [
    'TypeError',
    /takes (\d+) positional arguments? but (\d+) (was|were) given/,
    m => ({
      title: 'Valores demais na chamada da função',
      explanation: `A função aceita ${m[1]} valor(es), mas recebeu ${m[2]}.`,
      hints: ['Compare a linha do def com a linha em que você chama a função.'],
    }),
  ],
  [
    'TypeError',
    /object of type '([^']+)' has no len\(\)/,
    m => ({
      title: 'len() não funciona com esse valor',
      explanation: `len() conta os itens de textos, listas, tuplas e dicionários. Um valor do tipo ${typeLabel(m[1])} não tem tamanho.`,
      hints: ['Para contar os dígitos de um número, transforme em texto antes: len(str(numero)).'],
    }),
  ],
  [
    'TypeError',
    /can't multiply sequence by non-int/,
    () => ({
      title: 'Multiplicação entre texto e número quebrado (ou entre dois textos)',
      explanation: 'Um dos valores da multiplicação é texto. Texto só pode ser repetido por um número inteiro.',
      hints: ['Tudo o que vem do input() é texto: converta com int() ou float() antes de multiplicar.'],
    }),
  ],
  [
    'TypeError',
    /must be str, not ([a-zA-Z]+)|expected str instance, ([a-zA-Z]+) found/,
    () => ({
      title: 'Aqui era esperado um texto',
      explanation: 'Essa operação só aceita texto (str), e recebeu outro tipo de valor.',
      hints: ['Converta com str(valor).'],
    }),
  ],
  [
    'TypeError',
    /^/,
    () => ({
      title: 'Tipo de valor errado para essa operação',
      explanation: 'O Python tentou fazer uma operação com um valor de um tipo que não combina com ela.',
      hints: [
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
      title: 'Esse texto não é um número inteiro',
      explanation: `int() tentou transformar "${m[1]}" em número inteiro e não conseguiu.`,
      hints: [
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
      title: 'Esse texto não é um número',
      explanation: `float() tentou transformar "${m[1]}" em número e não conseguiu.`,
      hints: ['Use ponto no lugar da vírgula: 3.5.', 'Confira se a entrada não veio vazia ou com letras.'],
    }),
  ],
  [
    'ValueError',
    /not enough values to unpack \(expected (\d+), got (\d+)\)/,
    m => ({
      title: 'Faltaram valores para preencher as variáveis',
      explanation: `Do lado esquerdo há ${m[1]} variáveis, mas do lado direito só vieram ${m[2]} valor(es).`,
      hints: ['A quantidade de variáveis e de valores precisa ser igual.'],
    }),
  ],
  [
    'ValueError',
    /too many values to unpack \(expected (\d+)/,
    m => ({
      title: 'Sobraram valores',
      explanation: `Do lado esquerdo há ${m[1]} variáveis, mas do lado direito vieram mais valores do que isso.`,
      hints: ['A quantidade de variáveis e de valores precisa ser igual.'],
    }),
  ],
  [
    'ValueError',
    /not in list|substring not found/,
    () => ({
      title: 'O item procurado não existe',
      explanation: 'Você pediu a posição de algo que não está na lista (ou no texto).',
      hints: ['Antes de procurar, confira com: if item in lista.'],
    }),
  ],
  [
    'ValueError',
    /^/,
    () => ({
      title: 'Valor inválido para essa operação',
      explanation: 'O tipo do valor está certo, mas o conteúdo não serve para o que foi pedido.',
      hints: ['Mostre o valor com print() logo antes da linha do erro para ver o que chegou ali.'],
    }),
  ],

  // ---------- IndexError / KeyError ----------
  [
    'IndexError',
    /(list|string|tuple) index out of range|pop from empty list/,
    () => ({
      title: 'Essa posição não existe',
      explanation: 'Você pediu uma posição maior do que o tamanho da lista (ou do texto).',
      hints: [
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
      title: 'Essa chave não existe no dicionário',
      explanation: `Você pediu a chave ${m[1]}, e o dicionário não tem essa chave.`,
      hints: [
        'Confira a escrita da chave (maiúsculas, acentos e espaços contam).',
        'Use dicionario.get(chave) para receber None em vez de erro quando a chave não existir.',
        'Ou confira antes: if chave in dicionario.',
      ],
    }),
  ],

  // ---------- others ----------
  [
    'ZeroDivisionError',
    /^/,
    () => ({
      title: 'Divisão por zero',
      explanation: 'Não existe divisão por zero na matemática, e o Python também não faz.',
      hints: ['Antes de dividir, confira com um if se o divisor é diferente de zero.'],
    }),
  ],
  [
    'AttributeError',
    /'NoneType' object has no attribute '([^']+)'/,
    m => ({
      title: 'Você tentou usar algo que é None (nada)',
      explanation: `O valor antes do ponto em .${m[1]} é None. Isso acontece quando uma função não devolveu nada.`,
      hints: [
        'Funções como lista.sort() e lista.append() mudam a lista e devolvem None: não guarde o resultado delas em uma variável.',
        'Se a função é sua, confira se ela tem return.',
      ],
    }),
  ],
  [
    'AttributeError',
    /'([^']+)' object has no attribute '([^']+)'(?:\. Did you mean: '([^']+)')?/,
    m => ({
      title: `"${m[2]}" não existe para esse tipo de valor`,
      explanation: `Um valor do tipo ${typeLabel(m[1])} não tem nada chamado "${m[2]}".`,
      hints: [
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
      title: `O módulo "${m[1]}" não está disponível`,
      explanation:
        'O Python não encontrou esse módulo. Aqui no navegador funciona a biblioteca padrão do Python (math, random, datetime, json e outros).',
      hints: [
        'Confira a escrita do nome do módulo.',
        'Bibliotecas que precisam ser instaladas (como requests ou pandas) não estão disponíveis neste site.',
      ],
    }),
  ],
  [
    'FileNotFoundError',
    /^/,
    () => ({
      title: 'Arquivo não encontrado',
      explanation: 'O programa tentou abrir para leitura um arquivo que não existe.',
      hints: [
        'Confira o nome do arquivo, com a extensão (por exemplo, notas.txt).',
        'Para criar o arquivo, abra com o modo "w".',
      ],
    }),
  ],
  [
    'RecursionError',
    /^/,
    () => ({
      title: 'A função chamou a si mesma vezes demais',
      explanation: 'Uma função que chama a si mesma precisa de um caso em que ela para. Aqui ela nunca parou.',
      hints: ['Confira se existe um if que devolve um valor sem chamar a função de novo.'],
    }),
  ],
  [
    'EOFError',
    /^/,
    () => ({
      title: 'O programa pediu uma entrada que não existe',
      explanation:
        'Cada input() do programa lê uma linha do campo Entradas. O programa chamou input() mais vezes do que há linhas ali.',
      hints: [
        'Escreva no campo Entradas uma linha para cada input() do programa.',
        'Se o input() está dentro de um laço, confira se o laço termina.',
      ],
    }),
  ],
  [
    'AssertionError',
    /^/,
    () => ({
      title: 'Uma verificação (assert) falhou',
      explanation: 'O programa tem um assert, e a condição dele deu falso.',
      hints: [],
    }),
  ],
  [
    'OverflowError',
    /^/,
    () => ({
      title: 'Número grande demais',
      explanation: 'O resultado da conta ficou grande demais para um número com casas decimais.',
      hints: ['Confira se algum laço não está multiplicando o valor mais vezes do que deveria.'],
    }),
  ],
  [
    'MemoryError',
    /^/,
    () => ({
      title: 'Faltou memória',
      explanation: 'O programa tentou guardar dados demais na memória.',
      hints: ['Confira se alguma lista não está crescendo sem parar dentro de um laço.'],
    }),
  ],
];

/** First rule of the type whose message matches; null if the error has no explanation of its own. */
function findExplanation(type, message) {
  for (const [types, regex, build] of RULES) {
    if (![types].flat().includes(type)) continue;
    const m = regex.exec(message);
    if (m) return build(m);
  }
  return null;
}

/** The "Did you mean" suggestion only appears in the traceback text, not in the exception message. */
function messageWithSuggestion(error) {
  const message = String(error?.message || '').slice(0, 500);
  const suggestion = /\. Did you mean: '[^']+'/.exec(String(error?.text || '').slice(-600));
  return suggestion && !message.includes('Did you mean') ? message + suggestion[0] : message;
}

/**
 * @param {{type?:string, message?:string, text?:string, line?:number|null}} error
 * @returns {{title:string, explanation:string, hints:string[], line:number|null, page:string|null, type:string}}
 */
export function explainError(error) {
  const type = String(error?.type || 'Erro').slice(0, 60);
  const line = Number.isInteger(error?.line) && error.line > 0 ? error.line : null;
  const found = findExplanation(type, messageWithSuggestion(error)) || {
    title: `O programa parou com um erro (${type})`,
    explanation: 'Leia a última linha da mensagem do Python abaixo: ela diz o tipo do erro e o motivo.',
    hints: ['Procure a linha indicada e confira o que acontece nela, passo a passo.'],
  };
  return { ...found, line, type, page: Object.hasOwn(ERROR_PAGES, type) ? ERROR_PAGES[type] : null };
}
