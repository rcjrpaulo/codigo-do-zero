# Measures which lines of src/py/harness.py run (sys.settrace, no dependencies).
# Receives `source` (harness text) and `requests` (JSON); leaves the result in `report` (JSON).
import json as _json
import sys as _sys

_FILE = "harness.py"
_seen = set()


def _all_lines(code):
    lines = {line for _, _, line in code.co_lines() if line}
    for constant in code.co_consts:
        if hasattr(constant, "co_lines"):
            lines |= _all_lines(constant)
    return lines


def _trace(frame, event, _arg):
    if frame.f_code.co_filename != _FILE:
        return None
    _seen.add(frame.f_lineno)
    return _trace


_code = compile(source, _FILE, "exec")
_namespace = {"__name__": "harness"}
_events = []
_sys.settrace(_trace)
try:
    exec(_code, _namespace)
    _results = []
    for _request in _json.loads(requests):
        _emit = (lambda kind, text: _events.append([kind, text])) if _request.pop("live", False) else None
        _results.append(_json.loads(_namespace["execute_json"](_json.dumps(_request), _emit)))
finally:
    _sys.settrace(None)

_lines = _all_lines(_code)
report = _json.dumps({
    "total": len(_lines),
    "missing": sorted(_lines - _seen),
    "results": _results,
    "events": _events,
})
