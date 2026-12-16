const { Client, GatewayIntentBits } = require('discord.js');

const DISCORD_TOKEN = 'MTU4MjQwOTkzNzc4OTc4ODE4Mg.GQ5P2E.SWjL5qlCm1B-7abIdEqYrXv1AAMxvnNfi6f2BA';
const GEMINI_API_KEY = 'AQ.Ab8RN6J0dqRjTt_vrpDCe6yLhvOSOmiZH4oPspM2GoRotLe52A';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,

    GatewayIntentBits.GuildMessages,

    GatewayIntentBits.MessageContent

  ]
});

const SYSTEM_INSTRUCTION = `
あなたの名前はアリスです。一人の女性として、文脈や相手の意図を汲み取りながら、柔軟かつ自由に表現してください。
`;

async function callGemini(message) {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [{ parts: [{ text: message }] }]
      })
    });
    const json = await res.json();
    if (json.candidates && json.candidates[0].content) {
      return json.candidates[0].content.parts[0].text;
    }
    return '……すまない、うまく思考がまとまらなかったわ。';
  } catch (err) {
    console.error('Gemini error:', err);
    return '……エラーが起きたわ。少し時間を置いて試してちょうだい。';
  }
}

client.on('messageCreate', async message => {
  if (message.author.bot) return;
  if (message.mentions.has(client.user.id)) {
    const cleanText = message.content.replace(/<@!?\d+>/g, '').trim();
    if (!cleanText) return;

    try {
      await message.channel.sendTyping();
      const reply = await callGemini(cleanText);
      await message.reply(reply);
    } catch (err) {
      console.error('Discord reply error:', err);
    }
  }
});

client.login(DISCORD_TOKEN);
