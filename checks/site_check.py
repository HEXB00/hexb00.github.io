"""Verify the single-page portal and all shipped checksum manifests (read only)."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import hashlib, sys
ROOT=Path(__file__).resolve().parents[1]
errors=[]
class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for name,value in attrs:
            if name not in ("href","src") or not value: continue
            url=urlsplit(value)
            if url.scheme or url.netloc or not url.path: continue
            p=(ROOT/unquote(url.path).lstrip("/")).resolve()
            if not p.is_relative_to(ROOT) or not p.is_file(): errors.append("Missing local link: "+value)
Links().feed((ROOT/"index.html").read_text(encoding="utf-8"))
for manifest,folder in [(ROOT/"SHA256SUMS.txt",ROOT),(ROOT/"02-LINUX/SHA256SUMS.txt",ROOT/"02-LINUX"),(ROOT/"03-ANDROID-TV/SHA256SUMS.txt",ROOT/"03-ANDROID-TV")]:
    if not manifest.is_file():
        errors.append("Missing checksum manifest: "+str(manifest));continue
    for line in manifest.read_text(encoding="utf-8-sig").splitlines():
        if not line.strip():continue
        digest,name=line.split(maxsplit=1)
        p=(folder/name.lstrip("*")).resolve()
        if not p.is_relative_to(folder) or not p.is_file():errors.append("Missing checksum target: "+name)
        elif hashlib.sha256(p.read_bytes()).hexdigest().lower()!=digest.lower():errors.append("Checksum mismatch: "+name)
if errors:
    print("\n".join(errors),file=sys.stderr);sys.exit(1)
print("Local HTML references and complete/Linux/APK SHA-256 checks passed.")
