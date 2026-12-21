import app from "./app";
import config from "./config";

const port = Number(config.PORT);

if (config.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`server is running on port ${port}`);
  });
}

export default app;
