# Harness do Código do Zero.
# Este arquivo roda DENTRO do Pyodide, tanto no navegador (Web Worker) quanto no
# Node (npm run validar e testes). É a única fonte de verdade de como o código do
# aluno é executado e de como um teste é medido.
import builtins
import io
import json
import linecache
import math
import os
import random
import shutil
import sys
import traceback

ARQUIVO = "programa.py"
PASTA = "/home/aluno/execucao"
LIMITE_SAIDA = 60000  # caracteres por execução
LIMITE_ARQUIVO = 100000  # caracteres lidos de volta de cada arquivo esperado

_input_original = builtins.input


class LimiteDeSaida(BaseException):
    """Interrompe programas que imprimem sem parar (herda de BaseException
    para que um `except Exception` do aluno não a engula)."""


class _Coletor:
    def __init__(self, emitir):
        self.emitir = emitir
        self.eventos = []
        self.saida = []
        self.total = 0

    def registrar(self, tipo, texto):
        if not texto:
            return
        self.total += len(texto)
        if self.total > LIMITE_SAIDA:
            raise LimiteDeSaida()
        if tipo == "saida":
            self.saida.append(texto)
        if self.emitir is not None:
            self.emitir(tipo, texto)
        elif self.eventos and self.eventos[-1][0] == tipo:
            self.eventos[-1][1] += texto
        else:
            self.eventos.append([tipo, texto])


class _Fluxo(io.TextIOBase):
    def __init__(self, coletor, tipo):
        super().__init__()
        self._coletor = coletor
        self._tipo = tipo

    def writable(self):
        return True

    def write(self, texto):
        if not isinstance(texto, str):
            raise TypeError("write() precisa de um texto (str)")
        self._coletor.registrar(self._tipo, texto)
        return len(texto)

    def flush(self):
        pass


def _preparar_pasta(arquivos):
    shutil.rmtree(PASTA, ignore_errors=True)
    os.makedirs(PASTA, exist_ok=True)
    os.chdir(PASTA)
    for nome, conteudo in (arquivos or {}).items():
        nome = os.path.basename(str(nome))
        with open(os.path.join(PASTA, nome), "w", encoding="utf-8") as arq:
            arq.write(str(conteudo))


def _mensagem_de(exc):
    try:
        return str(exc)
    except Exception:  # __str__ do aluno com defeito (não devolve texto, por exemplo)
        return ""


def _descrever(exc, fase):
    tipo = type(exc).__name__
    linha = None
    tb = exc.__traceback__
    while tb is not None and tb.tb_frame.f_code.co_filename != ARQUIVO:
        tb = tb.tb_next
    if isinstance(exc, SyntaxError):
        if exc.filename == ARQUIVO:
            linha = exc.lineno
        mensagem = str(exc.msg or _mensagem_de(exc))
    else:
        mensagem = _mensagem_de(exc)
    atual = tb
    while atual is not None:
        if atual.tb_frame.f_code.co_filename == ARQUIVO:
            linha = atual.tb_lineno
        atual = atual.tb_next
    try:
        # Só os quadros do programa do aluno: nada do harness nem do Pyodide.
        quadros = [q for q in traceback.extract_tb(tb) if q.filename == ARQUIVO]
        partes = []
        if quadros:
            partes.append("Traceback (most recent call last):\n")
            partes.extend(traceback.StackSummary.from_list(quadros).format())
        # Com o traceback junto, o Python também sugere nomes parecidos ("Did you mean: 'nome'?").
        partes.extend(traceback.TracebackException(type(exc), exc, tb, compact=True).format_exception_only())
        texto = "".join(partes)
    except Exception:  # nunca deixar o relatório de erro falhar
        texto = tipo + ": " + mensagem
    return {
        "tipo": tipo,
        "mensagem": mensagem,
        "linha": linha,
        "texto": texto[-6000:],
        "fase": fase,
    }


def _iguais(obtido, esperado):
    if isinstance(esperado, bool) or isinstance(obtido, bool):
        return type(obtido) is type(esperado) and obtido == esperado
    numeros = (int, float)
    if isinstance(esperado, numeros) and isinstance(obtido, numeros):
        if isinstance(esperado, float) or isinstance(obtido, float):
            return math.isclose(obtido, esperado, rel_tol=1e-9, abs_tol=1e-9)
        return obtido == esperado
    if isinstance(esperado, (list, tuple)):
        return (
            type(obtido) is type(esperado)
            and len(obtido) == len(esperado)
            and all(_iguais(a, b) for a, b in zip(obtido, esperado))
        )
    if isinstance(esperado, dict):
        return (
            isinstance(obtido, dict)
            and obtido.keys() == esperado.keys()
            and all(_iguais(obtido[k], esperado[k]) for k in esperado)
        )
    return type(obtido) is type(esperado) and obtido == esperado


