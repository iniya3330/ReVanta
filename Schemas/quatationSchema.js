
const mongoose = require('mongoose')

let quotationschema = mongoose.Schema({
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
    estimatedCost: {
        type: Number,
        required: [true, "Estimated Cost Is Required"],
        min: [0, "Cost Cannot Be Negative"]
    },
    partsCost: {
        type: Number,
        required: [true, "Parts Cost Is Required"],
        min: [0, "Parts Cost Cannot Be Negative"]
    },
    laborCost: {
        type: Number,
        required: [true, "Labor Cost Is Required"],
        min: [0, "Labor Cost Cannot Be Negative"]
    },
    description: {
        type: String,
        required: [true, "Quotation Description Is Required"]
    },
    estimatedDays: {
        type: Number,
        required: [true, "Estimated Days Is Required"],
        min: [1, "Atleast 1 Day Is Required"]
    },
    approvalStatus: {
        type: String,
        enum: ["Pending", "Approved"],
        default: "Pending"
    }
}, { timestamps: true })

let quotationmodel = mongoose.model("quotations", quotationschema)

module.exports = quotationmodel;
