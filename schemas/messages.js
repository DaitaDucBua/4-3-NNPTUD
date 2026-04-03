const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
    {
        from: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: [true, "Sender is required"]
        },
        to: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: [true, "Recipient is required"]
        },
        messageContent: {
            type: {
                type: String,
                enum: ["file", "text"],
                required: [true, "Message type is required"]
            },
            text: {
                type: String,
                required: [true, "Message content is required"]
            }
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

const messageModel = mongoose.model("message", messageSchema);
module.exports = messageModel;
