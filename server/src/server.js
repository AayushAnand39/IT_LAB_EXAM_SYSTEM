require("dotenv").config();
const connectDB = require("./config/db");
const app = require("./app");

const port = process.env.PORT || 5000;
if (!process.env.MONGODB_URI || !process.env.JWT_SECRET)
  throw new Error("MONGODB_URI and JWT_SECRET are required");
connectDB()
  .then(() =>
    app.listen(port, () => console.log(`API running on port ${port}`)),
  )
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
