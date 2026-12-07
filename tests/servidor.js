import { spawn } from "node:child_process";
import { createServer } from "node:net";

const TEMPO_LIMITE_EM_MS = 30_000;

// Pede uma porta livre ao sistema para não brigar com um `next dev` que já
// esteja rodando na 3000.
function encontrarPortaLivre() {
  return new Promise((resolver, rejeitar) => {
    const servidor = createServer();
    servidor.unref();
    servidor.on("error", rejeitar);
    servidor.listen(0, () => {
      const { port } = servidor.address();
      servidor.close(() => resolver(port));
    });
  });
}

async function esperarFicarPronto(url, processo) {
  const limite = Date.now() + TEMPO_LIMITE_EM_MS;

  while (Date.now() < limite) {
    if (processo.exitCode !== null) {
      throw new Error(
        `O servidor saiu com o código ${processo.exitCode} antes de ficar pronto.`,
      );
    }

    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((resolver) => setTimeout(resolver, 200));
    }
  }

  throw new Error(`O servidor não respondeu em ${TEMPO_LIMITE_EM_MS / 1000}s.`);
}

export default async function iniciarServidor(projeto) {
  const porta = await encontrarPortaLivre();
  const urlBase = `http://localhost:${porta}`;

  // `detached` coloca o Next num grupo de processos próprio, para que o
  // desligamento mate também os processos filhos que ele criar.
  const servidor = spawn("npx", ["next", "start", "--port", String(porta)], {
    detached: true,
    stdio: ["ignore", "inherit", "inherit"],
  });

  const desligarServidor = () => {
    if (servidor.exitCode !== null) return;
    process.kill(-servidor.pid, "SIGTERM");
  };

  try {
    await esperarFicarPronto(urlBase, servidor);
  } catch (erro) {
    desligarServidor();
    throw erro;
  }

  projeto.provide("urlBase", urlBase);

  return async () => {
    const saiu = new Promise((resolver) => servidor.once("exit", resolver));
    desligarServidor();
    await saiu;
  };
}
