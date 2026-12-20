/** Languages offered by the online compiler. Safe for server and client code. */
export type Lang = {
  id: string; label: string; ext: string;
  /** Runs fully in the browser (no server) when true. */
  browser?: 'js' | 'python';
  /** Matches the engine's language name in Judge0 CE; the newest matching version is used. */
  judge0: RegExp;
  /** Piston language name. */
  piston: string;
  hello: string;
};

const L = (id: string, label: string, ext: string, judge0: RegExp, piston: string, hello: string, browser?: Lang['browser']): Lang => ({ id, label, ext, judge0, piston, hello, browser });

export const LANGUAGES: Lang[] = [
  L('python', 'Python', 'py', /^Python \(3/, 'python', 'name = input("Your name: ") or "world"\nprint(f"Hello, {name}!")\nfor i in range(1, 4):\n    print(i * i)\n', 'python'),
  L('javascript', 'JavaScript', 'js', /^JavaScript \(Node/, 'javascript', 'const lines = (typeof input === "string" ? input : "").split("\\n");\nconsole.log("Hello, " + (lines[0] || "world") + "!");\nconsole.log([1, 2, 3].map((n) => n * n));\n', 'js'),
  L('typescript', 'TypeScript', 'ts', /^TypeScript/, 'typescript', 'const greet = (name: string): string => `Hello, ${name}!`;\nconsole.log(greet("world"));\n'),
  L('java', 'Java', 'java', /^Java \(/, 'java', 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, world!");\n    }\n}\n'),
  L('c', 'C', 'c', /^C \(GCC/, 'c', '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, world!\\n");\n    return 0;\n}\n'),
  L('cpp', 'C++', 'cpp', /^C\+\+ \(GCC/, 'c++', '#include <iostream>\n\nint main() {\n    std::cout << "Hello, world!" << std::endl;\n    return 0;\n}\n'),
  L('csharp', 'C#', 'cs', /^C# \(/, 'csharp', 'using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello, world!");\n    }\n}\n'),
  L('go', 'Go', 'go', /^Go \(/, 'go', 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello, world!")\n}\n'),
  L('rust', 'Rust', 'rs', /^Rust \(/, 'rust', 'fn main() {\n    println!("Hello, world!");\n}\n'),
  L('kotlin', 'Kotlin', 'kt', /^Kotlin/, 'kotlin', 'fun main() {\n    println("Hello, world!")\n}\n'),
  L('swift', 'Swift', 'swift', /^Swift/, 'swift', 'print("Hello, world!")\n'),
  L('ruby', 'Ruby', 'rb', /^Ruby/, 'ruby', 'puts "Hello, world!"\n'),
  L('php', 'PHP', 'php', /^PHP/, 'php', '<?php\necho "Hello, world!\\n";\n'),
  L('dart', 'Dart', 'dart', /^Dart/, 'dart', 'void main() {\n  print("Hello, world!");\n}\n'),
  L('scala', 'Scala', 'scala', /^Scala/, 'scala', 'object Main extends App {\n  println("Hello, world!")\n}\n'),
  L('r', 'R', 'r', /^R \(/, 'r', 'cat("Hello, world!\\n")\n'),
  L('sql', 'SQL (SQLite)', 'sql', /^SQL \(SQLite/, 'sqlite3', "CREATE TABLE t (id INTEGER, name TEXT);\nINSERT INTO t VALUES (1, 'Ada'), (2, 'Linus');\nSELECT * FROM t;\n"),
  L('bash', 'Bash', 'sh', /^Bash/, 'bash', 'echo "Hello, world!"\n'),
  L('perl', 'Perl', 'pl', /^Perl/, 'perl', 'print "Hello, world!\\n";\n'),
  L('lua', 'Lua', 'lua', /^Lua/, 'lua', 'print("Hello, world!")\n'),
  L('haskell', 'Haskell', 'hs', /^Haskell/, 'haskell', 'main :: IO ()\nmain = putStrLn "Hello, world!"\n'),
  L('elixir', 'Elixir', 'exs', /^Elixir/, 'elixir', 'IO.puts("Hello, world!")\n'),
  L('erlang', 'Erlang', 'erl', /^Erlang/, 'erlang', '-module(main).\n-export([main/0]).\nmain() -> io:format("Hello, world!~n").\n'),
  L('clojure', 'Clojure', 'clj', /^Clojure/, 'clojure', '(println "Hello, world!")\n'),
  L('fsharp', 'F#', 'fs', /^F#/, 'fsharp.net', 'printfn "Hello, world!"\n'),
  L('groovy', 'Groovy', 'groovy', /^Groovy/, 'groovy', 'println "Hello, world!"\n'),
  L('ocaml', 'OCaml', 'ml', /^OCaml/, 'ocaml', 'let () = print_endline "Hello, world!"\n'),
  L('pascal', 'Pascal', 'pas', /^Pascal/, 'pascal', "program Hello;\nbegin\n  writeln('Hello, world!');\nend.\n"),
  L('fortran', 'Fortran', 'f90', /^Fortran/, 'fortran', 'program hello\n  print *, "Hello, world!"\nend program hello\n'),
  L('d', 'D', 'd', /^D \(/, 'd', 'import std.stdio;\n\nvoid main() {\n    writeln("Hello, world!");\n}\n'),
  L('objc', 'Objective-C', 'm', /^Objective-C/, 'objective-c', '#import <Foundation/Foundation.h>\n\nint main() {\n    NSLog(@"Hello, world!");\n    return 0;\n}\n'),
  L('vb', 'Visual Basic .NET', 'vb', /^Visual Basic/, 'vb.net', 'Module Program\n    Sub Main()\n        Console.WriteLine("Hello, world!")\n    End Sub\nEnd Module\n'),
  L('lisp', 'Common Lisp', 'lisp', /^Common Lisp/, 'lisp', '(format t "Hello, world!~%")\n'),
  L('prolog', 'Prolog', 'pl', /^Prolog/, 'prolog', ':- initialization(main).\nmain :- write(\'Hello, world!\'), nl.\n'),
  L('cobol', 'COBOL', 'cob', /^COBOL/, 'cobol', '       IDENTIFICATION DIVISION.\n       PROGRAM-ID. HELLO.\n       PROCEDURE DIVISION.\n           DISPLAY "Hello, world!".\n           STOP RUN.\n'),
  L('assembly', 'Assembly (NASM)', 'asm', /^Assembly/, 'nasm64', 'section .data\n    msg db "Hello, world!", 10\nsection .text\n    global _start\n_start:\n    mov rax, 1\n    mov rdi, 1\n    mov rsi, msg\n    mov rdx, 14\n    syscall\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n'),
];

export const langById = (id: string) => LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0];

export type RunResult = {
  stdout: string; stderr: string; compile: string;
  status: string; ok: boolean; exitCode: number | null; timeMs: number | null; memoryKb: number | null;
  engine: string;
};
