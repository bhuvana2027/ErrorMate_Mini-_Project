// ==========================================
// ERRORMATE - MULTI-LANGUAGE CODE ANALYZER
// ==========================================

// HTML ELEMENTS

const codeInput = document.getElementById("codeInput");
const lineNumbers = document.getElementById("lineNumbers");
const lineCount = document.getElementById("lineCount");

const fileInput = document.getElementById("fileInput");
const fileName = document.getElementById("fileName");

const languageSelect = document.getElementById("language");
const editorLanguage = document.getElementById("editorLanguage");

const inputNotice = document.getElementById("inputNotice");

const analyzeBtn = document.getElementById("analyzeBtn");
const uploadBtn = document.getElementById("uploadBtn");
const sampleBtn = document.getElementById("sampleBtn");
const clearBtn = document.getElementById("clearBtn");

const resultsSection = document.getElementById("resultsSection");
const resultsContent = document.getElementById("resultsContent");
const resultSummary = document.getElementById("resultSummary");

const reviewedCode = document.getElementById("reviewedCode");
const reviewedLines = document.getElementById("reviewedLines");

// ==========================================
// SAMPLE PROGRAMS
// ==========================================

const samples = {
    java: `public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello, ErrorMate!");
        int number = 10;
        System.out.println(number);
    }
}`,

    python: `def greet(name):
    print("Hello, " + name)

greet("ErrorMate")`,

    javascript: `function greet(name) {
    console.log("Hello, " + name);
}

greet("ErrorMate");`
};

const extensions = {
    java: ".java",
    python: ".py",
    javascript: ".js"
};

// ==========================================
// EDITOR INFORMATION
// ==========================================

function updateEditorInfo() {

    const lines = codeInput.value.split("\n");
    const count = lines.length;

    lineNumbers.textContent = Array.from(
        { length: count },
        (_, index) => index + 1
    ).join("\n");

    lineCount.textContent = codeInput.value.trim()
        ? `${count} lines`
        : "0 lines";

    lineNumbers.scrollTop = codeInput.scrollTop;
}

function showNotice(message) {
    inputNotice.textContent = message;
}

function hideResults() {
    resultsSection.hidden = true;
}

// ==========================================
// EDITOR EVENTS
// ==========================================

codeInput.addEventListener("input", () => {
    updateEditorInfo();
    hideResults();
});

codeInput.addEventListener("scroll", () => {
    lineNumbers.scrollTop = codeInput.scrollTop;
});

codeInput.addEventListener("keydown", event => {

    if (event.key === "Tab") {

        event.preventDefault();

        codeInput.setRangeText(
            "    ",
            codeInput.selectionStart,
            codeInput.selectionEnd,
            "end"
        );

        updateEditorInfo();
    }
});

// ==========================================
// LANGUAGE SELECTION
// ==========================================

languageSelect.addEventListener("change", () => {

    const language = languageSelect.value;

    editorLanguage.textContent =
        `${language.toUpperCase()} • EDITABLE`;

    fileInput.accept = extensions[language];

    fileName.textContent =
        `Accepted: ${extensions[language]}`;

    showNotice("");
    hideResults();
});

// ==========================================
// FILE UPLOAD
// ==========================================

uploadBtn.addEventListener("click", () => {
    fileInput.click();
});

