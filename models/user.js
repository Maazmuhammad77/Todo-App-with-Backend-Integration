const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/MyTodoApp")
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  todos: [{ type: mongoose.Schema.Types.ObjectId, ref: "Todo" }]
});

module.exports = mongoose.model("User", userSchema);
