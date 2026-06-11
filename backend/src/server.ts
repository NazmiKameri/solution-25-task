import { createApp } from "./app";
import { config } from "./lib/config";

const app = createApp();

app.listen(config.PORT, () => {
  console.log(`API listening on :${config.PORT}`);
});