def _repr_curto(valor):
    try:
        texto = repr(valor)
    except Exception:
        texto = "<valor sem representação>"
    return texto if len(texto) <= 2000 else texto[:2000] + "…"


def executar(codigo, entradas=None, arquivos=None, semente=None, chamada=None,
             esperado=None, arquivos_esperados=None, emitir=None):
    """Roda `codigo` como um programa e devolve um dicionário simples (só
    textos, números, listas e dicionários) com tudo o que aconteceu."""
    codigo = str(codigo).replace("\r\n", "\n").replace("\r", "\n")
    fila = [str(e) for e in (entradas or [])]
    total_entradas = len(fila)
    coletor = _Coletor(emitir)
    resultado = {
        "saida": "",
        "eventos": coletor.eventos,
        "erro": None,
        "chamada": None,
        "arquivos": {},
        "saida_cortada": False,
        "entradas_usadas": 0,
        "entradas_total": total_entradas,
    }

    def entrada_do_aluno(pergunta=""):
        coletor.registrar("pergunta", str(pergunta))
        if not fila:
            raise EOFError("o programa pediu mais uma entrada com input(), "
                           "mas não há mais linhas em Entradas")
        valor = fila.pop(0)
        resultado["entradas_usadas"] += 1
        coletor.registrar("entrada", valor + "\n")
        return valor

    saida_antiga, erro_antigo, stdin_antigo = sys.stdout, sys.stderr, sys.stdin
    sys.stdout = _Fluxo(coletor, "saida")
    sys.stderr = _Fluxo(coletor, "aviso")
    sys.stdin = io.StringIO("")
    builtins.input = entrada_do_aluno
    if semente is not None:
        random.seed(semente)
    else:
        random.seed()
    try:
        _preparar_pasta(arquivos)
        linecache.cache[ARQUIVO] = (len(codigo), None, codigo.splitlines(True), ARQUIVO)
        espaco = {"__name__": "__main__", "__builtins__": builtins}
        try:
            exec(compile(codigo, ARQUIVO, "exec"), espaco)
        except SystemExit:
            pass
        except LimiteDeSaida:
            resultado["saida_cortada"] = True
        except BaseException as exc:  # noqa: BLE001 - queremos relatar qualquer erro
            resultado["erro"] = _descrever(exc, "programa")

        if chamada is not None and resultado["erro"] is None and not resultado["saida_cortada"]:
            try:
                obtido = eval(compile(str(chamada), ARQUIVO, "eval"), espaco)
                alvo = eval(compile(str(esperado), "<esperado>", "eval"), {"__builtins__": builtins})
                resultado["chamada"] = {
                    "retorno": _repr_curto(obtido),
                    "esperado": _repr_curto(alvo),
                    "iguais": bool(_iguais(obtido, alvo)),
                }
            except SystemExit:
                resultado["chamada"] = {"retorno": "", "esperado": str(esperado), "iguais": False}
            except LimiteDeSaida:
                resultado["saida_cortada"] = True
            except BaseException as exc:  # noqa: BLE001
                resultado["erro"] = _descrever(exc, "chamada")

        for nome in arquivos_esperados or []:
            nome = os.path.basename(str(nome))
            try:
                with open(os.path.join(PASTA, nome), encoding="utf-8") as arq:
                    resultado["arquivos"][nome] = arq.read(LIMITE_ARQUIVO)
            except Exception:
                resultado["arquivos"][nome] = None
    finally:
        sys.stdout, sys.stderr, sys.stdin = saida_antiga, erro_antigo, stdin_antigo
        builtins.input = _input_original
    resultado["saida"] = "".join(coletor.saida)
    return resultado


def executar_json(pedido, emitir=None):
    """Mesma coisa que `executar`, mas recebe e devolve JSON em texto. É a porta
    usada pelo JavaScript: assim nenhum objeto do Python atravessa a fronteira."""
    dados = json.loads(pedido)
    resultado = executar(
        dados.get("codigo", ""),
        entradas=dados.get("entradas"),
        arquivos=dados.get("arquivos"),
        semente=dados.get("semente"),
        chamada=dados.get("chamada"),
        esperado=dados.get("esperado"),
        arquivos_esperados=dados.get("arquivosEsperados"),
        emitir=emitir,
    )
    return json.dumps(resultado, ensure_ascii=False)
