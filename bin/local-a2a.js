import { startCatalog } from "../src/local-a2a.js";

const server = startCatalog();
server.once("listening", () => {
  console.log("Local catalog: http://127.0.0.1:" + server.address().port + "/.well-known/agent-card.json");
});
