const read = (p: string) => Bun.file(p).text();
const lines = (s: string) => "[\n" + s.split("\n").map(l => JSON.stringify(l)).join(",\n") + "\n].join(\"\\n\")";
const assets = `const ASSETS: Record<string, string> = {\n"index.html": ${lines(await read("web/index.html"))},\n"app.css": ${lines(await read("web/app.css"))},\n"app.js": ${lines(await read("web/app.js"))}\n};`;
let streets = (await read("src/streets.ts")).replace("export const CITIES", "const CITIES");
let server = (await read("src/server.ts")).replace(/import \{ CITIES \} from "\.\/streets";\n/, "").replace("declare const ASSETS: Record<string, string>; // подставляется сборкой", assets);
await Bun.write("dist/index.tsx", streets + "\n" + server);
console.log("built", (await Bun.file("dist/index.tsx").text()).length, "chars");
