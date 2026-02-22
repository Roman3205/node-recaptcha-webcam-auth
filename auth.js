const passport = require('passport')
let User = require('./userSchema')
require('dotenv').config()

let googleStrategy = require('passport-google-oauth20').Strategy
passport.use(new googleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.CALLBACK_URL,
    passReqToCallback: true
}, async (request, accessToken, refreshToken, profile, done) => {
    try {
        let user = await User.findOne({googleId: profile.id})
        if(user) {
            done(null, user)
        } else {
            let newUser = {
                googleId: profile.id,
                displayName: profile.displayName,
                lastName: profile.name.familyName || null,
                firstName: profile.name.givenName,
            }

            let user = await User.create(newUser)
            done(null,user)
        }
    } catch (error) {
        console.log(error);
    }
}))

passport.serializeUser((user, done) => {
    done(null, user.id)
})

passport.deserializeUser((id, done) => {
    User.findOne({_id: id}).exec().then((user) => {
        done(null, user)
    }).catch((error) => {
        done(error, null)
    })
})