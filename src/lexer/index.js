"use strict";

import assert from "node:assert";
import { _assert, ErrorType, isDigit, isNum, Position, raiseError } from "../utils.js";
import { CHAR_TO_TOKEN_TYPE, LEXEME_TO_TOKEN_TYPE, Token, TokenType } from "./tokens.js";

export default class Lexer {
    #srcCode;
    #tokens;
    #position;
    #currentCharIndex;

    #sorted_long_lexemes;
    constructor() {
        this.#sorted_long_lexemes = Object.keys(LEXEME_TO_TOKEN_TYPE).sort((a, b) => a.length < b.length ? 1 : -1);
    }

    /**
     * @returns array of tokens
     */
    tokenize(srcCode) {
        this.#srcCode = srcCode;
        this.#tokens = [];
        this.#position = new Position(1, 1, 0);
        this.#currentCharIndex = 0;

        assert(this.#srcCode);

        while (this.#currentCharIndex < this.#srcCode.length) {
			const char = this.#srcCode[this.#currentCharIndex];
			let tokenType = CHAR_TO_TOKEN_TYPE[char];

            if (tokenType) {
				if(tokenType == TokenType.NONE) {
					this.#forward();
					continue;
				}
                if (tokenType == TokenType.NEW_LINE) {
                    this.#newLine();
                    continue;
                }

                this.#tokens.push(
                    Token.init({
                        type: tokenType,
                        lexeme: char,
                        position: {...this.#position},
                    }),
                );
                this.#forward();
                continue;
            }

            if (char === '"' || char === "`") {
                this.#rangedLiteral(char);
            } else if (isDigit(Number(char))) {
                this.#number();
            } else if (this.#srcCode.slice(this.#currentCharIndex, this.#currentCharIndex + 3) === "--*") {
                this.#blockComment();
            } else if (this.#srcCode.slice(this.#currentCharIndex, this.#currentCharIndex + 2) === "--") {
                this.#comment();
            } else {
                if (this.#keyword()) continue;
				if (this.#identifier()) continue;

				raiseError(this.#srcCode, ErrorType.SyntaxError, `Unknown token '${this.#srcCode[this.#currentCharIndex]}'`, this.#position);
            }
        }

		return this.#tokens;
    }

    #assert(value, error_message) {
        return _assert(
            value,
            ErrorType.SyntaxError,
            error_message,
            this.#srcCode,
            this.#position,
        );
    }

    #forward(times = 1) {
        this.#currentCharIndex += times;
        this.#position.col += times;
        this.#position.absPosition += times;
    }

    #newLine() {
        this.#tokens.push(
            Token.init({
                type: TokenType.NEW_LINE,
                lexeme: "\n",
                position: {...this.#position},
                absPosition: this.#currentCharIndex,
            }),
        );
        this.#position.line++;
        this.#position.col = 1;
        this.#position.absPosition++;
        this.#currentCharIndex++;
    }

    #rangedLiteral(char) {
        assert(char == "\"" || char == "`");

        let lexeme = char;
        const startPosition = this.#position;
        const typeName = char == "\"" ? "string" : "label";

        this.#forward();

        do {
            lexeme += this.#srcCode[this.#currentCharIndex];
            this.#forward();

            if (lexeme.endsWith(char)) {
				this.#forward();
				break;
			}
        } while (this.#currentCharIndex < this.#srcCode.length);

        if (this.#currentCharIndex > this.#srcCode.length || !lexeme.endsWith(char)) {
            raiseError(this.#srcCode, `Unterminated ${typeName}`, startPosition);
        }

        this.#tokens.push(
            Token.init({
                type: char == "\"" ? TokenType.STR_LITERAL : TokenType.LABEL_LITERAL,
                lexeme: lexeme,
                position: {...this.#position},
            }),
        );
    }

    #number() {
        let lexeme = this.#srcCode[this.#currentCharIndex];
        const startPosition = {...this.#position};

        this.#forward();

		let type = TokenType.INT_LITERAL; 

		// !["\r", "\n"].includes(this.#srcCode[this.#currentCharIndex]) &&
        while (
            isDigit(this.#srcCode[this.#currentCharIndex]) &&
            this.#currentCharIndex < this.#srcCode.length
        ) {
			lexeme += this.#srcCode[this.#currentCharIndex];
			console.log(`'${lexeme}'`);
			
            _assert(isNum(lexeme), "Invalid number literal", this.#srcCode, this.#position);
            this.#forward();
			
			if(this.#srcCode[this.#currentCharIndex] == '.') {
				if(type == TokenType.DEC_LITERAL) {
					break;
				}
				
				this.#forward();
				type = TokenType.DEC_LITERAL;
			}
        }

        this.#tokens.push(
            Token.init({
                type: TokenType.INT_LITERAL,
                lexeme,
                position: startPosition,
            }),
        );
    }

    #blockComment() {
        const startPosition = {...this.#position};
        this.#forward(3);

        let comment = "";

        while (
            this.#srcCode.slice(this.#currentCharIndex, this.#currentCharIndex + 3) !== "*--" &&
            this.#currentCharIndex < this.#srcCode.length
        ) {
            comment += this.#srcCode[this.#currentCharIndex];
            if (this.#srcCode[this.#currentCharIndex] === "\n") this.#position.line++;
            this.#forward();
        }

        _assert(
            this.#currentCharIndex < this.#srcCode.length,
            "Unterminated block comment",
			this.#srcCode,
			this.#position
        );

        this.#forward(3);

        this.#tokens.push(
            Token.init({
                type: TokenType.BLOCK_COMMENT,
                lexeme: `--*${comment}*--`,
                position: startPosition,
            }),
        );
    }

    #comment() {
        const startPosition = {...this.#position};
        this.#forward(2);

        let comment = "";

        while (
            !["\n", "\x00"].includes(this.#srcCode[this.#currentCharIndex]) &&
            this.#currentCharIndex < this.#srcCode.length
        ) {
            comment += this.#srcCode[this.#currentCharIndex];
            this.#forward();
        }

        this.#tokens.push(
            Token.init({
                type: TokenType.COMMENT,
                lexeme: `--${comment}`,
                position: startPosition,
            }),
        );
    }

	#keyword() {
		for (const lexeme of this.#sorted_long_lexemes) {
			if (this.#position.absPosition + lexeme.length >= this.#srcCode.length) continue;

			if (lexeme == this.#srcCode.slice(this.#position.absPosition, this.#position.absPosition + lexeme.length)) {
				this.#tokens.push(
					Token.init({
						type: LEXEME_TO_TOKEN_TYPE[lexeme],
						lexeme: lexeme,
						position: {...this.#position},
					}),
				);
				this.#forward(lexeme.length);
				return true;
			}
		}
		return false;
	}

	#identifier() {
		let startChar = this.#srcCode[this.#currentCharIndex]; 
		if(/^[_a-zA-Z]$/.test(startChar)) {
			let lexeme = startChar;
			this.#forward();

			const startPosition = {...this.#position};

			while(/^[_a-zA-Z0-9]$/.test(this.#srcCode[this.#position.absPosition])) {
				lexeme += this.#srcCode[this.#position.absPosition];
				this.#forward();
			}

			this.#tokens.push(
				Token.init({
					type: TokenType.IDENTIFIER,
					lexeme: lexeme,
					position: startPosition,
				}),
			);

			return true;
		}

		return false;
	}
}
