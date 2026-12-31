// Jede Musterlösung muss alle Tests bestehen, kein Startcode darf es. Läuft mit dem Python des Systems (python3).
import { spawnSync } from 'node:child_process';
import { laden } from './lib/bauen.mjs';
const { UEBUNGEN } = await laden('src/data/uebungen.ts');
const py = `
import sys, json, io, contextlib
def offen(code, tests):
    ns = {"__name__": "__main__"}; schlecht = []
    with contextlib.redirect_stdout(io.StringIO()):
        try: exec(code, ns)
        except Exception as e: return [f"Code bricht ab: {e!r}"]
        for name, t in tests:
            try: exec(t, dict(ns))
            except Exception as e: schlecht.append(f"{name}: {e!r}")
    return schlecht
fehler = 0
for u in json.load(sys.stdin):
    o = offen(u["loesung"], u["tests"])
    if o: fehler += 1; print("LÖSUNG", u["id"], o)
    if not offen(u["start"], u["tests"]): fehler += 1; print("STARTCODE besteht schon:", u["id"])
print("Übungen in Ordnung." if not fehler else f"{fehler} Fehler")
sys.exit(bool(fehler))
`;
const r = spawnSync('python3', ['-c', py], { input: JSON.stringify(UEBUNGEN), encoding: 'utf8', timeout: 60000 });
process.stdout.write(r.stdout ?? ''); process.stderr.write(r.stderr ?? '');
process.exit(r.status ?? 1);
