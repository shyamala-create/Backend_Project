const app = require("./app");
const mongoose = require("mongoose");
const { PORT, MONGO_URI } = require("./utils/config");

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("connected to database");
    app.listen(PORT, () => {
      console.log("server is listening on PORT 3002");
    });
  })
  .catch((err) => {
    console.log("Error connecting to database", err.mongoose);
  });
