# ArcMoon Tools

The tools that go with [ArcMoon](https://github.com/Adam-Elmi/ArcMoon). Each folder is its own npm package, with its own version.

| Folder | npm package | What it does |
|---|---|---|
| [`format`](format) | `arcmoon-format` | Formats `.arcm` files, like Prettier |
| [`highlight`](highlight) | `arcmoon-highlight` | Syntax highlighting for `.arcm`: static HTML, and a live editor with CodeMirror 6 |
| [`arci`](arci) | `@adam-elmi/arci` | Builds ArcMoon icon components from installed SVG icon packages |
| [`arci-icons-tabler`](arci-icons-tabler) | `arci-icons-tabler` | Ready-made Tabler icons for ArcMoon |
| [`arci-icons-fontawesome-free`](arci-icons-fontawesome-free) | `arci-icons-fontawesome-free` | Ready-made Font Awesome Free icons for ArcMoon |
| [`arcmigrate`](arcmigrate) | `arcmigrate` | Converts an HTML project to ArcMoon, keeping your assets |

## Work on it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm run setup     # npm install in each package
npm test          # the tests of format, highlight, arci and arcmigrate
npm run build     # builds dist/ for format and highlight
```

To work on one package, go into its folder and run `npm test` there.

`format` and `highlight` use the published `arcmoon` package (its lexer and parser). When ArcMoon's syntax changes, raise the `arcmoon` version in both.

## License

MIT © Adam Elmi. The icon packages keep the licenses of their icons (see each folder).
