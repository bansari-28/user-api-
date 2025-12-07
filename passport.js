const passport = require("passport");
const { Strategy: JwtStrategy, ExtractJwt } = require("passport-jwt");
const User = require("./models/User");

function initPassport(secret) {
  const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderWithScheme("JWT"),
    secretOrKey: secret
  };

  passport.use(new JwtStrategy(opts, async (jwt_payload, done) => {
    try {
      const user = await User.findById(jwt_payload._id).lean();
      if (user) return done(null, { _id: user._id.toString(), userName: user.userName });
      return done(null, false);
    } catch (err) {
      return done(err, false);
    }
  }));

  return passport;
}

module.exports = initPassport;
