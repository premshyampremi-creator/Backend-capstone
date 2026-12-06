# Corrected Capstone — Make the Computer Draw a Box

**Student:** Rohit Kaushish  
**Roll No.:** 2501010289  
**K:** 89

## Required dimensions
- Start row: 89
- Height: 20 rows
- Width: 16 × ((89 mod 4) + 1) = 32 pixels
- First screen word address: SCREEN + 32 × 89 = 19232
- K mod 3 = 2: duplicate-label warning in assembler

## Run
In this folder, execute:
```bash
python assembler.py Box.asm
```
It creates `Box.hack`. Load that file into the Nand2Tetris CPU Emulator and run it. Hold a key to draw the rectangle; release the key to clear it.

## Important
The standard HDL implementations are in `hdl/`. Run the assignment's official
CPU.tst, Memory.tst, ComputerAdd.tst, ComputerMax.tst and ComputerRect.tst
files with these chips and save the emulator screenshots for the report.
