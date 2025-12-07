const mongoose = require("mongoose");

let MemoryFiles = mongoose.Schema({
  user: {
    type: mongoose.SchemaTypes.ObjectId,
    ref: "User",
  },
  memory: {
    type: mongoose.SchemaTypes.ObjectId,
    ref: "Event",
  },
  file:{
    type:String
  },
  caption: {
    type: String,
  },
  createdAt: {
    type: Date,
    immutable: true,
    default: () => Date.now(),
  },
  updatedAt: {
    type: Date,
    default: () => Date.now(),
  },
});

module.exports = mongoose.model("MemoryFiles", MemoryFiles);
