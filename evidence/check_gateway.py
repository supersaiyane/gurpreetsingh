"""Reproduce the isolated routing test. Usage: python3 -I evidence/check_gateway.py /path/to/smart_llm_gateway"""
import hashlib
import json
from pathlib import Path
import random
import sys
import types
from unittest.mock import patch

REVISION = '32b93180b825df4e7938ecb068eab81858df67ee'
BLOBS = {'router.py': '81775a2a19a7a548568f39624ab69768b600b3f4',
         'circuit.py': '1a616859b712f56ef9cb4f58cbe314d409d5a15b'}


def load_source(root, name):
    path = root / 'gateway' / name
    source = path.read_bytes()
    header = ('blob %d\0' % len(source)).encode()
    if hashlib.sha1(header + source).hexdigest() != BLOBS[name]:
        raise SystemExit(f'Expected {name} from {REVISION}. Check the source revision.')
    namespace = {'__name__': name[:-3]}
    with patch.dict(sys.modules, redis=types.SimpleNamespace(Redis=object)):
        exec(compile(source, str(path), 'exec'), namespace)
    return namespace


class MemoryState:
    """Only the single-client Redis calls needed here. No concurrency or transport."""
    def __init__(self):
        self.data = {'server:A': {'latency': 0.10}, 'server:B': {'latency': 0.25}}

    def hget(self, key, field):
        return self.data[key].get(field)

    def hgetall(self, key):
        return self.data[key].copy()

    def hset(self, key, field, value):
        self.data[key][field] = value

    def hincrby(self, key, field, amount):
        self.hset(key, field, (self.hget(key, field) or 0) + amount)

    def pipeline(self):
        return self

    def execute(self):
        pass


def run(root):
    rank = load_source(root, 'router.py')['rank_servers']
    breaker_type = load_source(root, 'circuit.py')['CircuitBreaker']
    random.seed(17)
    state = MemoryState()
    breaker = breaker_type(state, 'A', 3, 30)
    stages = []

    def sample(stage):
        first = [rank(state, ['A', 'B'])[0] for _ in range(100)]
        stages.append(dict(stage=stage, A=first.count('A'), B=first.count('B'),
                           circuit=breaker.state()))

    with patch('time.time', return_value=1000) as clock:
        sample('Healthy')
        for _ in range(3):
            breaker.record_failure()
        sample('After three failures')
        clock.return_value = 1031
        checks = [breaker.is_available(), breaker.is_available()]
        breaker.record_success()
        sample('After recovery')
    return dict(revision=REVISION, stages=stages, availability_before_probe_result=checks)


if __name__ == '__main__':
    print(json.dumps(run(Path(sys.argv[1])), indent=2))
