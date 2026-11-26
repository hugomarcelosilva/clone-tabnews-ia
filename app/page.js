"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import confetti from "canvas-confetti";

const cores = ["#e6261f", "#ffb400", "#00a05a", "#0a5cff", "#ff4fa3", "#8a2be2"];

// "Dias da Juventude" — Terno Rei, trecho de 0:50 a 1:10
const MUSICA = { videoId: "kbe7US4O910", startSeconds: 50, endSeconds: 70 };

function carregarApiYouTube() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return new Promise((resolve) => {
    const anterior = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      anterior?.();
      resolve(window.YT);
    };
    if (!document.getElementById("youtube-iframe-api")) {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  });
}

export default function Home() {
  const [mostrar, setMostrar] = useState(false);
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const prontoRef = useRef(false);
  const tocarQuandoProntoRef = useRef(false);

  useEffect(() => {
    let cancelado = false;
    carregarApiYouTube().then((YT) => {
      if (cancelado || !containerRef.current) return;
      playerRef.current = new YT.Player(containerRef.current, {
        width: 320,
        height: 180,
        videoId: MUSICA.videoId,
        playerVars: { playsinline: 1, rel: 0, start: MUSICA.startSeconds, end: MUSICA.endSeconds },
        events: {
          onReady: () => {
            prontoRef.current = true;
            if (tocarQuandoProntoRef.current) tocar();
          },
        },
      });
    });
    return () => {
      cancelado = true;
      playerRef.current?.destroy();
    };
  }, []);

  function tocar() {
    playerRef.current.loadVideoById(MUSICA);
  }

  function revelar() {
    setMostrar(true);
    if (prontoRef.current) tocar();
    else tocarQuandoProntoRef.current = true;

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
      <div className="musica" aria-hidden="true">
        <div ref={containerRef} />
      </div>
    </main>
  );
}
