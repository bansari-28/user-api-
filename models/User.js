const mongoose = require("mongoose");

const FavouriteSchema = new mongoose.Schema({
  objectID: String 
}, { _id: false });

const UserSchema = new mongoose.Schema({
  userName: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  favourites: { type: [String], default: [] } 
});

module.exports = mongoose.model("User", UserSchema);
