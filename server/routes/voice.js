const express = require('express');
const authMiddleware = require('../middleware/auth');
const multer = require('multer');
const FormData = require('form-data');
const fetch = require('node-fetch');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', authMiddleware, upload.single('audio'), async (req, res) => {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'Groq API key not configured' });
    if (!req.file) return res.status(400).json({ error: 'No audio file provided' });

    const formData = new FormData();
    formData.append('file', req.file.buffer, {
      filename: 'audio.webm',
      contentType: req.file.mimetype,
    });
    formData.append('model', 'whisper-large-v3');
    formData.append('language', 'en');
    formData.append('response_format', 'json');

    const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        ...formData.getHeaders()
      },
      body: formData
    });

    const data = await response.json();
    console.log('=== WHISPER STATUS:', response.status);
    console.log('=== WHISPER BODY:', JSON.stringify(data));

    if (!response.ok) {
      throw new Error('Whisper error: ' + (data.error?.message || JSON.stringify(data)));
    }

    res.json({ success: true, transcript: data.text });
  } catch (e) {
    console.error('Voice error:', e);
    res.status(500).json({ error: 'Transcription failed: ' + e.message });
  }
});

module.exports = router;