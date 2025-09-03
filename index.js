#! /usr/bin/env node
"use strict";

import fs from "node:fs";
// import Interpreter from "./src/interpreter/index.js";
import Lexer from "./src/lexer/index.js";
import { TokenType } from "./src/lexer/tokens.js";

// First 2 arguments are executable path and this file's path
const args = process.argv.slice(2);

if (args.length === 0) {
    console.error("Error: A file name or path must be passed as an argument");
    process.exit(1);
} else if (args.length > 1) {
    console.error("Error: Only 1 argument must be passed (file_name/path)");
    process.exit(1);
} else if (!args[0].endsWith(".zoop")) {
    console.error("Error: Can only interpret files of zoop files (.zoop)");
    process.exit(1);
}

try {
    const buffer = fs.readFileSync(args[0]);
    const code = new TextDecoder().decode(buffer);
    // const code = "+zoop +- :@ \"asd\" +               ";

    const tokens = new Lexer().tokenize(code);
    console.log(tokens.filter(token => ![TokenType.BLOCK_COMMENT, TokenType.COMMENT, TokenType.NONE, TokenType.NEW_LINE].includes(token.type)).map(token => token.id()));

    // const interpreter = new Interpreter(code);
    // interpreter.run();
} catch (e) {
    if (e.message.startsWith("ENOENT: no such file or director")) {
        console.error(`Error: N${e.message.slice(9, 20)} was found in path: ${e.message.slice(40)}`);
    } else console.error(e);
}