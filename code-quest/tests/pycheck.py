"""Helper for tests/python.js: runs jobs through python/kidpy.py with real Python (CPython), the same code the page runs in
Pyodide. Reads a JSON list of jobs on stdin, prints a JSON list of results. Not meant to be run on its own.
Jobs: {op:'run', src, pz}  {op:'hint', src, budget}  {op:'check', src}"""
import sys, os, json
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'python'))
import kidpy

out = []
for job in json.load(sys.stdin):
    op = job['op']
    if op == 'run':
        out.append(json.loads(kidpy.kid_run(job['src'], json.dumps(job['pz']))))
    elif op == 'hint':
        out.append(kidpy.kid_hint(job['src'], job['budget']))
    elif op == 'check':
        out.append(json.loads(kidpy.kid_check(job['src'])))
    else:
        out.append(None)
sys.stdout.write(json.dumps(out))
