export const metadata = {
  title: "Adivinha quem é?",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body
        style={{
          fontFamily: "Arial, sans-serif",
          textAlign: "center",
          padding: 20,
        }}
      >
        {children}
      </body>
    </html>
  );
}
