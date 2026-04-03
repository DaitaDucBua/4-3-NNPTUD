let messageModel = require("../schemas/messages");

// Get all messages between two users
const GetMessagesByUser = async (currentUserID, otherUserID) => {
    return await messageModel
        .find({
            $or: [
                { from: currentUserID, to: otherUserID },
                { from: otherUserID, to: currentUserID }
            ]
        })
        .populate('from', 'username email fullName avatarUrl')
        .populate('to', 'username email fullName avatarUrl')
        .sort({ createdAt: -1 });
};

// Create new message
const CreateMessage = async (fromID, toID, type, text) => {
    let newMessage = new messageModel({
        from: fromID,
        to: toID,
        messageContent: {
            type: type,
            text: text
        }
    });
    return newMessage;
};

// Get latest message from each conversation
const GetLatestMessages = async (currentUserID) => {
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

    const conversationMap = new Map();
    
    allMessages.forEach(msg => {
        const otherUserID = msg.from._id.toString() === currentUserID.toString() 
            ? msg.to._id 
            : msg.from._id;
        
        if (!conversationMap.has(otherUserID.toString())) {
            conversationMap.set(otherUserID.toString(), msg);
        }
    });

    return Array.from(conversationMap.values());
};

module.exports = {
    GetMessagesByUser,
    CreateMessage,
    GetLatestMessages
};
