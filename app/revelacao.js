"use client";

import { useEffect, useRef, useState } from "react";
import Image, { getImageProps } from "next/image";

const cores = [
  "#e6261f",
  "#ffb400",
  "#00a05a",
  "#0a5cff",
  "#ff4fa3",
  "#8a2be2",
];

// "Dias da Juventude" — Terno Rei, trecho de 0:50 a 1:10
const MUSICA = { videoId: "kbe7US4O910", startSeconds: 50, endSeconds: 70 };

// A foto só aparece depois do clique; o tamanho exibido é no máximo 520px.
const FOTO = {
  src: "/amigao.jpeg",
  width: 768,
  height: 1024,
  sizes: "(max-width: 580px) 90vw, 520px",
  loading: "eager",
};
const ALT_FOTO = "O maior amigo do seu pai";
const { props: foto } = getImageProps({ ...FOTO, alt: ALT_FOTO });

function quandoOcioso(callback) {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(callback, { timeout: 2000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(callback, 1);
  return () => clearTimeout(id);
}

// Baixa a mesma variante otimizada que o <Image> vai escolher, para a foto
// aparecer na hora em que a resposta for revelada.
function preCarregarFoto() {
  const img = new window.Image();
  img.sizes = foto.sizes;
  img.srcset = foto.srcSet;
  img.src = foto.src;
}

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

function soltarConfete(confetti) {
  confetti({
    particleCount: 150,
    angle: 90,
    spread: 90,
    origin: { x: 0.5, y: 0.6 },
    colors: cores,
  });
  setTimeout(
    () =>
      confetti({
        particleCount: 80,
        angle: 60,
        spread: 50,
        origin: { x: 0, y: 0.7 },
        colors: cores,
      }),
    250,
  );
  setTimeout(
    () =>
      confetti({
        particleCount: 80,
        angle: 120,
        spread: 50,
        origin: { x: 1, y: 0.7 },
        colors: cores,
      }),
    400,
  );
}

function tocar(player) {
  player.loadVideoById(MUSICA);
}

export default function Revelacao() {
  const [mostrar, setMostrar] = useState(false);
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const preparadoRef = useRef(false);
  const desmontadoRef = useRef(false);
  const prontoRef = useRef(false);
  const tocarQuandoProntoRef = useRef(false);

  // Baixa o que a revelação usa: foto, confete e o player do YouTube, que é
  // pesado. Roda uma vez só, no primeiro de: navegador ocioso, mouse ou foco
  // no botão, ou o próprio clique. O player precisa estar pronto antes do
  // clique para a música tocar junto com o gesto (exigência de autoplay no iOS).
  function preparar() {
    if (preparadoRef.current) return;
    preparadoRef.current = true;
    preCarregarFoto();
    import("canvas-confetti");
    carregarApiYouTube().then((YT) => {
      if (desmontadoRef.current || !containerRef.current) return;
      playerRef.current = new YT.Player(containerRef.current, {
        // O domínio sem cookies não carrega os scripts de anúncio e
        // rastreamento (doubleclick) junto com o player.
        host: "https://www.youtube-nocookie.com",
        width: 320,
        height: 180,
        videoId: MUSICA.videoId,
        playerVars: {
          playsinline: 1,
          rel: 0,
          start: MUSICA.startSeconds,
          end: MUSICA.endSeconds,
        },
        events: {
          onReady: ({ target }) => {
            prontoRef.current = true;
            if (tocarQuandoProntoRef.current) tocar(target);
          },
        },
      });
    });
  }

  useEffect(() => {
    desmontadoRef.current = false;
    const cancelarOcioso = quandoOcioso(preparar);
    return () => {
      desmontadoRef.current = true;
      cancelarOcioso();
      playerRef.current?.destroy();
      playerRef.current = null;
      preparadoRef.current = false;
      prontoRef.current = false;
    };
  }, []);

  function revelar() {
    setMostrar(true);
    preparar();
    if (prontoRef.current) tocar(playerRef.current);
    else tocarQuandoProntoRef.current = true;

    import("canvas-confetti").then(({ default: confetti }) =>
      soltarConfete(confetti),
    );
  }

  return (
    <>
      {mostrar ? (
        <Image className="foto" {...FOTO} alt={ALT_FOTO} />
      ) : (
        <button
          type="button"
          onClick={revelar}
          onPointerEnter={preparar}
          onFocus={preparar}
        >
          Mostrar a resposta
        </button>
      )}
      <div className="musica" aria-hidden="true">
        <div ref={containerRef} />
      </div>
    </>
  );
}
