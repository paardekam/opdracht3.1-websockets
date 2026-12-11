const websocket = new WebSocket("ws://localhost:8080/chat");
websocket.addEventListener("open", () => {
  console.log("Verbinding gemaakt...");
});

window.addEventListener("load", () => {
  document.getElementById("btnAanmelden").addEventListener("click", () => {
    const naam = document.getElementById("naam").value;
    websocket.send(JSON.stringify({ type: "join", name: naam }));
  });
});

websocket.addEventListener("message", (raw) => {
  try {
    const data = JSON.parse(raw.data);
    if (data.type === "memberJoined") {
      const table = document.getElementById("deelnemers");
      table.replaceChildren();
      data.members.forEach((member) => {
        const row = table.insertRow();
        row.insertCell().textContent = member;
      });
    }
  } catch {
    console.error("Geen geldige JSON");
  }
});
