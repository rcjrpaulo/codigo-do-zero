# Código do Zero harness.
# This file runs INSIDE Pyodide, both in the browser (Web Worker) and in
# Node (npm run validate and tests). It is the single source of truth for how the
# student's code is executed and how a test case is measured.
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

PROGRAM_FILE = "programa.py"
PROGRAM_DIR = "/home/aluno/execucao"
OUTPUT_LIMIT = 60000  # characters per run
FILE_LIMIT = 100000  # characters read back from each expected file

_original_input = builtins.input


class OutputLimit(BaseException):
    """Interrupts programs that print without stopping (inherits from BaseException
    so that a student's `except Exception` does not swallow it)."""


class _Collector:
    def __init__(self, emit):
        self.emit = emit
        self.events = []
        self.output = []
        self.total = 0

    def record(self, kind, text):
        if not text:
            return
        self.total += len(text)
        if self.total > OUTPUT_LIMIT:
            raise OutputLimit()
        if kind == "output":
            self.output.append(text)
        if self.emit is not None:
            self.emit(kind, text)
        elif self.events and self.events[-1][0] == kind:
            self.events[-1][1] += text
        else:
            self.events.append([kind, text])


class _Stream(io.TextIOBase):
    def __init__(self, collector, kind):
        super().__init__()
        self._collector = collector
        self._kind = kind

    def writable(self):
        return True

    def write(self, text):
        if not isinstance(text, str):
            raise TypeError("write() precisa de um texto (str)")
        self._collector.record(self._kind, text)
        return len(text)

    def flush(self):
        pass


def _prepare_dir(files):
    shutil.rmtree(PROGRAM_DIR, ignore_errors=True)
    os.makedirs(PROGRAM_DIR, exist_ok=True)
    os.chdir(PROGRAM_DIR)
    for name, content in (files or {}).items():
        name = os.path.basename(str(name))
        with open(os.path.join(PROGRAM_DIR, name), "w", encoding="utf-8") as f:
            f.write(str(content))


def _message_of(exc):
    try:
        return str(exc)
    except Exception:  # faulty __str__ written by the student (does not return text, for example)
        return ""


def _describe(exc, phase):
    kind = type(exc).__name__
    line = None
    tb = exc.__traceback__
    while tb is not None and tb.tb_frame.f_code.co_filename != PROGRAM_FILE:
        tb = tb.tb_next
    if isinstance(exc, SyntaxError):
        if exc.filename == PROGRAM_FILE:
            line = exc.lineno
        message = str(exc.msg or _message_of(exc))
    else:
        message = _message_of(exc)
    current = tb
    while current is not None:
        if current.tb_frame.f_code.co_filename == PROGRAM_FILE:
            line = current.tb_lineno
        current = current.tb_next
    try:
        # Only the frames of the student's program: nothing from the harness or Pyodide.
        frames = [frame for frame in traceback.extract_tb(tb) if frame.filename == PROGRAM_FILE]
        parts = []
        if frames:
            parts.append("Traceback (most recent call last):\n")
            parts.extend(traceback.StackSummary.from_list(frames).format())
        # With the traceback attached, Python also suggests similar names ("Did you mean: 'name'?").
        parts.extend(traceback.TracebackException(type(exc), exc, tb, compact=True).format_exception_only())
        text = "".join(parts)
    except Exception:  # never let the error report fail
        text = kind + ": " + message
    return {
        "type": kind,
        "message": message,
        "line": line,
        "text": text[-6000:],
        "phase": phase,
    }


def _equal(actual, expected):
    if isinstance(expected, bool) or isinstance(actual, bool):
        return type(actual) is type(expected) and actual == expected
    numbers = (int, float)
    if isinstance(expected, numbers) and isinstance(actual, numbers):
        if isinstance(expected, float) or isinstance(actual, float):
            return math.isclose(actual, expected, rel_tol=1e-9, abs_tol=1e-9)
        return actual == expected
    if isinstance(expected, (list, tuple)):
        return (
            type(actual) is type(expected)
            and len(actual) == len(expected)
            and all(_equal(a, b) for a, b in zip(actual, expected))
        )
    if isinstance(expected, dict):
        return (
            isinstance(actual, dict)
            and actual.keys() == expected.keys()
            and all(_equal(actual[k], expected[k]) for k in expected)
        )
    return type(actual) is type(expected) and actual == expected


