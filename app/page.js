import { prefetchDNS } from "react-dom";
import Revelacao from "./revelacao";

export default function Home() {
  // O player da música vem desses domínios; resolver o DNS cedo encurta a
  // conexão quando o player começar a carregar.
  prefetchDNS("https://www.youtube.com");
  prefetchDNS("https://www.youtube-nocookie.com");

  return (
    <main>
      <h1>Adivinha quem é o maior amigo do papai?</h1>
      <Revelacao />
    </main>
  );
}
