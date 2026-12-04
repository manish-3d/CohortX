require("dotenv").config({
  path: require("path").join(__dirname, "../.env"),
});

const app = require("./app");
const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      process.env.CLIENT_URL,
      "http://localhost:5173",
      "http://localhost:5174",
      "http://127.0.0.1:5173",
      "http://127.0.0.1:5174",
    ].filter(Boolean),
    credentials: true,
  },
});

const streamHosts = new Map();
const streamViewers = new Map();

function broadcastViewerCount(room) {
  const viewers = streamViewers.get(room);
  const count = (streamHosts.has(room) ? 1 : 0) + (viewers ? viewers.size : 0);
  io.to(room).emit("stream-viewers", { room, count });
}

io.on("connection", (socket) => {
  console.log("connected:", socket.id);

  /*
   * Direct Chat Rooms
   */
  socket.on("join-conversation", (conversationId) => {
    if (conversationId) {
      socket.join(conversationId);
    }
  });

  socket.on("leave-conversation", (conversationId) => {
    if (conversationId) {
      socket.leave(conversationId);
    }
  });

  socket.on("chat-message", (message) => {
    console.log("received:", message);
    if (message?.conversationId) {
      socket.to(message.conversationId).emit("chat-message", message);
    }
  });

  /*
   * WebRTC Live Streaming Signaling
   */
  socket.on("join-stream", (payload) => {
    const room = typeof payload === "string" ? payload : payload?.room;
    const role = typeof payload === "object" ? payload?.role || "viewer" : "viewer";
    if (!room) return;

    socket.join(room);

    if (role === "host") {
      streamHosts.set(room, socket.id);
      const existingViewers = streamViewers.get(room);
      if (existingViewers) {
        existingViewers.forEach((viewerId) => {
          socket.emit("viewer-joined", { viewerId, room });
        });
      }
    } else {
      if (!streamViewers.has(room)) {
        streamViewers.set(room, new Set());
      }
      streamViewers.get(room).add(socket.id);

      const hostId = streamHosts.get(room);
      if (hostId && hostId !== socket.id) {
        io.to(hostId).emit("viewer-joined", { viewerId: socket.id, room });
      } else {
        socket.to(room).emit("viewer-joined", { viewerId: socket.id, room });
      }
    }

    broadcastViewerCount(room);
  });

  socket.on("offer", ({ room, targetId, offer } = {}) => {
    if (!offer) return;
    if (targetId) {
      io.to(targetId).emit("offer", { offer, hostId: socket.id });
    } else if (room) {
      socket.to(room).emit("offer", { offer, hostId: socket.id });
    }
  });

  socket.on("answer", ({ room, targetId, answer } = {}) => {
    if (!answer) return;
    if (targetId) {
      io.to(targetId).emit("answer", { answer, viewerId: socket.id });
    } else if (room) {
      socket.to(room).emit("answer", { answer, viewerId: socket.id });
    }
  });

  socket.on("candidate", ({ room, targetId, candidate } = {}) => {
    if (!candidate) return;
    if (targetId) {
      io.to(targetId).emit("candidate", { candidate, fromId: socket.id });
    } else if (room) {
      socket.to(room).emit("candidate", { candidate, fromId: socket.id });
    }
  });

  socket.on("leave-stream", (room) => {
    if (!room) return;
    socket.leave(room);

    if (streamHosts.get(room) === socket.id) {
      streamHosts.delete(room);
      socket.to(room).emit("stream-ended", { room });
    } else if (streamViewers.get(room)?.delete(socket.id)) {
      const hostId = streamHosts.get(room);
      if (hostId) {
        io.to(hostId).emit("viewer-left", { viewerId: socket.id, room });
      }
    }
    broadcastViewerCount(room);
  });

  /*
   * YouTube + IG-Live Style Stream Chat & Mic Permissions
   */
  socket.on("stream-chat", ({ room, message } = {}) => {
    if (!room || !message?.text) return;
    io.to(room).emit("stream-chat", message);
  });

  socket.on("request-mic", ({ room, user } = {}) => {
    if (!room) return;
    const hostId = streamHosts.get(room);
    if (hostId) {
      io.to(hostId).emit("mic-requested", {
        viewerId: socket.id,
        user: user || { username: "Builder" },
      });
    }
  });

  socket.on("grant-mic", ({ room, targetId } = {}) => {
    if (!room || !targetId) return;
    io.to(targetId).emit("mic-granted", { room, hostId: socket.id });
    io.to(room).emit("speaker-updated", { viewerId: targetId, allowed: true });
  });

  socket.on("revoke-mic", ({ room, targetId } = {}) => {
    if (!room || !targetId) return;
    io.to(targetId).emit("mic-revoked", { room });
    io.to(room).emit("speaker-updated", { viewerId: targetId, allowed: false });
  });

  socket.on("disconnect", () => {
    for (const [room, hostId] of streamHosts.entries()) {
      if (hostId === socket.id) {
        streamHosts.delete(room);
        io.to(room).emit("stream-ended", { room });
        broadcastViewerCount(room);
      }
    }
    for (const [room, viewers] of streamViewers.entries()) {
      if (viewers.delete(socket.id)) {
        const hostId = streamHosts.get(room);
        if (hostId) {
          io.to(hostId).emit("viewer-left", { viewerId: socket.id, room });
        }
        broadcastViewerCount(room);
      }
    }
    console.log("user left");
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on ${PORT}`);
});
