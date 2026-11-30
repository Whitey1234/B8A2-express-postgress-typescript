
import app from "./app.js";
import { env } from "./config/env.js";
import pool from "./config/db.js";
import createTables from "./database/init.js";

const startServer = async (): Promise<void> => {
  try {
    await pool.query("SELECT NOW()");
    console.log("PostgreSQL connected successfully!");

    await createTables();

    app.listen(env.port, () => {
      console.log(
        `EventHive server running on port ${env.port}`
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    await pool.end();
    process.exit(1);
  }
};

startServer();
