const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/MyTodoApp")
const todoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  content : String,
});

module.exports = mongoose.model("Todo", todoSchema);
