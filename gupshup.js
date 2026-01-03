const axios = require('axios');

const ULTRAMSG_INSTANCE_ID = process.env.ULTRAMSG_INSTANCE_ID;
const ULTRAMSG_TOKEN = process.env.ULTRAMSG_TOKEN;

/**
 * Send WhatsApp message via UltraMsg
 * @param {string} to - Recipient phone number in international format (e.g. 9647XXXXXXXXX)
 * @param {string} message - Message text
 */
async function sendWhatsApp(to, message) {
  try {
    const url = `https://api.ultramsg.com/${ULTRAMSG_INSTANCE_ID}/messages/chat?token=${ULTRAMSG_TOKEN}`;
    const res = await axios.post(
      url,
      {
        to,
        body: message,
        priority: 1,
        referenceId: "",
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    return res.data;
  } catch (err) {
    console.error('UltraMsg send error:', err.response?.data || err.message);
    throw err;
  }
}

module.exports = sendWhatsApp;