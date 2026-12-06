#!/usr/bin/env python3
"""Genera ensamblador y metadatos; nunca ejecuta los programas generados."""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cc", default="gcc", help="Ejecutable de GCC para x86-64")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    target = subprocess.check_output([args.cc, "-dumpmachine"], text=True).strip()
    if not target.startswith("x86_64"):
        raise SystemExit("Este ejemplo requiere un GCC cuyo target sea x86_64")
    common = ["-std=gnu11", "-O2", "-Wall", "-Wextra", "-Werror", "-S",
              "-masm=intel", "-fno-ident", "-fno-asynchronous-unwind-tables",
              "-march=x86-64", "-mtune=generic"]
    profiles = {
        "x86-64-sse2": ["-mno-avx"],
        "x86-64-sse41": ["-msse4.1", "-mno-avx"],
        "x86-64-avx": ["-mavx", "-mno-avx2"],
    }
    source = root / "casos.c"
    metadata = {
        "status": "assembly_generated_not_benchmarked",
        "compiler": subprocess.check_output([args.cc, "--version"], text=True).splitlines()[0],
        "target": target,
        "source": source.name,
        "source_sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
        "abi": "GCC target ABI; not SABI64",
        "execution": "No generated machine code was executed",
        "profiles": [],
    }
    for profile, flags in profiles.items():
        output = f"{profile}.s"
        command = [args.cc, *common, *flags, source.name, "-o", output]
        subprocess.run(command, cwd=root, check=True)
        metadata["profiles"].append({
            "profile": profile,
            "command": command,
            "assembly": output,
            "sha256": hashlib.sha256((root / output).read_bytes()).hexdigest(),
        })
    (root / "metadatos.json").write_text(
        json.dumps(metadata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"Generados {len(profiles)} perfiles de ensamblador y metadatos; sin benchmarks.")


if __name__ == "__main__":
    main()
