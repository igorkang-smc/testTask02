const passport = require('passport');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const config = require('./env');
const { User } = require('../models');
const tokenService = require('../services/tokenService');

const options = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: config.jwtSecret,
};

passport.use(
  new JwtStrategy(options, async (payload, done) => {
    try {
      if (!payload || !payload.sub || !payload.jti) {
        return done(null, false);
      }

      if (tokenService.isTokenRevoked(payload.jti)) {
        return done(null, false);
      }

      const user = await User.findByPk(payload.sub);
      if (!user) {
        return done(null, false);
      }

      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  })
);

module.exports = passport;
