// Rohit Kaushish | Roll No. 2501010289
// K=89; start row=89; height=20; width=32 pixels.
// Hold any key: black rectangle. Release all keys: clear rectangle.

(LOOP)
    @KBD
    D=M
    @BLACK
    D;JNE

    // No key: fill value = white.
    @R12
    M=0
    @DRAW
    0;JMP

(BLACK)
    // Key pressed: fill value = black.
    @R12
    M=-1

(DRAW)
    // SCREEN + 32*K = 16384 + 2848 = 19232.
    @19232
    D=A
    @R13
    M=D

    // 20 screen rows.
    @20
    D=A
    @R14
    M=D

(ROW)
    // First 16 pixels in this row.
    @R12
    D=M
    @R13
    A=M
    M=D

    // Second 16 pixels: write to current row address + 1.
    @R13
    D=M
    @1
    D=D+A
    @R15
    M=D
    @R12
    D=M
    @R15
    A=M
    M=D

    // Next screen row begins 32 words after this row.
    @R13
    D=M
    @32
    D=D+A
    @R13
    M=D

    @R14
    M=M-1
    D=M
    @ROW
    D;JGT

    @LOOP
    0;JMP
