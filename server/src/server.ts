import http from "http";
import app from "./app.js";
import env from "./config/env.js";
import setupWebSocket from "./websocket.js";

const server = http.createServer(app);

setupWebSocket(server);

server.listen(env.port, () => console.log("server start"));