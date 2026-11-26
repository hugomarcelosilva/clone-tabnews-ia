"use client";

import { useState } from "react";
import Image from "next/image";
import confetti from "canvas-confetti";

export default function Home() {
  const [mostrar, setMostrar] = useState(false);

  function revelar() {
    setMostrar(true);
    confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
  }

  return (
    <main>
      <h1>Adivinha quem é o maior amigo do seu pai?</h1>
      {mostrar ? (
        <Image
          src="/amigao.jpeg"
          alt="O maior amigo do seu pai"
          width={768}
          height={1024}
          style={{ maxWidth: "100%", height: "auto", borderRadius: 12 }}
        />
      ) : (
        <button onClick={revelar}>Mostrar a resposta</button>
      )}
    </main>
  );
}
