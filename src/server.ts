import app from "./app";
import { env } from "./config/env";

const host = "127.0.0.1";

app.listen(Number(env.port), host, () => {
  console.log(`Server running at http://${host}:${env.port}`);
});