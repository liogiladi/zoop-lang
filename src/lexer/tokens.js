"use strict";

export const TokenType = Object.freeze({
    NONE: 				Symbol("NONE"),

	// Operators
	PLUS:				Symbol("+"),
    MINUS:				Symbol("-"),
    STAR:				Symbol("*"),
    SLASH:				Symbol("/"),
	LESS:				Symbol("<"),
	LESS_EQUAL:			Symbol("<="),
    GREATER:			Symbol(">"),
    GREATER_EQUAL:		Symbol(">="),
    EQUAL:				Symbol("="),
    TILDE_EQUAL:		Symbol("~="),
    AMPERSAND:			Symbol("&"),
    PIPE:				Symbol("|"),
	TILDE:				Symbol("~"),

	// Keywords
	IF: 				Symbol("if"),
	END_IF: 			Symbol("end if"),
	ELIF: 				Symbol("elif"),
	END_ELIF: 			Symbol("end elif"),
	ELSE: 				Symbol("else"),
	END_ELSE: 			Symbol("end else"),
	ZOOP: 				Symbol("zoop"),
	END_ZOOP: 			Symbol("end zoop"),
	DE: 				Symbol("de"),
	LOOP: 				Symbol("loop"),
	END_LOOP: 			Symbol("end loop"),
	END: 				Symbol("end"),
	TRUE: 				Symbol("true"),
	FALSE: 				Symbol("false"),

	// Literals
	INT_LITERAL: 		Symbol("INT_LITERAL"),
	DEC_LITERAL: 		Symbol("DEC_LITERAL"),
	STR_LITERAL: 		Symbol("STR_LITERAL"),
	LABEL_LITERAL: 		Symbol("LABEL_LITERAL"),
    
	// Other
	COMMENT: 			Symbol("COMMENT"),
    BLOCK_COMMENT: 		Symbol("BLOCK_COMMENT"),
    NEW_LINE: 			Symbol("NEW_LINE"),
    
	COLON: 				Symbol(":"),
    PARAN_OPEN: 		Symbol("("),
    PARAN_CLOSE: 		Symbol(")"),
    BLOCK_OPEN: 		Symbol("{"),
    BLOCK_CLOSE: 		Symbol("}"),
    LEFT_ARROW:			Symbol("<-"),
    RIGHT_ARROW: 		Symbol("->"),
    LEFT_ARROW_PIPE: 	Symbol("<-|"),
    RIGHT_ARROW_PIPE: 	Symbol("->|"),
    RIGHT_ARROW_FAT:	Symbol("=>"),
	
    AT: 				Symbol("@"),
    DOLLAR: 			Symbol("$"),
	IDENTIFIER:			Symbol("ID"),
});

export class Token {
    type;
    lexeme;
    position;

    constructor(type, lexeme, position) {
		this.type = type;
		this.lexeme = lexeme;
		this.position = position;
    }

	id() {
		return `Token(${this.lexeme})`;
	}

    static init({type, lexeme, position}) {
        return new this(type, lexeme, position);
    }
}

export const CHAR_TO_TOKEN_TYPE = Object.freeze({
	"": TokenType.NONE,
	" ": TokenType.NONE,
    "\r": TokenType.NONE,
    "\n": TokenType.NEW_LINE,
    "(": TokenType.PARAN_OPEN,
    ")": TokenType.PARAN_CLOSE,
    ":": TokenType.COLON,
	"{": TokenType.BLOCK_OPEN,
    "}": TokenType.BLOCK_CLOSE,
    "+": TokenType.PLUS,
    "*": TokenType.STAR,
    "/": TokenType.SLASH,
    ">": TokenType.GREATER,
    "&": TokenType.AMPERSAND,
    "|": TokenType.PIPE,
    "~": TokenType.TILDE,
    "@": TokenType.AT,
    "$": TokenType.DOLLAR,
});

// 2+ characters
export const LEXEME_TO_TOKEN_TYPE = Object.freeze({
	"<": TokenType.LESS,
    "-": TokenType.MINUS,
    "=": TokenType.EQUAL,

    "->": TokenType.RIGHT_ARROW,
    "<-": TokenType.LEFT_ARROW,
    "=>": TokenType.RIGHT_ARROW_FAT,
	"->|": TokenType.RIGHT_ARROW_PIPE,
    "<-|": TokenType.LEFT_ARROW_PIPE,
    
	"if": TokenType.IF,
	"end if": TokenType.END_IF,
	"elif": TokenType.ELIF,
	"end elif": TokenType.END_ELIF,
	"else": TokenType.ELSE,
	"end else": TokenType.END_ELSE,
	"zoop": TokenType.ZOOP,
	"end zoop": TokenType.END_ZOOP,
	"de": TokenType.DE,
	"loop": TokenType.LOOP,
	"end loop": TokenType.END_LOOP,
	"end": TokenType.END,
	
	"bool": TokenType.BOOL,
	"int": TokenType.INT,
	"dec": TokenType.DEC,
	"string": TokenType.STRING,
	"label": TokenType.LABEL,
});