const http = require("http");
const fs = require("fs");
const { WebSocketServer } = require("ws");

const server = http.createServer((request, response) => {
  const bestand =
    { "/": "index.html", "/client.js": "client.js" }[request.url] || "";

  fs.readFile(bestand, (fout, data) => {
    if (fout) {
      response.statusCode = 404;
      response.end("404 niet gevonden");
      return;
    }
    response.setHeader(
      "Content-Type",
      bestand === "client.js" ? "text/javascript" : "text/html",
    );
    response.end(data);
  });
});

const wss = new WebSocketServer({ server, path: "/chat" });
const users = [];

function broadcastMessage(message) {
  wss.clients.forEach((client) => {
    client.send(JSON.stringify(message));
  });
}

wss.on("connection", (socket) => {
  console.log("Nieuwe verbinding met socket server...");

  socket.on("message", (raw) => {
    try {
      const message = JSON.parse(raw.toString());
      if (message.type === "join") {
        console.log(`${message.name} heeft zich aangemeld...`);
        users.push(message.name);
        broadcastMessage({
          type: "memberJoined",
          members: users,
          from: message.name,
        });
      }
    } catch (error) {
      console.log(error);
    }
  });
});

server.listen(8080, () => {
  console.log("Server running at http://localhost:8080/");
});
