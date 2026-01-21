import "./env.js";

import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";

const port = Number(process.env.PORT || 5000);

(async () => {
  try {
    await connectDB(process.env.MONGODB_URI);
    const app = createApp();
    app.listen(port, () =>
      console.log(`[server] listening on http://localhost:${port}`)
    );
  } catch (err) {
    console.error("Server startup failed:", err);
    process.exit(1);
  }
})();
