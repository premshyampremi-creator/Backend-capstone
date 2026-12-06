#!/usr/bin/env python3
"""Two-pass Hack assembler with duplicate-label warnings (K=89)."""
import argparse
import re
import sys
from pathlib import Path

PREDEFINED = {
    "SP": 0, "LCL": 1, "ARG": 2, "THIS": 3, "THAT": 4,
    **{f"R{i}": i for i in range(16)},
    "SCREEN": 16384, "KBD": 24576,
}
DEST = {"": "000", "M": "001", "D": "010", "MD": "011",
        "A": "100", "AM": "101", "AD": "110", "AMD": "111"}
JUMP = {"": "000", "JGT": "001", "JEQ": "010", "JGE": "011",
        "JLT": "100", "JNE": "101", "JLE": "110", "JMP": "111"}
COMP = {
    "0":"0101010", "1":"0111111", "-1":"0111010",
    "D":"0001100", "A":"0110000", "M":"1110000",
    "!D":"0001101", "!A":"0110001", "!M":"1110001",
    "-D":"0001111", "-A":"0110011", "-M":"1110011",
    "D+1":"0011111", "A+1":"0110111", "M+1":"1110111",
    "D-1":"0001110", "A-1":"0110010", "M-1":"1110010",
    "D+A":"0000010", "D+M":"1000010",
    "D-A":"0010011", "D-M":"1010011",
    "A-D":"0000111", "M-D":"1000111",
    "D&A":"0000000", "D&M":"1000000",
    "D|A":"0010101", "D|M":"1010101",
}
SYMBOL = re.compile(r"^[A-Za-z_.$:][A-Za-z0-9_.$:]*$")

def parse_lines(source):
    result = []
    for line_no, raw in enumerate(source.splitlines(), 1):
        command = raw.split("//", 1)[0].strip()
        if command:
            result.append((line_no, re.sub(r"\s+", "", command)))
    return result

def assemble(source):
    parsed = parse_lines(source)
    symbols = PREDEFINED.copy()
    instructions = []
    rom = 0

    # First pass: labels and ROM addresses.
    for line_no, command in parsed:
        if command.startswith("(") or command.endswith(")"):
            if not (command.startswith("(") and command.endswith(")")):
                raise ValueError(f"Line {line_no}: malformed label")
            label = command[1:-1]
            if not SYMBOL.fullmatch(label):
                raise ValueError(f"Line {line_no}: invalid label '{label}'")
            if label in symbols:
                print(f"Warning: Line {line_no}: duplicate label '{label}'; "
                      f"first address {symbols[label]} retained.", file=sys.stderr)
            else:
                symbols[label] = rom
        else:
            instructions.append((line_no, command))
            rom += 1

    # Second pass: translate A- and C-instructions.
    machine = []
    next_variable = 16
    for line_no, command in instructions:
        if command.startswith("@"):
            value = command[1:]
            if not value:
                raise ValueError(f"Line {line_no}: missing A-instruction value")
            if value.isdecimal():
                address = int(value)
            else:
                if not SYMBOL.fullmatch(value):
                    raise ValueError(f"Line {line_no}: invalid symbol '{value}'")
                if value not in symbols:
                    symbols[value] = next_variable
                    next_variable += 1
                address = symbols[value]
            if not 0 <= address <= 32767:
                raise ValueError(f"Line {line_no}: address outside 0..32767")
            machine.append(f"{address:016b}")
            continue

        if command.count("=") > 1 or command.count(";") > 1:
            raise ValueError(f"Line {line_no}: malformed C-instruction '{command}'")
        if "=" in command:
            dest, rest = command.split("=", 1)
        else:
            dest, rest = "", command
        if ";" in rest:
            comp, jump = rest.split(";", 1)
        else:
            comp, jump = rest, ""
        if dest not in DEST:
            raise ValueError(f"Line {line_no}: invalid dest '{dest}'")
        if comp not in COMP:
            raise ValueError(f"Line {line_no}: invalid comp '{comp}'")
        if jump not in JUMP:
            raise ValueError(f"Line {line_no}: invalid jump '{jump}'")
        machine.append("111" + COMP[comp] + DEST[dest] + JUMP[jump])
    return machine

def main():
    parser = argparse.ArgumentParser(description="Hack .asm to .hack assembler")
    parser.add_argument("input_file")
    parser.add_argument("-o", "--output")
    args = parser.parse_args()
    src = Path(args.input_file)
    dst = Path(args.output) if args.output else src.with_suffix(".hack")
    try:
        code = assemble(src.read_text(encoding="utf-8"))
        dst.write_text("\n".join(code) + "\n", encoding="utf-8")
        print(f"Success: {len(code)} instructions written to {dst}")
    except (OSError, ValueError) as exc:
        print(exc, file=sys.stderr)
        raise SystemExit(1)

if __name__ == "__main__":
    main()
