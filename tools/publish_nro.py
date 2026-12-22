"""nfsmw-nx2: a new NRO (and nfsmw.toml) into release/ and release/manifest.json, for every edition: the game's files
and shaders stay as tools/make_release.py recorded them.

  python tools/publish_nro.py --nro <renut.nro> --toml <nfsmw.toml> --version 2.0.2

The build folder's /home/<name>/ (assertion texts) is overwritten in the published NRO and in wasm/renut_hlsl.wasm by as
many other letters, so nothing moves."""
import argparse
import hashlib
import json
import os
import re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def scrub(data):
    return re.sub(rb'/home/([A-Za-z0-9_.-]+)/', lambda m: b'/home/' + b'x' * len(m[1]) + b'/', data)


ap = argparse.ArgumentParser()
ap.add_argument('--nro', required=True)
ap.add_argument('--toml', required=True)
ap.add_argument('--version', required=True)
a = ap.parse_args()
path = os.path.join(ROOT, 'release', 'manifest.json')
manifest = json.load(open(path, encoding='utf-8'))
raw = open(a.nro, 'rb').read()
assert raw[16:20] == b'NRO0', 'not an NRO'
nro = scrub(raw)
assert len(nro) == len(raw)
toml = open(a.toml, 'rb').read().replace(b'\r\n', b'\n')
manifest['version'] = a.version
for b in manifest['builds']:
    open(os.path.join(ROOT, 'release', b['nro']), 'wb').write(nro)
    b['nro_sha256'] = hashlib.sha256(nro).hexdigest()
    b['files'] = [f for f in b.get('files', []) if f['source'] != 'nfsmw.toml'] + [
        {'path': 'nfsmw.toml', 'source': 'nfsmw.toml', 'size': len(toml), 'sha256': hashlib.sha256(toml).hexdigest()}]
open(os.path.join(ROOT, 'release', 'nfsmw.toml'), 'wb').write(toml)
json.dump(manifest, open(path, 'w', encoding='utf-8', newline='\n'), indent=2)
wasm = os.path.join(ROOT, 'wasm', 'renut_hlsl.wasm')
old = open(wasm, 'rb').read()
open(wasm, 'wb').write(scrub(old))
print(f'{len(manifest["builds"])} builds, NRO {len(nro):,} bytes, sha256 {hashlib.sha256(nro).hexdigest()}')
