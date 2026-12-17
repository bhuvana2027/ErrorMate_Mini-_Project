ERRORMATE - MULTI-LANGUAGE CODE ANALYSIS WEB APPLICATION
=========================================================

PROJECT TYPE
------------
Frontend-only demonstration analyzer built with HTML, CSS and vanilla JavaScript.

SUPPORTED LANGUAGES AND FILE TYPES
----------------------------------
Java        .java
Python      .py
JavaScript  .js

HOW TO RUN
----------
1. Extract ErrorMate_MultiLanguage_Project.zip.
2. Open the extracted folder in Visual Studio Code, or open index.html directly.
3. Optional: right-click index.html and choose "Open with Live Server".
4. Select Java, Python or JavaScript from the language dropdown.
5. Type/paste code, click Load Sample, or upload the matching source file.
6. Click Analyze Code to see findings, explanations and suggestions.

FEATURES
--------
- Language selection for Java, Python and JavaScript.
- Matching file upload extensions with the browser FileReader API.
- Editable code area with line numbers and Tab indentation.
- Separate sample code for each language.
- Clear Code and Analyze Code buttons.
- Bracket/parenthesis matching for all three languages.
- Java checks: likely missing semicolons, missing class declaration,
  and standard main-method presence.
- Python checks: likely missing colons in block headers, legacy print
  statement pattern, and mixed tabs/spaces.
- JavaScript checks: incomplete variable assignments and a basic
  incomplete function declaration pattern.
- Results show issue type, approximate line number, message,
  explanation and suggested correction.
- Responsive layout and local browser processing.

IMPORTANT LIMITATIONS
---------------------
This is a rule-based demonstration analyzer, NOT a full compiler, interpreter,
or static-analysis engine. It does not compile or execute Java, Python or
JavaScript. It cannot identify every syntax error, type error, semantic issue,
missing dependency, or runtime problem. Some findings are heuristic and may
need human review. "No issues found" means only that the implemented checks
did not find a matching pattern.

PRIVACY AND INTERNET
--------------------
Code files are read locally using the browser FileReader API. Code is not
sent to a server or stored in a database. Core functionality works offline.
The stylesheet includes an optional Google Fonts import; if offline, fallback
system fonts are used.

TECHNOLOGIES
------------
HTML5, CSS3, JavaScript DOM API, FileReader API.

=========================================================
ErrorMate - Find errors. Learn faster.
