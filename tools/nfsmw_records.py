#!/usr/bin/env python3
"""nfsmw-nx2: where one disc of Need for Speed: Most Wanted keeps its shader containers, for tools/make_release.py --records.

  python3 tools/nfsmw_records.py --port <port root> --game <game folder> --out <records.json> [--dump <folder>] [--alias]

NFSMW's version 0x0E containers sit uncompressed in its data files. Writes the records (file, offset, SHA-256 of each
container), the shaders the NRO carries itself (switch2/nfsmw_keep_shaders.txt) and, with --dump, the containers under
the names make_release.py wants. No game data in the records: positions and hashes only.

--alias: a container has two words the compiler never initialised, so the same shader has another hash on each disc. The
NRO (shader_library.cpp SpanishShaderKey) looks such a shader up by the key of nfsmw_motor/shader_aliases.inc when its table
has it: "alias" names each by that key, and the page's package holds it under it (lib/build.js).
"""
import argparse, hashlib, json, mmap, os, re, struct
import xxhash


def tables(port):
    text = open(os.path.join(port, 'app/src/nfsmw_motor/shader_aliases.inc'), encoding='utf-8').read()
    keys, aliases = text.split('kShaderAliases', 1)
    num = lambda s: [int(x, 16) for x in re.findall(r'0x([0-9A-Fa-f]{16})ull', s)]
    a = num(aliases)
    return set(num(keys)), dict(zip(a[::2], a[1::2]))


def runtime_key(c, own, keys, aliases):
    if own in keys:
        return own
    virt, _, defs, _, info = struct.unpack_from('>5I', c, 4)
    b = bytearray(c)
    for at in ((defs + 20) if defs else len(c), (info + 20) if info else len(c)):
        if at + 4 <= virt:
            b[at:at + 4] = bytes(4)
    h = 0xCBF29CE484222325
    for x in b:
        h = ((h ^ x) * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF
    return aliases.get(h, own)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', required=True)
    ap.add_argument('--game', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--dump')
    ap.add_argument('--alias', action='store_true')
    a = ap.parse_args()
    keys, aliases = tables(a.port)
    records, blobs = [], {}
    for d, _, names in sorted(os.walk(a.game)):
        for n in sorted(names):
            path = os.path.join(d, n)
            if n.lower() == 'default.xex' or n.lower().endswith('.wmv') or os.path.getsize(path) < 64:
                continue
            found = []
            with open(path, 'rb') as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as m:
                at = -1
                while (at := m.find(b'\x10\x2a\x0e', at + 1)) >= 0:
                    if at % 4 or at + 0x24 > len(m) or m[at + 3] > 1:
                        continue
                    virt, phys, defs, consts, info = struct.unpack_from('>5I', m, at + 4)
                    if not (0x18 <= virt < 0x10000 and 0 < phys < 0x100000 and at + virt + phys <= len(m)
                            and defs < virt and consts < virt and 0x18 <= info < virt):
                        continue
                    c = m[at:at + virt + phys]
                    name = f"{'vs' if c[3] & 1 else 'ps'}_{xxhash.xxh3_64_hexdigest(c)}"
                    if name in blobs:
                        continue
                    blobs[name] = c
                    found.append({'at': at, 'length': len(c), 'sha256': hashlib.sha256(c).hexdigest()})
                if found:
                    records.append({'file': os.path.relpath(path, a.game).replace(os.sep, '/'), 'offset': 0,
                                    'stored': len(m), 'size': len(m), 'codec': 'raw', 'containers': found})
    # each record only as long as its containers need: the page reads the stretch, not a 375 MB file
    for r in records:
        lo = min(c['at'] for c in r['containers'])
        hi = max(c['at'] + c['length'] for c in r['containers'])
        r['offset'], r['stored'], r['size'] = lo, hi - lo, hi - lo
        for c in r['containers']:
            c['at'] -= lo
    keep = [l.split('#')[0].strip().lower().removesuffix('.bin') for l in open(os.path.join(a.port, 'switch2/nfsmw_keep_shaders.txt'))]
    out = {'records': records, 'nro_shaders': {'made at run time': [k for k in keep if k]}}
    if a.alias:
        named = {n: runtime_key(c, int(n[3:], 16), keys, aliases) for n, c in blobs.items()}
        out['alias'] = {n[:3] + n[3:].upper(): f'{n[:3]}{k:016X}' for n, k in sorted(named.items()) if k != int(n[3:], 16)}
    json.dump(out, open(a.out, 'w'), indent=1)
    if a.dump:
        os.makedirs(a.dump, exist_ok=True)
        for n, c in blobs.items():
            open(os.path.join(a.dump, n + '.bin'), 'wb').write(c)
    print(f"{len(blobs)} shaders in {[(r['file'], len(r['containers']), r['stored']) for r in records]}, "
          f"{len(out.get('alias', {}))} under another disc's key")


if __name__ == '__main__':
    main()
