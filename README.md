# IZZI AutoFill

![Version](https://img.shields.io/badge/version-0.1.0-blue) ![License](https://img.shields.io/badge/license-MIT-green)

Unofficial JavaScript utility for supported interactive practice exercises on `ua.izzi.digital`. It uses answer mappings already present in loaded page components and runs only when requested.

[Українська](README.uk.md) · [Русский](README.ru.md)

## Features

| Exercise | Support |
| --- | --- |
| Matching | Supported |
| Drag and drop | Supported (except arithmetic mode) |
| Fill in the blanks | Text and dropdown modes |
| Tables | Text and dropdown cells |
| Memory games and other types | Not supported |

## Usage

**Userscript:** With Tampermonkey already installed, create a new userscript, replace its contents with `izzi.user.js`, and save. Open a supported lesson and click **IZZI AutoFill** in the lower-right corner. Review the answers and browser console report.

**Manual:** Review the contents of `izzi-autofill.js`, open the lesson and run the script in the browser developer console. Only execute code you understand and trust. If the browser blocks pasting, do not bypass its security warning.

## Limitations and responsible use

- Intended for self-study, review and permitted testing, not graded work or misrepresentation of results. Check the platform's rules and obtain permission where required.
- The console version was reported working by the project user on a lesson. Other lessons and the userscript wrapper have not been live-tested.
- The script depends on internal Vue component structures, so platform updates may break it. Only currently loaded exercises are considered.
- There are no explicit network requests or grade-editing calls in this code. The platform's own validation, autosave or analytics may still run when exercise state changes. No automatic pressing of the submit/check button is implemented.
- This project is independent and is not affiliated with IZZI or its publishers. No platform source files, credentials or account data are included.

## Files

- `izzi-autofill.js` — original console script.
- `izzi.user.js` — standalone userscript with manual launch button.
- `CHANGELOG.md` — release history.
- `LICENSE` — MIT license for the project's own code only.

## Syntax checks

```sh
node --check izzi-autofill.js
node --check izzi.user.js
```

## License

MIT. See [LICENSE](LICENSE).
