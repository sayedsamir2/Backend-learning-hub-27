import "dotenv/config";
import app from "./app";
import { connectDB } from "./config/db";

const PORT = process.env.PORT || 3000;

const startServer = async (): Promise<void> => {
  // TODO: await connectDB()
  // TODO: app.listen(PORT, ...) and log the URL
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  }
  catch (error) {
    console.error("Failed to start the server:", error);
  }
};

startServer();
