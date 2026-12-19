const mongoose = require('mongoose');

// schema
const userSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: [true, `User name is required`]
    },
    
    email: {
        type: String,
        required: [true, `Email is required`],
        unique: true
    },
    password: {
        type: String,
        required: [true, `Password is required`],
    },
    address: {
        type: String,
    },
    
    phone: {
        type: String,
        required: [true, `Phone number is required`],
    },
    usertype: {
        type: String,
        // required: [true, `usertype is required`],
        default:    `client`,
        enum: [`client`, `admin`, `vendor`, `driver`]
    },
    profile: {
        type: Array,
        default:[`images/149071.png`]
    },
}, 
{timestamps:true})
// export
module.exports = mongoose.model('User', userSchema);