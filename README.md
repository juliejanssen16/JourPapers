# JourPapers
A cozy, pastel-pink paperwork simulator set in the Petalbrook Records Bureau. Sort and tidy dossiers, compare the paperwork with the register, record your findings, sign by hand, and route the packet through a simulated scanner.

## Run locally

There is no build step or npm install. From the repository folder, start a local server:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Open [http://localhost:8000](http://localhost:8000). If you use WebStorm, you can also open `index.html` through its built-in browser preview. Use **Original desk** in the sidebar for the original version.

Progress saves in the same browser and site address you play on. Local play doesn't share saves with the hosted version. The scanner is fictional and sends nothing outside the game.

## Tests

With Node.js installed, run:

```sh
node --test tests/*.cjs
```
