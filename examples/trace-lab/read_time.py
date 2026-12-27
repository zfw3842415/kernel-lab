"""Measure three user-space read intervals. No existing files are accessed."""
from json import dumps
from os import read
from tempfile import TemporaryFile
from time import perf_counter_ns

spans = []
with TemporaryFile(mode="w+b", buffering=0) as stream:
    if stream.write(bytes(3 * 4096)) != 3 * 4096:
        raise OSError("short write")
    stream.seek(0)
    fd = stream.fileno()
    for index in range(3):
        t0 = perf_counter_ns()
        data = read(fd, 4096)
        t1 = perf_counter_ns()
        if len(data) != 4096 or t1 <= t0:
            raise RuntimeError("short read or insufficient clock resolution")
        if not index:
            origin = t0
        spans.append(dict(
            lane="sys", start=(t0-origin)/1000, end=(t1-origin)/1000,
            kind="call", name=f"os.read #{index+1}",
            info="User-space duration in microseconds, including Python overhead.",
        ))
print(dumps(dict(spans=spans), indent=2))