def _short_repr(value):
    try:
        text = repr(value)
    except Exception:
        text = "<valor sem representação>"
    return text if len(text) <= 2000 else text[:2000] + "…"


def execute(code, inputs=None, files=None, seed=None, call=None,
             expected=None, expected_files=None, emit=None):
    """Runs `code` as a program and returns a plain dictionary (only strings,
    numbers, lists and dictionaries) with everything that happened."""
    code = str(code).replace("\r\n", "\n").replace("\r", "\n")
    queue = [str(e) for e in (inputs or [])]
    total_inputs = len(queue)
    collector = _Collector(emit)
    result = {
        "output": "",
        "events": collector.events,
        "error": None,
        "call": None,
        "files": {},
        "output_truncated": False,
        "inputs_used": 0,
        "inputs_total": total_inputs,
    }

    def student_input(prompt=""):
        collector.record("prompt", str(prompt))
        if not queue:
            raise EOFError("o programa pediu mais uma entrada com input(), "
                           "mas não há mais linhas em Entradas")
        value = queue.pop(0)
        result["inputs_used"] += 1
        collector.record("input", value + "\n")
        return value

    old_stdout, old_stderr, old_stdin = sys.stdout, sys.stderr, sys.stdin
    sys.stdout = _Stream(collector, "output")
    sys.stderr = _Stream(collector, "stderr")
    sys.stdin = io.StringIO("")
    builtins.input = student_input
    if seed is not None:
        random.seed(seed)
    else:
        random.seed()
    try:
        _prepare_dir(files)
        linecache.cache[PROGRAM_FILE] = (len(code), None, code.splitlines(True), PROGRAM_FILE)
        namespace = {"__name__": "__main__", "__builtins__": builtins}
        try:
            exec(compile(code, PROGRAM_FILE, "exec"), namespace)
        except SystemExit:
            pass
        except OutputLimit:
            result["output_truncated"] = True
        except BaseException as exc:  # noqa: BLE001 - we want to report any error
            result["error"] = _describe(exc, "program")

        if call is not None and result["error"] is None and not result["output_truncated"]:
            try:
                actual = eval(compile(str(call), PROGRAM_FILE, "eval"), namespace)
                target = eval(compile(str(expected), "<expected>", "eval"), {"__builtins__": builtins})
                result["call"] = {
                    "returned": _short_repr(actual),
                    "expected": _short_repr(target),
                    "equal": bool(_equal(actual, target)),
                }
            except SystemExit:
                result["call"] = {"returned": "", "expected": str(expected), "equal": False}
            except OutputLimit:
                result["output_truncated"] = True
            except BaseException as exc:  # noqa: BLE001
                result["error"] = _describe(exc, "call")

        for name in expected_files or []:
            name = os.path.basename(str(name))
            try:
                with open(os.path.join(PROGRAM_DIR, name), encoding="utf-8") as f:
                    result["files"][name] = f.read(FILE_LIMIT)
            except Exception:
                result["files"][name] = None
    finally:
        sys.stdout, sys.stderr, sys.stdin = old_stdout, old_stderr, old_stdin
        builtins.input = _original_input
    result["output"] = "".join(collector.output)
    return result


def execute_json(request, emit=None):
    """Same as `execute`, but receives and returns JSON text. It is the entry point
    used by JavaScript: this way no Python object crosses the boundary."""
    data = json.loads(request)
    result = execute(
        data.get("code", ""),
        inputs=data.get("inputs"),
        files=data.get("files"),
        seed=data.get("seed"),
        call=data.get("call"),
        expected=data.get("expected"),
        expected_files=data.get("expectedFiles"),
        emit=emit,
    )
    return json.dumps(result, ensure_ascii=False)
