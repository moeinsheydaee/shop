const express = require("express");
const app = express();

app.use(express.static("public")); // ← این خط خیلی مهمه

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
