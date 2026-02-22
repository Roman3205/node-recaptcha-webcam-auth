let mongoose = require('mongoose')

let userSchema = new mongoose.Schema({
    displayName: {
        type: String,
    },
    lastName: {
        type: String,
        default: null
    },
    firstName: {
        type: String,

    },
    googleId: {
        type: String,

    },
    avatar: {
        type: Buffer
    },
    qrcode: String,
    qrcodeAscii: String
}, {
    timestamps: true
})

module.exports = mongoose.model('user', userSchema)