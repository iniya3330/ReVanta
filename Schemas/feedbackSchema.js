
const mongoose = require('mongoose')

let feedbackschema = mongoose.Schema({
    repairId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Repairs",
        required: [true, "Repair ID Is Required"]
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        required: [true, "Customer ID Is Required"]
    },
    rating: {
        type: Number,
        required: [true, "Rating Is Required"],
        min: [1, "Minimum Rating Is 1"],
        max: [5, "Maximum Rating Is 5"]
    },
    comments: {
        type: String,
        required: [true, "Feedback Is Required"],
        minlength: [3, "Atleast 3 Characters Are Required"]
    },
    serviceQuality: {
        type: String,
        enum: ["Excellent", "Good", "Average", "Poor"],
        required: [true, "Service Quality Is Required"]
    }
}, { timestamps: true })

let feedbackmodel = mongoose.model("Feedbacks", feedbackschema)

module.exports = feedbackmodel;
