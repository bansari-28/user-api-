const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const passport = require("passport");
const { createUser, checkUser, getFavourites, addToFavourites, removeFromFavourites } = require("../services/user-service");

router.post("/register", async (req, res) => {
  const { userName, password, password2 } = req.body;
  if (!userName || !password || !password2) return res.status(400).json({ message: "Missing fields" });
  if (password !== password2) return res.status(400).json({ message: "Passwords do not match" });
  try {
    await createUser(userName, password);
    return res.status(200).json({ message: "User created" });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Error creating user" });
  }
});

router.post("/login", async (req, res) => {
  const { userName, password } = req.body;
  if (!userName || !password) return res.status(400).json({ message: "Missing credentials" });
  try {
    const user = await checkUser(userName, password);
    if (!user) return res.status(401).json({ message: "Invalid username or password" });


    const payload = { _id: user._id, userName: user.userName };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

    return res.status(200).json({ message: { token, user: payload } });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});


router.get("/favourites", passport.authenticate("jwt", { session: false }), async (req, res) => {
  try {
    const favs = await getFavourites(req.user._id);
    return res.status(200).json(favs);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/favourites/:id", passport.authenticate("jwt", { session: false }), async (req, res) => {
  try {
    const updated = await addToFavourites(req.user._id, req.params.id);
    return res.status(200).json(updated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.delete("/favourites/:id", passport.authenticate("jwt", { session: false }), async (req, res) => {
  try {
    const updated = await removeFromFavourites(req.user._id, req.params.id);
    return res.status(200).json(updated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
