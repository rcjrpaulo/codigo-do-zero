# Mede quais linhas de src/py/harness.py rodam (sys.settrace, sem dependências).
# Recebe `fonte` (texto do harness) e `pedidos` (JSON); deixa o resultado em `relatorio` (JSON).
import json as _json
import sys as _sys

_ARQUIVO = "harness.py"
_vistas = set()


def _todas(codigo):
    linhas = {linha for _, _, linha in codigo.co_lines() if linha}
    for constante in codigo.co_consts:
        if hasattr(constante, "co_lines"):
            linhas |= _todas(constante)
    return linhas


def _rastrear(quadro, evento, _arg):
    if quadro.f_code.co_filename != _ARQUIVO:
        return None
    _vistas.add(quadro.f_lineno)
    return _rastrear


_codigo = compile(fonte, _ARQUIVO, "exec")
_espaco = {"__name__": "harness"}
_eventos = []
_sys.settrace(_rastrear)
try:
    exec(_codigo, _espaco)
    _resultados = []
    for _pedido in _json.loads(pedidos):
        _emitir = (lambda tipo, texto: _eventos.append([tipo, texto])) if _pedido.pop("aoVivo", False) else None
        _resultados.append(_json.loads(_espaco["executar_json"](_json.dumps(_pedido), _emitir)))
finally:
    _sys.settrace(None)

_linhas = _todas(_codigo)
relatorio = _json.dumps({
    "total": len(_linhas),
    "faltando": sorted(_linhas - _vistas),
    "resultados": _resultados,
    "eventos": _eventos,
})
