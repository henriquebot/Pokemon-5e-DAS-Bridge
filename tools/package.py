"""Build the Foundry release from an explicit list of runtime files."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
out = root / "dist"
out.mkdir(exist_ok=True)
raw = (root / "module.json").read_bytes()
m = json.loads(raw)
base = "https://github.com/henriquebot/Pokemon-5e-DAS-Bridge"
tag = "v" + m["version"]
assert m["id"] == "pokemon-das-bridge"
assert m["manifest"] == f"{base}/releases/latest/download/module.json"
assert m["download"] == f"{base}/releases/download/{tag}/pokemon-das-bridge.zip"
assert m["changelog"] == f"{base}/releases/tag/{tag}"
files = ["module.json", *sorted(p.relative_to(root).as_posix()
                                for p in (root / "scripts").glob("*.mjs"))]
files.extend(m["styles"])
assert m["esmodules"] and set(m["esmodules"]) <= set(files)
(out / "module.json").write_bytes(raw)
archive = out / "pokemon-das-bridge.zip"
with ZipFile(archive, "w", compression=ZIP_DEFLATED) as package:
    for name in files:
        package.write(root / name, name)
with ZipFile(archive) as package:
    assert package.testzip() is None and package.read("module.json") == raw
print(tag, archive.name, len(files), "files")
