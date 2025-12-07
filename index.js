const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const session = require("express-session");
const flash = require('express-flash')
require("dotenv").config();
const mongoString = "mongodb://localhost:27017/memory";
// Require the routes
const indexRoute = require('./routes/router');

app = express()

app.use("/css", express.static(__dirname + "/node_modules/bootstrap/dist/css"));
app.use("/uploads", express.static(__dirname + "/uploads"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure session and flash middleware
app.use(session({
    secret: 'MY SECRET',
    resave: false,
    saveUninitialized: true,
    cookie:{
        maxAge:6000*60*60*24*7
    }
}));

app.use(flash());

app.set("view engine", "ejs");
app.set("views", "./views");
app.use(express.static("public"));
app.set("trust proxy", 1);

mongoose.connect(mongoString);
const database = mongoose.connection;

database.on("error", (error) => {
  console.error(error);
});


const PORT = process.env.PORT || 5000;

database.once("connected", () => {
  app.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
});
});

// Use the routes
app.use('/', indexRoute);

app.get("*", async (req, res) => {
  res.redirect("/");
});

