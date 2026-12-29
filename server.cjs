const path = require("node:path");
const express = require("express");
const { createRequestHandler } = require("expo-server/adapter/express");

const app = express();
const buildDirectory = path.join(process.cwd(), "dist");

app.disable("x-powered-by");
app.use(
  express.static(path.join(buildDirectory, "client"), {
    maxAge: "1h",
    extensions: ["html"],
  }),
);
app.all(
  "/{*path}",
  createRequestHandler({
    build: path.join(buildDirectory, "server"),
  }),
);

const port = Number(process.env.PORT ?? 8081);
app.listen(port, "0.0.0.0", () => {
  console.log(`Expo production server listening on port ${port}`);
});
