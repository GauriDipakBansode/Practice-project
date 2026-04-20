const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const uploadRoutes = require("./routes/logRoutes");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/upload", uploadRoutes);
app.use("/api/logs", uploadRoutes);

mongoose.connect("mongodb://127.0.0.1:27017/logsDB")
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log(err));

app.get("/", (req, res) => {
    res.send("API is working");
});

app.listen(5000, () => {
    console.log("server is working on port 5000");
});
