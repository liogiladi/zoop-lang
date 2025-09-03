"use strict";

import assert from "node:assert";
// import readline from "node:readline";

const COLORS = Object.freeze({
    BLACK: "0;30",
    RED: "0;31",
    GREEN: "0;32",
    YELLOW: "0;33",
    BLUE: "0;34",
    PURPLE: "0;35",
    CYAN: "0;36",
    WHITE: "0;37",
    BOLD_BLACK: "1;30",
    BOLD_RED: "1;31",
    BOLD_GREEN: "1;32",
    BOLD_YELLOW: "1;33",
    BOLD_BLUE: "1;34",
    BOLD_PURPLE: "1;35",
    BOLD_CYAN: "1;36",
    BOLD_WHITE: "1;37",
});

export function wrapANSIColor(str, color) {
    return `\x1b[${color}m${str}\x1b[0m`;
}

export const ErrorType = Object.freeze({
    GeneralError: Symbol("Error"),
    SyntaxError: Symbol("Syntax Error"),
    RuntimeError: Symbol("Runtime Error"),
})

export class Position {
	line;
	col;
	absPosition;

	constructor(line, col, absPosition) {
		this.line = line;
		this.col = col;
		this.absPosition = absPosition;
	}

    toString() {
        return `(${this.line}:${this.col})`;
    }
}

/**
 * Generates an error to the terminal
 */
function generateErrorMessage(srcCode, errorType, errorMessage, position) {
    assert(srcCode);
    assert(position);
    const errorName = errorType ? errorType.description : "Error";

    let output = `\n${wrapANSIColor(errorName, COLORS.RED)}: ${errorMessage} ${wrapANSIColor(position.toString(), COLORS.RED)}\n`;
    // let output = `\n${wrapANSIColor(errorName, COLORS.RED)}: ${errorMessage} ${wrapANSIColor(positionStr, "38;5;244")}\n`;

    output += srcCode.split("\n")[position.line - 1] + "\n";
    output += " ".repeat(position.col - 1) + wrapANSIColor("^", COLORS.RED);

    return output;
}

export function raiseError(srcCode, errorType, errorMessage, position) {
    console.error(generateErrorMessage(srcCode, errorType, errorMessage, position));
    process.exit(1);
}

export function _assert(value, errorMessage, srcCode, position) {
    if (!value) raiseError(srcCode, ErrorType.GeneralError, errorMessage, position);
}

export function isDigit(val) {
    return typeof val == "number" && val >= 0 && val <= 9; 
}
export function isNum(val) {
    if (typeof val == "string") {
        if(!/^[0-9.]+$/.test(val)) return false;
        if(val.length == 0) return false;
        val = Number(val);
    }
    else if (typeof val != "number") return false;
    return !isNaN(val);
}

// /**
//  * @param {number} value
//  * @param {"int" | "uint" | "dec" | "udec"} type
//  * @return {boolean}
//  */
// export function matchNumberValueWithType(value, type) {
//     if(!isNum(value)) return false;
//     const isWhole = Number.isInteger(value);
//     const isNegative = value < 0;

//     if(!isWhole && type.endsWith("int")) return false;
//     if(isNegative && type.startsWith("u")) return false;

//     return true;
// }