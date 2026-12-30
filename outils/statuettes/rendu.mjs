// node outils/statuettes/rendu.mjs <nom> <hauteur> <sortie.webp> [angles en radians, séparés par des virgules]
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [name, height, out, angles = "0"] = process.argv.slice(2);
const H = +height, W = H * 0.4, turns = angles.split(",").map(Number);
const read = (file) => readFileSync(new URL(`${file}.glsl`, import.meta.url), "utf8");
const source = read("commun").replace("//FIGURE", () => read(name));

/** Exécuté dans la page : dessine par bandes, un angle par colonne. */
async function draw(source, W, H, turns) {
  const T = 50, sheet = Object.assign(document.createElement("canvas"), { width: W * turns.length, height: H });
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: T });
  const g = canvas.getContext("webgl", { preserveDrawingBuffer: true, premultipliedAlpha: true });
  const program = g.createProgram();
  for (const [type, text] of [[g.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [g.FRAGMENT_SHADER, source]]) {
    const shader = g.createShader(type);
    g.shaderSource(shader, text);
    g.compileShader(shader);
    if (!g.getShaderParameter(shader, g.COMPILE_STATUS)) return g.getShaderInfoLog(shader);
    g.attachShader(program, shader);
  }
  g.linkProgram(program);
  g.useProgram(program);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0);
  g.vertexAttribPointer(g.getAttribLocation(program, "a"), 2, g.FLOAT, false, 0, 0);
  const uniform = (id) => g.getUniformLocation(program, id);
  g.uniform2f(uniform("res"), W, H);
  for (const [i, turn] of turns.entries()) {
    g.uniform1f(uniform("turn"), turn);
    for (let y = 0; y < H; y += T) {
      g.uniform2f(uniform("off"), 0, y);
      g.clear(g.COLOR_BUFFER_BIT);
      g.drawArrays(g.TRIANGLES, 0, 3);
      g.finish();
      sheet.getContext("2d").drawImage(canvas, i * W, H - y - T);
      await new Promise((resolve) => setTimeout(resolve));
    }
  }
  return sheet.toDataURL("image/webp", 0.9);
}

const profile = mkdtempSync(join(tmpdir(), "statuette-"));
const chrome = spawn("google-chrome", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "about:blank"]);
const port = await new Promise((resolve) => chrome.stderr.on("data", (d) => {
  const found = /ws:\/\/[^:]+:(\d+)/.exec(d);
  if (found) resolve(found[1]);
}));
const [page] = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter((t) => t.type === "page");
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve) => (socket.onopen = resolve));
const answer = new Promise((resolve) => (socket.onmessage = (m) => resolve(JSON.parse(m.data))));
socket.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: `(${draw})(${JSON.stringify([source, W, H, turns]).slice(1, -1)})`, awaitPromise: true, returnByValue: true } }));
const value = (await answer).result?.result?.value ?? "échec du rendu";
const closed = new Promise((resolve) => chrome.on("exit", resolve));
chrome.kill();
await closed;
if (!value.startsWith("data:")) {
  console.error(name, value);
  process.exit(1);
}
writeFileSync(out, Buffer.from(value.split(",")[1], "base64"));
console.log(out);
// Les processus fils de Chrome finissent d'écrire dans le profil.
await new Promise((resolve) => setTimeout(resolve, 800));
rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
