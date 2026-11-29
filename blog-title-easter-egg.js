(() => {
    const link = document.querySelector(":is(nav, .site-header) .blog-title");
    if (!link) return;

    const label = link.textContent.trim();
    const glyphs = Array.from(label);
    const length = glyphs.length;
    const home = new URL(link.href);
    const directory = new URL("./", home);
    const hostname = label.slice(1, -1);
    const hexBytes = glyphs.map((glyph) => glyph.codePointAt(0).toString(16).padStart(2, "0").toUpperCase());

    function sequence(id, ...steps) {
        return {
            id,
            duration: steps.reduce((total, [milliseconds]) => total + milliseconds, 0),
            render(elapsed) {
                for (const [milliseconds, content] of steps) {
                    if (elapsed < milliseconds) {
                        return typeof content === "string" ? content : content(elapsed / milliseconds);
                    }
                    elapsed -= milliseconds;
                }
                return label;
            }
        };
    }

    function slowSequence(id, ...steps) {
        return sequence(id, ...steps.map(([milliseconds, content]) => [milliseconds * 2, content]));
    }

    function type(text, progress) {
        const characters = Array.from(text);
        const count = Math.floor(progress * (characters.length + 1));
        return characters.slice(0, count).join("") + (count < characters.length ? "_" : "");
    }

    function scrollLine(text, millisecondsPerCell = 150) {
        const padding = " ".repeat(length);
        const strip = padding + text + padding;
        const frames = strip.length - length + 1;
        return [frames * millisecondsPerCell, (progress) => {
            const start = Math.floor(progress * frames);
            return strip.slice(start, start + length);
        }];
    }

    function stackLine(level, value) {
        const prefix = level + ":";
        return prefix + String(value).padStart(length - prefix.length, " ");
    }

    function ticTacToeFrames(moves, millisecondsPerMove) {
        const board = Array(9).fill(".");
        const turns = moves.map((square, turn) => {
            board[square] = turn % 2 === 0 ? "X" : "O";
            const cells = board.join("");
            return [millisecondsPerMove, cells.slice(0, 3) + "/" + cells.slice(3, 6) + "/" + cells.slice(6)];
        });
        return [[millisecondsPerMove, ".../.../..."], ...turns];
    }

    function progressBar(progress) {
        const slots = Math.max(0, length - 6);
        const filled = Math.floor(progress * slots);
        const percent = String(Math.floor(progress * 100)).padStart(3, " ");
        return "[" + "#".repeat(filled) + ".".repeat(slots - filled) + "]" + percent + "%";
    }

    function assemble(parity, progress) {
        const received = Math.floor(progress * Math.ceil(length / 2));
        return glyphs.map((glyph, index) => {
            const part = index % 2;
            return part < parity || (part === parity && Math.floor(index / 2) < received) ? glyph : ".";
        }).join("");
    }

    const morse = { s: "...", t: "-", e: ".", p: ".--.", h: "....", c: "-.-.", ".": ".-.-.-", n: "-." };
    const signal = Array.from(hostname, (glyph) => morse[glyph.toLowerCase()] ?? "?").join(" ");
    const tape = hexBytes.map((byte) => Number.parseInt(byte, 16).toString(2).padStart(8, "0")).join("");

    // Rule 30 evolves one row of cells at a time from a single filled cell.
    let row = glyphs.map((_, index) => Number(index === Math.floor(length / 2)));
    const generations = Array.from({ length: 42 }, () => {
        const pattern = row.map((cell) => cell ? "#" : ".").join("");
        row = row.map((cell, index) => (row[index - 1] ?? 0) ^ (cell | (row[index + 1] ?? 0)));
        return pattern;
    });

    function telemetry(altitude, speed) {
        const altitudeText = String(Math.ceil(altitude)).padStart(3, "0");
        const speedText = String(Math.round(speed)).padStart(2, "0");
        return altitudeText + "M -" + speedText + "M/S";
    }

    function formatLocalTime() {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, "0");
        const mm = String(now.getMinutes()).padStart(2, "0");
        const ss = String(now.getSeconds()).padStart(2, "0");
        return "  " + hh + ":" + mm + ":" + ss + "  ";
    }

    function bracketPhase(depth) {
        const inner = Array.from(hostname);
        const clamped = Math.max(0, Math.min(depth, Math.floor(inner.length / 2) - 1));
        const left = inner.slice(0, clamped).join("");
        const middle = inner.slice(clamped, inner.length - clamped).join("");
        const right = inner.slice(inner.length - clamped).join("");
        return left + "[" + middle + "]" + right;
    }

    const grainGlyphs = ".:;*#";
    const cartoonSignOff = "   FOLKS!   ";
    const billboard = "ENJOY TODAY!";
    const hiddenBillboard = "DO NOT THINK";
    const broadcast = "KAB / ON AIR";
    const chevrons = "/\\".repeat(Math.ceil(length / 2)).slice(0, length);
    const reversedTitle = [...glyphs].reverse().join("");
    const shadokDigits = ["GA", "BU", "ZO", "MEU"];
    const silencioPlayback = [
        [280, ">..:||:....."],
        [320, ">.:|!!|:...."],
        [340, ">..:||||:..."],
        [280, ">...:||:...."],
        [300, ">.....:|:..."]
    ];

    const titleEffects = [
        sequence("title-typewriter",
            [1250, (p) => type(label, p)],
            [450, label]
        ),
        sequence("title-sweep",
            [1300, (p) => {
                const head = Math.floor(p * length);
                return glyphs.map((glyph, index) => index < head ? glyph : index === head ? "|" : ".").join("");
            }],
            [450, label]
        ),
        sequence("title-mirror",
            [500, reversedTitle],
            [1000, (p) => {
                const restored = Math.floor(p * length);
                return glyphs.map((glyph, index) => index < restored ? glyph : glyphs[length - index - 1]).join("");
            }],
            [450, label]
        ),
        sequence("title-alternating",
            [700, (p) => assemble(0, p)],
            [750, (p) => assemble(1, p)],
            [450, label]
        ),
        sequence("title-flicker",
            [1250, (p) => {
                const step = Math.floor(p * 14);
                const targets = [2, 5, 9];
                return glyphs.map((glyph, index) => {
                    const slot = targets.indexOf(index);
                    if (slot === -1) return glyph;
                    return (step + slot * 3) % 5 === 0 ? " " : (step + slot) % 7 === 0 ? ":" : glyph;
                }).join("");
            }],
            [450, label]
        ),
        sequence("title-bracket-blink",
            [300, "<" + hostname + ">"],
            [300, "{" + hostname + "}"],
            [300, "(" + hostname + ")"],
            [300, "{" + hostname + "}"],
            [450, label]
        )
    ];

    const referenceEffects = [
        // The modem retries a failed call, then decodes the incoming bit stream.
        sequence("dial-up",
            [600, "ATZ"],
            [530, "OK"],
            [1500, (p) => type("ATDT 5550100", p)],
            [740, "DIALING..."],
            [920, "NO CARRIER"],
            [820, "REDIAL..."],
            [820, "CONNECT 56K"],
            [2130, (p) => {
                const step = Math.floor(p * 18);
                const decoded = Math.floor(p * (length + 1));
                return glyphs.map((glyph, i) => i >= length - decoded ? glyph : tape[(step + i) % tape.length]).join("");
            }],
            [650, label]
        ),
        // A byte dump walks through the actual characters of the title.
        sequence("hex-dump",
            [720, "DUMP HOST"],
            [3120, (p) => {
                const offset = 2 * Math.floor(p * Math.ceil(length / 2));
                return offset.toString(16).toUpperCase().padStart(4, "0") + ": " + hexBytes.slice(offset, offset + 2).join(" ");
            }],
            [830, length + " BYTES"],
            [940, "END BYTE: " + hexBytes[hexBytes.length - 1]],
            [810, "ASCII OUT"],
            [1340, (p) => type(label, p)],
            [640, label]
        ),
        // Morse symbols fill successive rows, then the receiver prints the result.
        sequence("morse-code",
            [690, "MORSE TX"],
            [790, "CALLING..."],
            [2760, (p) => {
                const sent = Math.floor(p * (signal.length + 1));
                const row = Math.floor(Math.max(0, sent - 1) / length) * length;
                const symbols = signal.slice(row, sent);
                return symbols.length === length ? symbols : symbols + "_";
            }],
            [750, "RX COMPLETE"],
            [810, "DECODE CW"],
            [1350, (p) => type(hostname, p)],
            [730, hostname],
            [650, label]
        ),
        // A miniature text adventure ends at a sign bearing the title.
        slowSequence("text-adventure",
            [540, "DARK ROOM"],
            [760, (p) => type("> LOOK", p)],
            [750, "A KEY / DOOR"],
            [760, (p) => type("> TAKE KEY", p)],
            [430, "KEY TAKEN"],
            [850, (p) => type("> UNLOCK", p)],
            [590, "* CLICK *"],
            [770, (p) => type("> GO NORTH", p)],
            [480, "A COLD HALL"],
            [660, "A SIGN READS"],
            [1240, (p) => type(label, p)],
            [680, label]
        ),
        // A cellular automaton runs at two speeds before its final row is printed over.
        slowSequence("rule-30",
            [590, "RULE 30"],
            [560, "SEED 0001"],
            [1820, (p) => generations[Math.floor(p * 9)]],
            [480, "CLOCK x3"],
            [2260, (p) => generations[9 + Math.floor(p * (generations.length - 9))]],
            [460, generations.length + " ROWS"],
            [450, "HALT"],
            [1350, (p) => {
                const written = Math.floor(p * (length + 1));
                return label.slice(0, written) + generations[generations.length - 1].slice(written);
            }],
            [620, label]
        ),
        // Altitude and descent rate update as a lander fires its engines.
        slowSequence("lunar-lander",
            [650, "LANDER RX"],
            [560, "DESCENT AUTO"],
            [1950, (p) => telemetry(120 - 62 * p, 28 + 6 * p)],
            [650, "RETROBURN"],
            [2250, (p) => telemetry(58 * (1 - p) ** 2, 34 * (1 - p))],
            [510, "TOUCHDOWN"],
            [570, "DUST SETTLES"],
            [610, "BASE BEACON"],
            [1110, (p) => type(label, p)],
            [650, label]
        ),
        // An action hero runs out of gum before running out of doors to kick.
        slowSequence("duke-nukem-door",
            [700, "GUM: ZERO"],
            [700, "BOOTS: TWO"],
            [800, "DOOR LOCKED"],
            [1050, (p) => type("> TRY KNOB", p)],
            [680, "NOPE."],
            [470, "PLAN B"],
            [1050, (p) => type("> APPLY BOOT", p)],
            [420, "[====||====]"],
            [300, "[===/  \\===]"],
            [800, "[__/    \\__]"],
            [1220, "I KNOCKED."],
            [620, label]
        ),
        // A cartoon sign-off with a one-row ASCII iris close.
        slowSequence("looney-tunes",
            [640, "----(3)-----"],
            [640, "----(2)-----"],
            [640, "----(1)-----"],
            [450, "((        ))"],
            [1050, " THAT'S ALL "],
            [1050, cartoonSignOff],
            [1950, (p) => {
                const closed = Math.floor(p * (Math.ceil(length / 2) + 1));
                return glyphs.map((_, index) => Math.min(index, length - 1 - index) < closed
                    ? "#"
                    : cartoonSignOff[index] ?? " ").join("");
            }],
            [490, "END OF REEL"],
            [420, ""],
            [650, label]
        ),
        // The CPC boots into Locomotive BASIC and runs a program from Drive A:.
        slowSequence("amstrad-cpc-6128",
            [700, "CPC 6128"],
            [680, "Amstrad 128K"],
            [760, "BASIC 1.1"],
            [680, "Ready"],
            [790, (p) => type("mode 2", p)],
            [680, (p) => type("cat", p)],
            [470, "Drive A:"],
            [520, "DISC READY"],
            [820, "HOST.BAS  1K"],
            [1230, (p) => type('run "host"', p)],
            [420, ""],
            [1000, (p) => type(label, p)],
            [700, label]
        ),
        // An original one-row warehouse puzzle. @ pushes $ onto the marked goal.
        slowSequence("sokoban",
            [680, "PUSH / 01"],
            [460, "GOAL: ."],
            [850, "#@ $     . #"],
            [500, "# @$     . #"],
            [520, "#  @$    . #"],
            [570, "#   @$   . #"],
            [620, "#    @$  . #"],
            [670, "#     @$ . #"],
            [720, "#      @$. #"],
            [1030, "#       @* #"],
            [1010, "LEVEL CLEAR"],
            [980, (p) => type(label, p)],
            [580, label]
        ),
        // Seymour Cray's 1976 vector supercomputer pipelines a vector add.
        sequence("cray-1",
            [950, "CRAY-1 / 76"],
            [850, "80 MHz"],
            [950, "V0 = V1 + V2"],
            [1900, (p) => {
                const pos = Math.floor(p * 7);
                return "[" + ".".repeat(pos) + "===>" + ".".repeat(6 - pos) + "]";
            }],
            [1000, "160 MFLOPS"],
            [950, "FREON: OK"],
            [650, label]
        ),
        // Quake III's infamous bit-level fast inverse square root.
        sequence("fast-inv-sqrt",
            [1150, (p) => type("float y = x;", p)],
            [1350, (p) => type("i=0x5f3759df", p)],
            [1250, (p) => type("i=i-(i>>1);", p)],
            [1150, "// ...what?"],
            [1100, "1/sqrt(x) OK"],
            [650, label]
        ),
        // Two cores thrash a 64-byte cache line until alignas(64) separates them.
        sequence("cache-line",
            [900, "64B LINE"],
            [550, "[C0>....<C1]"],
            [450, "[C0..><..C1]"],
            [450, "[C0>....<C1]"],
            [450, "[C0..><..C1]"],
            [950, "MESI: INV!"],
            [950, "STALL 240 CY"],
            [1200, (p) => type("alignas(64)", p)],
            [950, "[C0..][..C1]"],
            [1000, "120 FPS OK"],
            [650, label]
        ),
        // DOOM's no-clip cheat lets the hostname drift straight through its own brackets.
        sequence("idclip",
            [950, (p) => type("IDCLIP", p)],
            [850, "NO CLIP: ON"],
            [320, bracketPhase(1)],
            [320, bracketPhase(2)],
            [520, bracketPhase(3)],
            [320, bracketPhase(2)],
            [320, bracketPhase(1)],
            [800, "NO CLIP: OFF"],
            [650, label]
        ),
        // Rangefinder focus, shutter flash, and pushed HP5 grain resolving into the title.
        sequence("leica-darkroom",
            [950, "ILFORD HP5"],
            [950, "f/2  1/125s"],
            [480, "[.|......|.]"],
            [420, "[..|....|..]"],
            [420, "[...|..|...]"],
            [620, "[....||....]"],
            [420, "* CLICK *"],
            [240, "[##########]"],
            [300, ""],
            [1000, "PUSH +1 STOP"],
            [1800, (p) => {
                const resolved = Math.floor(p * (length + 1));
                const step = Math.floor(p * 24);
                return glyphs.map((glyph, index) => (index * 5 + 3) % length < resolved
                    ? glyph
                    : grainGlyphs[(step + index * 7) % grainGlyphs.length]).join("");
            }],
            [650, label]
        ),
        // Reads the visitor's real local clock and delivers a dry verdict.
        sequence("local-clock",
            [900, "LOCAL TIME"],
            [3000, () => formatLocalTime()],
            [1350, () => {
                const hour = new Date().getHours();
                return hour >= 23 || hour < 5 ? "GO TO SLEEP." : "CARRY ON.";
            }],
            [650, label]
        ),
        // They Live. The sunglasses decode a billboard one cell at a time.
        slowSequence("they-live",
            [1050, billboard],
            [520, "[ AD BREAK ]"],
            [800, "  (o)--(o)  "],
            [700, "GLASSES ON"],
            [1640, (p) => {
                const exposed = Math.floor(p * (length + 1));
                return hiddenBillboard.slice(0, exposed) + billboard.slice(exposed);
            }],
            [1150, hiddenBillboard],
            [900, "    OBEY    "],
            [730, "GLASSES OFF"],
            [850, billboard],
            [580, label]
        ),
        // The Thing. Hold on the dish long enough for it to seem safe.
        slowSequence("the-thing",
            [850, "OUTPOST 31"],
            [750, "SAMPLE 01"],
            [1000, "[    .     ]"],
            [580, "NO REACTION"],
            [550, "ROOM QUIET"],
            [600, "SAMPLE 02"],
            [1650, "[    .     ]"],
            [350, "[    o     ]"],
            [200, "[   \\^/    ]"],
            [230, "[  /\\_/\\   ]"],
            [820, "[ /\\/|\\/\\  ]"],
            [1250, "WHO'S LEFT?"],
            [650, label]
        ),
        // Escape from New York. A wireframe glider approach and a very late extraction.
        slowSequence("escape-from-new-york",
            [920, "NYC / 1997"],
            [760, "GLIDER IN"],
            [480, "RADAR LOCK"],
            [470, "[....+.....]"],
            [420, "[..../\\....]"],
            [420, "[.../==\\...]"],
            [420, "[../=++=\\..]"],
            [420, "[./=++++=\\.]"],
            [480, "[==========]"],
            [650, "SNAKE / IN"],
            [1760, (p) => "T-00:00:0" + (9 - Math.floor(p * 9))],
            [970, "SNAKE / OUT"],
            [650, label]
        ),
        // Halloween. The shape in the doorway is still there when the light returns.
        slowSequence("halloween",
            [860, "HADDONFIELD"],
            [850, "OCT 31"],
            [730, "11:59 PM"],
            [550, "PORCH LIGHT"],
            [900, "[    ||    ]"],
            [780, "[    ..    ]"],
            [1120, "[    /o\\   ]"],
            [1050, ""],
            [1200, "[    /o\\   ]"],
            [850, "STILL THERE"],
            [680, label]
        ),
        // The Fog. A lighthouse broadcast disappears beneath a bank of tildes.
        slowSequence("the-fog",
            [790, "ANTONIO BAY"],
            [890, "LIGHTHOUSE"],
            [540, "BUOY LOST"],
            [860, broadcast],
            [1840, (p) => {
                const covered = Math.floor(p * (length + 1));
                return "~".repeat(covered) + broadcast.slice(covered);
            }],
            [760, "~~~~~~~~~~~~"],
            [640, "[   KNOCK  ]"],
            [420, "[          ]"],
            [590, "[   KNOCK  ]"],
            [420, "[          ]"],
            [800, "[   KNOCK  ]"],
            [900, "OFF AIR"],
            [630, label]
        ),
        // Twin Peaks. The Red Room writes the title backwards across its floor.
        slowSequence("twin-peaks",
            [960, "THE RED ROOM"],
            [560, "CURTAIN"],
            [1160, chevrons],
            [1460, (p) => String(Math.floor(p * 25)).padStart(2, "0") + " YEARS"],
            [920, "25 YEARS"],
            [780, chevrons],
            [1820, (p) => {
                const remaining = length - Math.floor(p * (length + 1));
                return chevrons.slice(0, remaining) + reversedTitle.slice(remaining);
            }],
            [1060, reversedTitle],
            [540, chevrons],
            [740, label]
        ),
        // Mulholland Drive. The exact same signal plays after the mic is cut.
        slowSequence("mulholland-drive",
            [740, "CLUB"],
            [960, "SILENCIO"],
            [1090, "NO HAY BANDA"],
            ...silencioPlayback,
            [740, "MIC OFF"],
            ...silencioPlayback,
            [500, "PLAYBACK"],
            [820, "BLUE BOX"],
            [480, "[==========]"],
            [630, "[==      ==]"],
            [460, ""],
            [610, label]
        ),
        // Eraserhead. Steam gives way to a spotlight inside the radiator.
        slowSequence("eraserhead",
            [1020, "THE RADIATOR"],
            [760, "[||||||||||]"],
            [480, "VALVE OPEN"],
            [1810, (p) => {
                const pressure = Math.floor(p * 9);
                const grille = glyphs.slice(2).map((_, index) => (index * 3 + pressure) % 7 < 2 ? ":" : "|");
                return "[" + grille.join("") + "]";
            }],
            [920, "HISSSSS..."],
            [560, ""],
            [1090, "[    *     ]"],
            [1120, "  THE LADY  "],
            [1190, (p) => type(label, p)],
            [650, label]
        ),
        // Blue Velvet. Look down through the neat grass of Lumberton.
        slowSequence("blue-velvet",
            [990, "LUMBERTON"],
            [850, "NICE LAWN."],
            [650, "||||||||||||"],
            [510, "LOOK CLOSER"],
            [1750, (p) => {
                const exposed = p * length / 2;
                return glyphs.map((_, index) => Math.abs(index - (length - 1) / 2) < exposed
                    ? "."
                    : "|").join("");
            }],
            [460, ".....::....."],
            [440, "..:..::..:.."],
            [730, "[    @     ]"],
            [1040, "FOUND: EAR"],
            [920, "LISTEN..."],
            [400, ""],
            [670, label]
        ),
        // Lost Highway. A tape shows a call from home and rewinds itself.
        slowSequence("lost-highway",
            [800, "UNMARKED VHS"],
            [600, "PLAY >"],
            [510, "TRACKING..."],
            [1440, (p) => "00:00:00:" + String(Math.floor(p * 24)).padStart(2, "0")],
            [640, "...:##%:...."],
            [960, "RING AT HOME"],
            [880, "NO CALLER ID"],
            [970, (p) => type("> CALL HOME", p)],
            [1030, "LINE IN USE"],
            [650, "REW <<"],
            [690, "00:00:00:00"],
            [530, "PLAY >"],
            [650, label]
        ),
        // DOS-era BIOS geometry. Zero ES:DI for old BIOSes before peeling the sector count out of CL.
        slowSequence("int-13h",
            [900, (p) => type("A:\\>CHS", p)],
            [620, "BITS 16"],
            [650, "xor dx,dx"],
            [650, "xor di,di"],
            [650, "mov es,di"],
            [760, "mov ax,0800h"],
            [500, "stc"],
            [900, "int 13h"],
            [660, "jc diskerr"],
            [450, "BIOS REPLY"],
            [1080, "CF=0 CX=4F12"],
            [620, "CL=ccssssss"],
            [910, "and cl,3Fh"],
            [880, "18 SECT/TRK"],
            [860, "80 CYL/2 HD"],
            [650, label]
        ),
        // HP 48 RPN. Multiply cylinders, heads, sectors per track, and bytes per sector.
        slowSequence("hp-48-rpn",
            [900, "HP 48 / RPN"],
            [470, "STACK CLEAR"],
            [850, "80 ENTER"],
            [660, stackLine(1, 80)],
            [750, "2 ENTER"],
            [660, stackLine(2, 80)],
            [660, stackLine(1, 2)],
            [480, "*"],
            [740, stackLine(1, 160)],
            [720, "18 *"],
            [740, stackLine(1, 2880)],
            [760, "512 *"],
            [1400, stackLine(1, 1474560)],
            [870, "RAW BYTES"],
            [650, label]
        ),
        // Saturn SASM. Increment the same two nibbles in hex and BCD modes.
        slowSequence("saturn-assembly",
            [920, "SATURN / ASM"],
            [460, "TWO NIBBLES"],
            [690, "P= 0"],
            [650, "SETHEX"],
            [770, "LCHEX 99"],
            [820, "C=C+1 B"],
            [1140, "C(B)=9A CY=0"],
            [760, "SETDEC"],
            [770, "LCHEX 99"],
            [820, "C=C+1 B"],
            [1270, "C(B)=00 CY=1"],
            [650, "SETHEX"],
            [590, "RTN"],
            [650, label]
        ),
        // 2001. Dave and HAL trade messages from the pod bay to the logic center.
        sequence("hal-9000",
            [850, "HAL 9000"],
            [820, "    (o)     "],
            [580, "DAVE >"],
            scrollLine("OPEN THE POD BAY DOORS, HAL.", 120),
            [580, "HAL  >"],
            scrollLine("I'M SORRY, DAVE. I'M AFRAID I CAN'T DO THAT.", 120),
            [760, "I READ"],
            [940, "YOUR LIPS."],
            [740, "[NO CARRIER]"],
            [850, "LOGIC CENTER"],
            [1030, "STOP, DAVE."],
            [2390, (p) => {
                const removed = Math.floor(p * 7);
                return "MEM [" + "#".repeat(6 - removed) + ".".repeat(removed) + "]";
            }],
            [940, "D A I S Y"],
            [680, "D A I"],
            [880, "D"],
            [450, ""],
            [640, label]
        ),
        // The Shining. The Overlook's door gives way to a warning in the mirror.
        slowSequence("the-shining",
            [900, "THE OVERLOOK"],
            [1040, "ROOM 237"],
            [550, "HALL EMPTY"],
            [680, "[   ||||   ]"],
            [720, "[    ||    ]"],
            [740, "[          ]"],
            [1510, (p) => "   " + type("REDRUM", p)],
            [920, "   REDRUM   "],
            [940, "|  REDRUM  |"],
            [1520, "|  MURDER  |"],
            [490, ""],
            [620, label]
        ),
        // Dr. Strangelove. The recall goes out and one receiver stays silent.
        slowSequence("dr-strangelove",
            [910, "CRM-114"],
            [830, "RECALL / TX"],
            [740, "PREFIX ???"],
            [1120, (p) => type("PREFIX OPE", p)],
            [920, "TX [O][P][E]"],
            [530, "WAIT FOR ACK"],
            [2110, (p) => "RX [" + ".".repeat(Math.floor(p * 8)).padEnd(7, " ") + "]"],
            [1060, "NO REPLY"],
            [970, "01 STILL OUT"],
            [650, label]
        ),
        // Barry Lyndon. Candle flames expose the title through the Planar lens.
        slowSequence("barry-lyndon",
            [920, "BARRY LYNDON"],
            [910, "ZEISS 50MM"],
            [1060, "PLANAR f/0.7"],
            [490, "LIGHT METER"],
            [740, "  |  |  |   "],
            [480, "  i  |  |   "],
            [510, "  i  i  |   "],
            [910, "  i  i  i   "],
            [850, "ROLL CAMERA"],
            [1970, (p) => {
                const exposed = Math.floor(p * (length + 1));
                return glyphs.map((glyph, index) => (index * 5) % length < exposed ? glyph : ".").join("");
            }],
            [640, label]
        ),
        // Archon. Two sparks merge before the first line comes through.
        slowSequence("archon-power",
            [920, "ARCHON WARP"],
            [530, "2 TEMPLAR"],
            [600, "[ *      * ]"],
            [410, "[  *    *  ]"],
            [410, "[   *  *   ]"],
            [420, "[    **    ]"],
            [680, "[   ::#::  ]"],
            [880, "POWER"],
            [1400, "OVERWHELMING"],
            [1550, (p) => {
                const settled = Math.floor(p * (length + 1));
                return glyphs.map((glyph, index) => (index * 7) % length < settled ? glyph : "*").join("");
            }],
            [650, label]
        ),
        // Battlecruiser. A bridge console checks its indicators and reports in.
        sequence("battlecruiser",
            [1150, "BRIDGE BOOT"],
            [980, "REACTOR IDLE"],
            [1300, "AUX POWER"],
            [830, "[..........]"],
            [2510, (p) => {
                const ready = Math.floor(p * (length - 1));
                return "[" + "#".repeat(ready) + ".".repeat(length - 2 - ready) + "]";
            }],
            [1290, "REACTOR ON"],
            [1000, "LINK TEST"],
            [1030, "PING..."],
            [990, "ACK RECEIVED"],
            [1100, "COMMS READY"],
            scrollLine("BATTLECRUISER OPERATIONAL."),
            [1060, "   [ OK ]   "],
            [1530, (p) => type("DOCK RELEASE", p)],
            [1020, "ALL SYSTEMS"],
            [1060, "ON STATION"],
            [720, label]
        ),
        // Artanis. The title has been clicked just often enough to annoy him.
        slowSequence("artanis",
            [900, "ARTANIS"],
            [470, "SELECTED"],
            [670, "CLICKS 08/08"],
            [480, "   [   ]    "],
            [420, "   [ . ]    "],
            [420, "   [ : ]    "],
            [660, "   [ ! ]    "],
            [1270, "STOP POKING"],
            [430, ""],
            [1280, "ME!"],
            [700, label]
        ),
        // Ghost. A voice comes through the receiver and disappears into static.
        sequence("ghost-exterminator",
            [900, "GHOST / RX"],
            [780, "[...::::...]"],
            [690, "CLOAK OFF"],
            scrollLine("SOMEBODY CALL FOR AN EXTERMINATOR?"),
            [1110, "I'M GONE."],
            [1580, (p) => {
                const phrase = "I'M GONE.";
                const visible = phrase.length - Math.floor(p * (phrase.length + 1));
                return phrase.slice(0, visible).padEnd(length, ".");
            }],
            [660, label]
        ),
        // Pinky and the Brain. Another night on the Acme Labs shift.
        sequence("pinky-and-the-brain",
            [900, "ACME LABS"],
            [820, "NIGHT SHIFT"],
            [930, "[  o    O  ]"],
            [670, "PINKY >"],
            scrollLine("GEE, BRAIN, WHAT DO YOU WANT TO DO TONIGHT?", 125),
            [670, "BRAIN >"],
            scrollLine("THE SAME THING WE DO EVERY NIGHT, PINKY.", 125),
            [650, ""],
            [1100, "TRY TO TAKE"],
            [940, "OVER THE"],
            [1470, "   WORLD!   "],
            [780, "PLAN FILED"],
            [650, label]
        ),
        // Brazil. A literal bug changes one letter on a Ministry form.
        sequence("brazil",
            [990, "MINISTRY"],
            [1400, (p) => type("FORM PRINT", p)],
            [1240, "NAME: TUTTLE"],
            [620, "*     TUTTLE"],
            [620, "  *   TUTTLE"],
            [620, "    * TUTTLE"],
            [860, "NAME: *UTTLE"],
            [1380, "NAME: BUTTLE"],
            [1010, "VERIFY FORM"],
            [1420, (p) => type("NAME: BUTTLE", p)],
            [1180, "FORM VALID"],
            [1290, "FORM FILED"],
            [920, "NEXT FORM..."],
            [1350, (p) => type(label, p)],
            [650, label]
        ),
        // Les Shadoks. Four words suffice once the counter carries in base four.
        sequence("les-shadoks",
            [1070, "LES SHADOKS"],
            [1460, shadokDigits.join(" ")],
            [980, "COMPTER..."],
            [3940, (p) => shadokDigits[Math.floor(p * shadokDigits.length)]],
            [1250, "MEU + BU ?"],
            [1170, "PLUS DE MOT"],
            [1060, "RETENUE"],
            [4910, (p) => {
                const value = 4 + Math.floor(p * 5);
                return Array.from(value.toString(4), (digit) => shadokDigits[Number(digit)]).join(" ");
            }],
            [1110, "BASE 4"],
            [1350, (p) => type(label, p)],
            [650, label]
        ),
        // Minitel. Dial the kiosk, enter the service code, and draw the sommaire.
        sequence("minitel",
            [1020, "MINITEL"],
            [1030, (p) => type("3615", p)],
            [1020, "CONNEXION"],
            [1500, (p) => "ATTENTE " + ".".repeat(Math.floor(p * 5))],
            [1030, "CODE SERVICE"],
            [1230, (p) => type("STEPHC", p)],
            [900, "ENVOI"],
            [1160, "3615 STEPHC"],
            [1200, "SOMMAIRE"],
            [1060, "01 BILLETS"],
            [1060, "02 A PROPOS"],
            [760, "[##..::..##]"],
            [2170, (p) => {
                const drawn = Math.floor(p * (length + 1));
                return glyphs.map((glyph, index) => index < drawn ? glyph : "#:."[index % 3]).join("");
            }],
            [650, label]
        ),
        // WarGames. Joshua tries the same game at three speeds and never finds a winner.
        sequence("wargames",
            [1020, "JOSHUA"],
            scrollLine("SHALL WE PLAY A GAME?", 115),
            [1060, "TIC-TAC-TOE"],
            ...ticTacToeFrames([0, 4, 8, 1, 7, 6, 2, 5, 3], 390),
            [720, "DRAW / 01"],
            ...ticTacToeFrames([4, 2, 0, 8, 1, 7, 6, 3, 5], 260),
            [720, "DRAW / 02"],
            ...ticTacToeFrames([4, 0, 8, 5, 2, 1, 7, 6, 3], 175),
            [720, "DRAW / 03"],
            [1250, "WINNER: NONE"],
            [720, ""],
            [1670, "STRANGE GAME"],
            [680, label]
        ),
        // Alien. Mother's display quietly changes its priorities.
        sequence("alien-mother",
            [1040, "NOSTROMO"],
            [1090, "MU/TH/UR"],
            [960, "WAKE CREW"],
            [1130, "CREW: 07"],
            [1390, "SIGNAL RX"],
            [980, "DISTRESS?"],
            [1410, (p) => type("> CREW INFO", p)],
            [1250, "ORDER 937"],
            [1040, "PRIORITY 1"],
            [1180, "SPECIMEN"],
            [1010, "CREW: 07"],
            [650, "CREW: 0-"],
            [1630, "CREW: --"],
            [740, ""],
            [660, label]
        ),
        // Apollo 11. Eagle reads out a program alarm and waits for Houston's go.
        sequence("apollo-11",
            [1080, "APOLLO 11"],
            [1050, "EAGLE / DSKY"],
            [1130, "DESCENT"],
            [1020, "PROG ALARM"],
            [1030, "VERB 05"],
            [1030, "NOUN 09"],
            [700, "ENTER"],
            [1480, "ALARM 1202"],
            [830, "EAGLE >"],
            [1220, "YOU COPY?"],
            [1650, ""],
            [860, "HOUSTON >"],
            [1570, "GO ON ALARM"],
            [1010, "DESCENT GO"],
            [1130, "CONTACT LT"],
            [1280, "EAGLE LANDED"],
            [670, label]
        ),
        // Amiga. Workbench hangs, the Guru appears, and the machine reboots.
        sequence("amiga-guru",
            [980, "AMIGA"],
            [1160, "KICKSTART"],
            [1120, "WORKBENCH"],
            [2170, (p) => progressBar(p * 0.78)],
            [1020, "LOAD STOPPED"],
            [690, ""],
            [1010, "GURU"],
            [1350, "MEDITATION"],
            [1130, "ERR B7000000"],
            [1130, "AT  00020000"],
            [1040, "LMB / RESET"],
            [1240, "REBOOT..."],
            [1660, (p) => type(label, p)],
            [650, label]
        ),
        // The talking cat's growls get subtitles on the title display.
        sequence("oh-long-johnson",
            [650, "  /\\_/\\"],
            [750, " ( o.o )"],
            [1100, "OH MY DOG"],
            [1300, "OH LONG JOHN"],
            scrollLine("OH LONG JOHNSON", 125),
            [1450, "OH DON PIANO"],
            scrollLine("WHY I EYES YA", 125),
            [650, label]
        ),
        // Keyboard Cat plays a short sign-off on five ASCII keys.
        sequence("keyboard-cat",
            [1200, "PLAY HIM OFF"],
            [1300, "KEYBOARD CAT"],
            [400, "[|.|.|.|.|.]"],
            [200, "[|*|.|.|.|.]"],
            [200, "[|.|*|.|.|.]"],
            [200, "[|.|.|*|.|.]"],
            [300, "[|.|.|.|*|.]"],
            [200, "[|.|.|*|.|.]"],
            [200, "[|.|*|.|.|.]"],
            [430, "[|*|.|.|.|*]"],
            [350, "[|.|.|.|.|.]"],
            [650, label]
        )
    ];

    // References go in layer two unless listed here as longer scenes or deep cuts.
    const elaborateReferences = new Set([
        "amstrad-cpc-6128", "int-13h", "hp-48-rpn", "saturn-assembly", "minitel", "amiga-guru",
        "cray-1", "cache-line", "leica-darkroom",
        "the-fog", "mulholland-drive", "eraserhead", "blue-velvet", "lost-highway", "hal-9000",
        "the-shining", "barry-lyndon", "brazil", "wargames",
        "archon-power", "battlecruiser", "artanis", "ghost-exterminator",
        "pinky-and-the-brain", "les-shadoks", "apollo-11"
    ]);
    const layers = [
        titleEffects,
        referenceEffects.filter(({ id }) => !elaborateReferences.has(id)),
        referenceEffects.filter(({ id }) => elaborateReferences.has(id))
    ];
    const effects = layers.flat();

    const seen = new Set();
    const seenKeyPrefix = "stephc:title-easter-egg:seen:";
    const completionKey = "stephc:title-easter-egg:completed";
    const collection = effects.map((effect) => effect.id).sort().join(",");
    const congratulations = sequence("congratulations",
        [1750, effects.length + "/" + effects.length],
        [1850, "Congrats!"],
        scrollLine("Now go back to work.", 160),
        [650, label]
    );

    const burstStorageKey = "stephc:title-easter-egg:burst";
    const HOLD_DURATION_MS = 550;
    const HOLD_MOVE_TOLERANCE_PX = 10;
    const CROSS_PAGE_BURST_MS = 2500;
    const AMBIENT_INITIAL_MIN_MS = 45_000;
    const AMBIENT_INITIAL_MAX_MS = 90_000;
    const AMBIENT_REPEAT_MIN_MS = 180_000;
    const AMBIENT_REPEAT_MAX_MS = 300_000;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let congratulationsSeen = false;
    let previousEffect;
    let playing = false;
    let playingMode = null;
    let cancelPlayback = null;
    let clickCount = 0;
    let lastClick = -Infinity;
    let holdTimer;
    let activePointerId = null;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let suppressNextClick = false;
    let suppressClearTimer;
    let ambientTimer;
    let ambientStartedAt = 0;
    let ambientRemainingMs = 0;

    function randomBetween(minMs, maxMs) {
        return Math.floor(minMs + Math.random() * (maxMs - minMs));
    }

    function readProgress() {
        try {
            const storage = window.localStorage;
            for (const { id } of effects) {
                if (storage.getItem(seenKeyPrefix + id) === "1") seen.add(id);
            }
            congratulationsSeen ||= storage.getItem(completionKey) === collection;
        } catch {
            // The current page can still track progress when storage is unavailable.
        }
    }

    function saveProgress(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch {
            // In-memory progress is available for the rest of this page visit.
        }
    }

    function readCrossPageBurst() {
        try {
            const raw = window.sessionStorage.getItem(burstStorageKey);
            window.sessionStorage.removeItem(burstStorageKey);
            if (!raw) return 0;
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed.count === "number" && typeof parsed.at === "number" &&
                Date.now() - parsed.at <= CROSS_PAGE_BURST_MS) {
                return parsed.count;
            }
        } catch {
            // Ignore unavailable session storage.
        }
        return 0;
    }

    function saveCrossPageBurst(count) {
        try {
            window.sessionStorage.setItem(burstStorageKey, JSON.stringify({ count, at: Date.now() }));
        } catch {
            // Ignore unavailable session storage.
        }
    }

    function clearCrossPageBurst() {
        try {
            window.sessionStorage.removeItem(burstStorageKey);
        } catch {
            // Ignore unavailable session storage.
        }
    }

    function activeLayerIndex() {
        return layers.findIndex((layer) => layer.some(({ id }) => !seen.has(id)));
    }

    function pauseAmbient() {
        if (ambientTimer === undefined) return;
        window.clearTimeout(ambientTimer);
        ambientTimer = undefined;
        const elapsed = performance.now() - ambientStartedAt;
        ambientRemainingMs = Math.max(1000, ambientRemainingMs - elapsed);
    }

    function resumeAmbient() {
        if (ambientTimer !== undefined || playing || document.hidden ||
            reducedMotionQuery.matches || ambientRemainingMs <= 0) {
            return;
        }
        ambientStartedAt = performance.now();
        ambientTimer = window.setTimeout(() => {
            ambientTimer = undefined;
            ambientRemainingMs = 0;
            if (document.hidden || playing || reducedMotionQuery.matches) {
                scheduleAmbient(randomBetween(AMBIENT_REPEAT_MIN_MS, AMBIENT_REPEAT_MAX_MS));
                return;
            }
            play({ mode: "ambient" });
        }, ambientRemainingMs);
    }

    function scheduleAmbient(delayMs) {
        if (ambientTimer !== undefined) {
            window.clearTimeout(ambientTimer);
            ambientTimer = undefined;
        }
        ambientRemainingMs = delayMs;
        resumeAmbient();
    }

    function play({ mode = "manual" } = {}) {
        const isAmbient = mode === "ambient";
        if (isAmbient && (playing || document.hidden || reducedMotionQuery.matches)) return;
        if (playing) {
            if (playingMode === "ambient" && cancelPlayback) {
                cancelPlayback();
            } else {
                return;
            }
        }

        pauseAmbient();
        playing = true;
        playingMode = mode;

        const original = [...link.childNodes];
        const accessibleLabel = link.getAttribute("aria-label");
        link.setAttribute("aria-label", accessibleLabel ?? label);

        const stage = document.createElement("span");
        stage.className = "blog-title-stage";
        const sizer = document.createElement("span");
        sizer.className = "blog-title-original";
        sizer.append(...original);
        const animation = document.createElement("span");
        animation.className = "blog-title-animation";
        animation.setAttribute("aria-hidden", "true");
        const cells = glyphs.map(() => document.createElement("span"));
        animation.append(...cells);
        stage.append(sizer, animation);
        link.replaceChildren(stage);

        let activeRaf;
        let activeTimeout;
        let activeVisibilityListener;
        let finished = false;

        function cleanup(reschedule = true) {
            if (finished) return;
            finished = true;
            if (activeRaf !== undefined) window.cancelAnimationFrame(activeRaf);
            if (activeTimeout !== undefined) window.clearTimeout(activeTimeout);
            if (activeVisibilityListener) {
                document.removeEventListener("visibilitychange", activeVisibilityListener);
            }
            link.replaceChildren(...original);
            if (accessibleLabel === null) link.removeAttribute("aria-label");
            playing = false;
            playingMode = null;
            cancelPlayback = null;
            if (reschedule) {
                scheduleAmbient(randomBetween(AMBIENT_REPEAT_MIN_MS, AMBIENT_REPEAT_MAX_MS));
            }
        }

        cancelPlayback = () => cleanup(false);

        function paint(text) {
            const characters = Array.from(text);
            cells.forEach((cell, index) => {
                const glyph = characters[index] ?? " ";
                if (cell.textContent !== glyph) cell.textContent = glyph;
            });
        }

        if (reducedMotionQuery.matches) {
            paint("[hello!]");
            activeTimeout = window.setTimeout(() => cleanup(true), 1200);
            return;
        }

        let layerIndex = 0;
        let effect;
        if (isAmbient) {
            const teaserPool = titleEffects.length > 1
                ? titleEffects.filter((candidate) => candidate !== previousEffect)
                : titleEffects;
            effect = teaserPool[Math.floor(Math.random() * teaserPool.length)];
        } else {
            readProgress();
            layerIndex = activeLayerIndex();
            const choices = layerIndex === -1
                ? effects.filter((candidate) => candidate !== previousEffect)
                : layers[layerIndex].filter(({ id }) => !seen.has(id));
            effect = choices[Math.floor(Math.random() * choices.length)];
        }
        previousEffect = effect;

        function animate(scene, onComplete) {
            let elapsed = 0;
            let previousTime;
            let lastPaint = -Infinity;

            function resetClock() {
                previousTime = undefined;
            }

            function frame(timestamp) {
                if (finished) return;
                if (document.hidden) {
                    activeRaf = window.requestAnimationFrame(frame);
                    return;
                }

                elapsed += timestamp - (previousTime ?? timestamp);
                previousTime = timestamp;
                if (elapsed >= scene.duration) {
                    document.removeEventListener("visibilitychange", resetClock);
                    activeVisibilityListener = null;
                    onComplete();
                    return;
                }

                if (elapsed - lastPaint >= 45) {
                    paint(scene.render(elapsed));
                    lastPaint = elapsed;
                }
                activeRaf = window.requestAnimationFrame(frame);
            }

            activeVisibilityListener = resetClock;
            document.addEventListener("visibilitychange", resetClock);
            paint(scene.render(0));
            activeRaf = window.requestAnimationFrame(frame);
        }

        animate(effect, () => {
            if (isAmbient) {
                cleanup(true);
                return;
            }

            if (!seen.has(effect.id)) {
                seen.add(effect.id);
                saveProgress(seenKeyPrefix + effect.id, "1");
            }

            readProgress();
            const nextLayerIndex = activeLayerIndex();
            if (nextLayerIndex === -1 && !congratulationsSeen) {
                animate(congratulations, () => {
                    congratulationsSeen = true;
                    saveProgress(completionKey, collection);
                    cleanup(true);
                });
                return;
            }

            if (nextLayerIndex > layerIndex) {
                const total = layers[layerIndex].length;
                animate(sequence("layer-unlocked",
                    [1000, "L" + (layerIndex + 1) + " " + total + "/" + total],
                    [1250, "LAYER " + (nextLayerIndex + 1) + " OPEN"]
                ), () => cleanup(true));
                return;
            }

            cleanup(true);
        });
    }

    function cancelHold() {
        if (holdTimer !== undefined) {
            window.clearTimeout(holdTimer);
            holdTimer = undefined;
        }
        activePointerId = null;
    }

    function isAtHome() {
        const current = new URL(window.location.href);
        if (current.origin !== home.origin) return false;
        return (!current.hash || current.hash === "#top") &&
            (current.pathname === home.pathname ||
                (home.pathname.endsWith("/index.html") && current.pathname === directory.pathname));
    }

    link.classList.add("blog-title-easter-egg");

    // Press-and-hold (~550ms) works on every page without delaying normal clicks.
    link.addEventListener("pointerdown", (event) => {
        if (!event.isPrimary || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.pointerType !== "touch" && event.button !== 0) return;

        cancelHold();
        activePointerId = event.pointerId;
        pointerStartX = event.clientX;
        pointerStartY = event.clientY;
        holdTimer = window.setTimeout(() => {
            holdTimer = undefined;
            activePointerId = null;
            suppressNextClick = true;
            window.clearTimeout(suppressClearTimer);
            suppressClearTimer = window.setTimeout(() => {
                suppressNextClick = false;
            }, 1000);
            clickCount = 0;
            clearCrossPageBurst();
            play({ mode: "manual" });
        }, HOLD_DURATION_MS);
    });

    link.addEventListener("pointermove", (event) => {
        if (activePointerId === null || event.pointerId !== activePointerId) return;
        if (Math.hypot(event.clientX - pointerStartX, event.clientY - pointerStartY) > HOLD_MOVE_TOLERANCE_PX) {
            cancelHold();
        }
    });

    link.addEventListener("pointerup", cancelHold);
    link.addEventListener("pointercancel", cancelHold);
    link.addEventListener("pointerleave", cancelHold);

    link.addEventListener("contextmenu", (event) => {
        if (suppressNextClick) event.preventDefault();
    });

    // Normal subpage clicks navigate immediately (0ms delay); triple-click still works on home
    // and carries a rapid click burst across a subpage -> home jump via sessionStorage.
    link.addEventListener("click", (event) => {
        if (suppressNextClick) {
            suppressNextClick = false;
            window.clearTimeout(suppressClearTimer);
            event.preventDefault();
            return;
        }

        if (event.defaultPrevented || event.button !== 0 || event.detail === 0 ||
            event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

        const current = new URL(window.location.href);
        if (current.origin !== home.origin) return;
        const atHome = isAtHome();

        if (!atHome) {
            saveCrossPageBurst(1);
            return;
        }

        event.preventDefault();
        if (window.scrollX || window.scrollY) window.scrollTo(0, 0);

        const now = performance.now();
        const inBurst = now - lastClick <= 1000;
        const carried = !inBurst ? readCrossPageBurst() : 0;
        lastClick = now;

        clickCount = inBurst ? clickCount + 1 : carried + 1;
        if (clickCount >= 3) {
            clickCount = 0;
            clearCrossPageBurst();
            play({ mode: "manual" });
        }
    });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            pauseAmbient();
        } else {
            resumeAmbient();
        }
    });

    if (typeof reducedMotionQuery.addEventListener === "function") {
        reducedMotionQuery.addEventListener("change", () => {
            if (reducedMotionQuery.matches) {
                pauseAmbient();
            } else {
                resumeAmbient();
            }
        });
    }

    scheduleAmbient(randomBetween(AMBIENT_INITIAL_MIN_MS, AMBIENT_INITIAL_MAX_MS));
})();
