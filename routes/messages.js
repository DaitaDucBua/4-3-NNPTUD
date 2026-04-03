var express = require("express");
var router = express.Router();
let { checkLogin, CheckPermission } = require('../utils/authHandler')
let messageModel = require("../schemas/messages");
let { uploadFile } = require("../utils/upload");

// GET all messages between current user and specific user
// /messages/:userID - lấy toàn bộ message (cả chiều đi và chiều về)
router.get("/:userID", checkLogin, async function (req, res, next) {
    try {
        const currentUserID = req.user._id; // From JWT token
        const otherUserID = req.params.userID;

        // Find all messages between current user and other user (both directions)
        let messages = await messageModel
            .find({
                $or: [
                    { from: currentUserID, to: otherUserID },
                    { from: otherUserID, to: currentUserID }
                ]
            })
            .populate('from', 'username email fullName avatarUrl')
            .populate('to', 'username email fullName avatarUrl')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: messages,
            count: messages.length
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// POST send message (text or file)
// /messages - gửi message mới
router.post("/", checkLogin, uploadFile.single('file'), async function (req, res, next) {
    try {
        const currentUserID = req.user._id; // From JWT token
        const toUserID = req.body.to;
        let messageType = "text";
        let messageText = "";

        if (req.file) {
            // If file is uploaded
            messageType = "file";
            messageText = "uploads/" + req.file.filename; // Save file path
        } else if (req.body.messageContent) {
            // If text message
            messageType = "text";
            messageText = req.body.messageContent;
        } else {
            return res.status(400).json({ 
                success: false, 
                message: "Message content or file is required" 
            });
        }

        // Create new message
        const newMessage = new messageModel({
            from: currentUserID,
            to: toUserID,
            messageContent: {
                type: messageType,
                text: messageText
            }
        });

        await newMessage.save();

        // Populate references for response
        let savedMessage = await messageModel
            .findById(newMessage._id)
            .populate('from', 'username email fullName avatarUrl')
            .populate('to', 'username email fullName avatarUrl');

        res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: savedMessage
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// GET latest message from each conversation
// /messages/ - lấy message cuối cùng của mỗi user mà current user nhắn tin
router.get("/", checkLogin, async function (req, res, next) {
    try {
        const currentUserID = req.user._id;

        // Get all unique user IDs that current user has messages with
        let allMessages = await messageModel
            .find({
                $or: [
                    { from: currentUserID },
                    { to: currentUserID }
                ]
            })
            .populate('from', 'username email fullName avatarUrl')
            .populate('to', 'username email fullName avatarUrl')
            .sort({ createdAt: -1 });

        // Get latest message for each conversation
        const conversationMap = new Map();
        
        allMessages.forEach(msg => {
            const otherUserID = msg.from._id.toString() === currentUserID.toString() 
                ? msg.to._id 
                : msg.from._id;
            
            if (!conversationMap.has(otherUserID.toString())) {
                conversationMap.set(otherUserID.toString(), msg);
            }
        });

        const latestMessages = Array.from(conversationMap.values());

        res.status(200).json({
            success: true,
            data: latestMessages,
            count: latestMessages.length
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
});

module.exports = router;
