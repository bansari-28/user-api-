import mongoose from "mongoose";
import bcrypt from "bcryptjs";

let User;

export default {
  async connect(connectionString) {
    await mongoose.connect(connectionString);

    const userSchema = new mongoose.Schema({
      userName: { type: String, unique: true },
      password: String,
      favourites: [String]
    });

    User = mongoose.model("users", userSchema);
  },

  async registerUser(userData) {
    if (userData.password !== userData.password2)
      throw "Passwords do not match";

    const existing = await User.findOne({ userName: userData.userName });
    if (existing) throw "User already exists";

    userData.password = await bcrypt.hash(userData.password, 10);

    let newUser = new User({
      userName: userData.userName,
      password: userData.password,
      favourites: []
    });

    await newUser.save();
    return true;
  },

  async checkUser(userData) {
    const user = await User.findOne({ userName: userData.userName });
    if (!user) throw "User not found";

    const match = await bcrypt.compare(userData.password, user.password);
    if (!match) throw "Incorrect password";

    return user;
  },

  async getFavourites(id) {
    const user = await User.findById(id);
    return user.favourites;
  },

  async addFavourite(id, favId) {
    const user = await User.findById(id);
    if (!user.favourites.includes(favId)) {
      user.favourites.push(favId);
      await user.save();
    }
    return user.favourites;
  },

  async removeFavourite(id, favId) {
    const user = await User.findById(id);
    user.favourites = user.favourites.filter(f => f !== favId);
    await user.save();
    return user.favourites;
  }
};
