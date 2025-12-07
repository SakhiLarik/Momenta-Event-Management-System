const mongoose = require("mongoose");

let Memory = mongoose.Schema({
  userID: {
    type: mongoose.SchemaTypes.ObjectId,
    ref: "User",
  },
  title: {
    type: String,
    unique: true,
    required: true,
    uppercase: true,
  },
  description: {
    type: String,
  },
  thumbnail:{
    type:String
  },
  public:{
    type: Number,
    integer: true,
    default: 0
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

module.exports = mongoose.model("Memory",Memory);
