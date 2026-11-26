"use client";

import { useState } from "react";
import Image from "next/image";
import confetti from "canvas-confetti";

const cores = ["#e6261f", "#ffb400", "#00a05a", "#0a5cff", "#ff4fa3", "#8a2be2"];

export default function Home() {
  const [mostrar, setMostrar] = useState(false);

  function revelar() {
    setMostrar(true);
    confetti({ particleCount: 150, angle: 90, spread: 90, origin: { x: 0.5, y: 0.6 }, colors: cores });
    setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 50, origin: { x: 0, y: 0.7 }, colors: cores }), 250);
    setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 50, origin: { x: 1, y: 0.7 }, colors: cores }), 400);
  }

  return (
    <main>
      <h1>Adivinha quem é o maior amigo do seu pai?</h1>
      {mostrar ? (
        <Image
          className="foto"
          src="/amigao.jpeg"
          alt="O maior amigo do seu pai"
          width={768}
          height={1024}
          priority
        />
      ) : (
        <button type="button" onClick={revelar}>
          Mostrar a resposta
        </button>
      )}
    </main>
  );
}
