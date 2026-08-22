import express from "express";

const app = express();
const port = 3001;

app.get("/", (req, res) => {
  res.send("Tredi API is running on Bun!");
});

app.listen(port, () => console.log(`Server running on port ${port}`));
