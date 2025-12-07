import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import passport from "passport";
import passportJWT from "passport-jwt";
import userService from "./user-service.js";
import connectDB from "./db.js";
import { connect } from "mongoose";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
connectDB();


const ExtractJwt = passportJWT.ExtractJwt;
const JwtStrategy = passportJWT.Strategy;

passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderWithScheme("jwt"),
      secretOrKey: process.env.JWT_SECRET
    },
    async (jwt_payload, done) => {
      try {
        return done(null, jwt_payload);
      } catch (err) {
        return done(err, false);
      }
    }
  )
);

app.use(passport.initialize());

// Connect to MongoDB
userService.connect(process.env.MONGO_URL);


app.post("/api/user/register", async (req, res) => {
  try {
    await userService.registerUser(req.body);
    res.json({ message: "Registration successful" });
  } catch (err) {
    res.status(400).json({ message: err });
  }
});

// LOGIN
app.post("/api/user/login", async (req, res) => {
  try {
    const user = await userService.checkUser(req.body);

    const payload = {
      _id: user._id,
      userName: user.userName
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET);

    res.json({ message: "Login successful", token: token });
  } catch (err) {
    res.status(400).json({ message: err });
  }
});

// PROTECTED ROUTES
app.get(
  "/api/user/favourites",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    res.json(await userService.getFavourites(req.user._id));
  }
);

app.put(
  "/api/user/favourites/:id",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    res.json(await userService.addFavourite(req.user._id, req.params.id));
  }
);

app.delete(
  "/api/user/favourites/:id",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    res.json(await userService.removeFavourite(req.user._id, req.params.id));
  }
);



const port = process.env.PORT || 8080;
app.listen(port, () => console.log("User API running on port " + port));
