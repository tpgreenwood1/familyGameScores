// Serves out/ from Playwright's own process. Its webServer option starts a separate process,
// which took over a minute to shut down on Windows.
export default async function setup() {
  process.env.PORT = "4173";
  const { server } = await import("../scripts/serve.mjs");
  return () => {
    server.closeAllConnections();
    server.close();
  };
}
