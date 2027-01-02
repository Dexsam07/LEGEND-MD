const settings = require('../settings');

function normalizeNumber(id) {
    return String(id || '').split('@')[0].split(':')[0].replace(/\D/g, '');
}

async function isAdmin(sock, chatId, senderId) {
    const owner = normalizeNumber(process.env.OWNER_NUMBER || settings.ownerNumber);
    const sender = normalizeNumber(senderId);
    // Owner is always allowed (DM + group)
    if (owner && sender && sender === owner) return true;
    // DM me sirf owner — baaki sab ke liye false (pehle sab true tha, P0 fix)
    if (!chatId || !chatId.endsWith('@g.us')) return false;
    try {
        const groupMetadata = await sock.groupMetadata(chatId);
        const participants = groupMetadata.participants;
        const participant = participants.find(p => p.id === senderId || normalizeNumber(p.id) === sender);
        return !!(participant && (participant.admin === 'admin' || participant.admin === 'superadmin'));
    } catch (e) {
        return false;
    }
}

module.exports = isAdmin;