fileInput.addEventListener("change", () => {

    const file = fileInput.files[0];

    if (!file) {
        return;
    }

    const language = languageSelect.value;
    const extension = extensions[language];

    if (!file.name.toLowerCase().endsWith(extension)) {

        showNotice(
            `Please select a ${extension} file for ${language}.`
        );

        fileInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = event => {

        codeInput.value = String(event.target.result || "");

        fileName.textContent = file.name;

        showNotice("File uploaded successfully.");

        updateEditorInfo();
        hideResults();
    };

    reader.onerror = () => {
        showNotice("Unable to read this file. Please try again.");
    };

    reader.readAsText(file);
});

// ==========================================
// LOAD SAMPLE CODE
// ==========================================

sampleBtn.addEventListener("click", () => {

    const language = languageSelect.value;

    codeInput.value = samples[language];

    fileName.textContent = `Sample ${language} code`;

    showNotice("Sample code loaded.");

    updateEditorInfo();
    hideResults();
});

// ==========================================
// CLEAR CODE
// ==========================================

clearBtn.addEventListener("click", () => {

    codeInput.value = "";
    fileInput.value = "";

    fileName.textContent =
        `Accepted: ${extensions[languageSelect.value]}`;

    showNotice("Editor cleared.");

    updateEditorInfo();
    hideResults();

    codeInput.focus();
});

// ==========================================
// ERROR DETECTION HELPERS
// ==========================================

function addIssue(
    issues,
    type,
    line,
    message,
    explanation,
    correction
) {

    issues.push({
        type,
        line,
        message,
        explanation,
        correction
    });
}

function lineAt(source, index) {

    return source.slice(0, index).split("\n").length;
}

// ==========================================
// MASK COMMENTS AND STRINGS
// ==========================================

function maskCommentsAndStrings(source, language) {

    const pattern = language === "python"
        ? /#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g
        : /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g;

    return source.replace(pattern, match => {
        return match.replace(/[^\n]/g, " ");
    });
}

// ==========================================
// BRACKET CHECKING
// ==========================================

function checkDelimiters(source, language, issues) {

    const clean = maskCommentsAndStrings(source, language);

    const pairs = {
        ")": "(",
        "]": "[",
        "}": "{"
    };

    const stack = [];

    for (let i = 0; i < clean.length; i++) {

        const character = clean[i];

        if ("([{".includes(character)) {

            stack.push({
                character: character,
                index: i
            });

        } else if (pairs[character]) {

            if (
                stack.length === 0 ||
                stack[stack.length - 1].character !== pairs[character]
            ) {

                addIssue(
                    issues,
                    "Unmatched delimiter",
                    lineAt(source, i),
                    `Unexpected closing '${character}'.`,
                    "This closing bracket does not match the expected opening bracket.",
                    "Check the opening and closing brackets in this expression."
                );

            } else {

                stack.pop();
            }
        }
    }

    stack.forEach(item => {

        const closing = {
            "(": ")",
            "[": "]",
            "{": "}"
        }[item.character];

        addIssue(
            issues,
            "Unmatched delimiter",
            lineAt(source, item.index),
            `Opening '${item.character}' is not closed.`,
            "Every opening bracket needs a matching closing bracket.",
            `Add the matching '${closing}' in the correct position.`
        );
    });
}

// ==========================================
// JAVA CODE CHECKING
// ==========================================

function checkJava(source, issues) {

    const clean = maskCommentsAndStrings(source, "java");

    // Check class declaration

    if (!/\bclass\s+[A-Za-z_$][\w$]*/.test(clean)) {

        addIssue(
            issues,
            "Missing class declaration",
            1,
            "No Java class declaration was found.",
            "A typical standalone Java source file contains a class declaration.",
            "Add a declaration such as public class Main { ... }."
        );
    }

    // Check main method

    if (
        !/\bstatic\s+void\s+main\s*\(\s*String\s*(?:\[\s*\]|\.\.\.)\s*[A-Za-z_$][\w$]*\s*\)/.test(clean)
    ) {

        addIssue(
            issues,
            "Main method check",
            1,
            "The standard Java main method was not detected.",
            "A basic command-line Java application commonly uses public static void main(String[] args).",
            "Add the standard main method if this is an executable application."
        );
    }

    // Check likely missing semicolons

    const lines = source.split("\n");

    lines.forEach((line, index) => {

        const text = line.trim();

        if (!text) return;

        if (
            text.startsWith("//") ||
            text.startsWith("/*") ||
            text.startsWith("*") ||
            text.startsWith("import ") ||
            text.startsWith("package ")
        ) return;

        if (
            text.endsWith(";") ||
            text.endsWith("{") ||
            text.endsWith("}") ||
            text.endsWith(":")
        ) return;

        if (
            /^(if|else|for|while|switch|case|default|do|try|catch|finally|class|interface|enum)\b/.test(text)
        ) return;

        const statement =
            /^(?:(?:final\s+)?(?:byte|short|int|long|float|double|boolean|char|String|var)\s+.+|return(?:\s+.+)?|break|continue|throw\s+.+|[\w$.]+\s*\([^;]*\)|[\w$]+\s*(?:=|\+=|-=|\*=|\/=)\s*.+)$/.test(text);

        if (statement) {

            addIssue(
                issues,
                "Possible missing semicolon",
                index + 1,
                "This Java statement may be missing a semicolon.",
                "Java declarations, assignments and method calls generally end with semicolons.",
                `Check line ${index + 1} and add ';' if it is a complete statement.`
            );
        }
    });
}

// ==========================================
// PYTHON CODE CHECKING
// ==========================================

function checkPython(source, issues) {

    const lines = source.split("\n");

    lines.forEach((line, index) => {

        const text = line.trim();

        if (!text || text.startsWith("#")) return;

        // Missing colon

        if (
            /^(if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(text) &&
            !text.endsWith(":")
        ) {

            addIssue(
                issues,
                "Possible missing colon",
                index + 1,
                "This Python block statement may be missing a colon.",
                "Python block headers normally end with a colon.",
                `Add ':' at the end of line ${index + 1}.`
            );
        }

        // Python 2 print syntax

        if (/^print\s+[^=(]/.test(text)) {

            addIssue(
                issues,
                "Possible Python 2 print syntax",
                index + 1,
                "Print statement may be using Python 2 syntax.",
                "Python 3 uses print() as a function.",
                "Use print(value), for example print('Hello')."
            );
        }
    });

    // Mixed indentation

    const hasTabs = lines.some(line =>
        line.trim() && line.startsWith("\t")
    );

    const hasSpaces = lines.some(line =>
        /^ +\S/.test(line)
    );

    if (hasTabs && hasSpaces) {

        addIssue(
            issues,
            "Mixed indentation",
            1,
            "Tabs and spaces appear to be mixed.",
            "Inconsistent indentation can cause Python indentation errors.",
            "Use four spaces consistently for indentation."
        );
    }
}

// ==========================================
// JAVASCRIPT CODE CHECKING
// ==========================================

function checkJavaScript(source, issues) {

    const lines = source.split("\n");

    lines.forEach((line, index) => {

        const text = line.trim();

        if (!text || text.startsWith("//")) return;

        // Incomplete variable assignment

        if (
            /^(const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*;?$/.test(text)
        ) {

            addIssue(
                issues,
                "Incomplete variable assignment",
                index + 1,
                "A variable declaration appears to have no value.",
                "The declaration contains an equals sign but no expression.",
                "Provide a valid value after the equals sign."
            );
        }

        // Incomplete function declaration

        if (
            /^function\s+[A-Za-z_$][\w$]*\s*\([^)]*$/.test(text)
        ) {

            addIssue(
                issues,
                "Incomplete function declaration",
                index + 1,
                "The function parameter list appears incomplete.",
                "A function declaration needs a closing parenthesis.",
                "Complete the parameter list and function body."
            );
        }
    });
}

// ==========================================
// SAFE DISPLAY OF RESULTS
// ==========================================

function createTextElement(tag, text, parent) {

    const element = document.createElement(tag);

    element.textContent = text;

    parent.appendChild(element);

    return element;
}

// ==========================================
// DISPLAY ANALYSIS RESULTS
// ==========================================

function renderResults(issues) {

    resultsContent.replaceChildren();

    if (issues.length === 0) {

        resultSummary.textContent = "No issues found";
        resultSummary.className = "result-summary success";

        const panel = document.createElement("div");

        panel.className = "success-panel";

        createTextElement(
            "strong",
            "✓ No issues detected by the implemented checks.",
            panel
        );

        createTextElement(
            "p",
            "The current checks did not identify a matching issue. This does not guarantee that the program will compile or run successfully.",
            panel
        );

        resultsContent.appendChild(panel);

        return;
    }

    resultSummary.textContent =
        `${issues.length} ${issues.length === 1 ? "issue" : "issues"} found`;

    resultSummary.className = "result-summary";

    const list = document.createElement("div");

    list.className = "result-list";

    issues.forEach(issue => {

        const card = document.createElement("article");

        card.className = "issue";

        const top = document.createElement("div");
        top.className = "issue-top";

        const type = document.createElement("span");
        type.className = "issue-type";
        type.textContent = issue.type;

        const line = document.createElement("span");
        line.className = "line-tag";
        line.textContent = `Line ${issue.line}`;

        top.append(type, line);

        card.appendChild(top);

        createTextElement(
            "p",
            `Message: ${issue.message}`,
            card
        );

        createTextElement(
            "p",
            `Explanation: ${issue.explanation}`,
            card
        );

        createTextElement(
            "p",
            `Suggested correction: ${issue.correction}`,
            card
        );

        list.appendChild(card);
    });

    resultsContent.appendChild(list);
}

// ==========================================
// MAIN ANALYZE FUNCTION
// ==========================================

function analyzeCode() {

    const source = codeInput.value;
    const language = languageSelect.value;

    const issues = [];

    if (!source.trim()) {

        showNotice("Please enter or upload code before analyzing.");

        hideResults();

        codeInput.focus();

        return;
    }

    // Common checks

    checkDelimiters(source, language, issues);

    // Language-specific checks

    if (language === "java") {

        checkJava(source, issues);

    } else if (language === "python") {

        checkPython(source, issues);

    } else if (language === "javascript") {

        checkJavaScript(source, issues);
    }

    // Display report

    renderResults(issues);

    // Display reviewed source code

    reviewedCode.textContent = source;

    reviewedLines.textContent =
        `${source.split("\n").length} lines`;

    resultsSection.hidden = false;

    showNotice("Analysis completed.");

    resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// ANALYZE BUTTON EVENT
// ==========================================

analyzeBtn.addEventListener("click", analyzeCode);

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

fileInput.accept = extensions[languageSelect.value];

editorLanguage.textContent =
    `${languageSelect.value.toUpperCase()} • EDITABLE`;

updateEditorInfo();

console.log("ErrorMate loaded successfully.");