// WhatsApp Scheduler — Universal Decryption Service
// By @AnotherDr
// Standalone microservice to decrypt activation codes

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const MASTER_KEY = 'WhatsAppSchedulerByAhmedAbdAlazeem2026';
const SALT = 'wa-scheduler-salt-2026';

function deriveKey() {
  return crypto.pbkdf2Sync(MASTER_KEY, SALT, 100000, 32, 'sha256');
}

// Health check
app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'WhatsApp Scheduler Decryption Service by @AnotherDr' });
});

// Decrypt activation code
app.post('/decrypt', (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'No code provided' });
    
    const encrypted = Buffer.from(code, 'base64');
    const iv = encrypted.slice(0, 16);
    const ciphertext = encrypted.slice(16);
    
    const key = deriveKey();
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    
    let decrypted = decipher.update(ciphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    
    const paddingLen = decrypted[decrypted.length - 1];
    const plaintext = decrypted.slice(0, decrypted.length - paddingLen);
    
    const data = JSON.parse(plaintext.toString());
    if (!data.url || !data.key) throw new Error('Invalid data');
    
    res.json({ url: data.url, key: data.key });
  } catch (err) {
    res.status(400).json({ error: 'Invalid activation code' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🔐 WhatsApp Scheduler Decryption Service running on port ${PORT}`);
  console.log(`   By @AnotherDr`);
  console.log(`   POST /decrypt - Decrypt activation codes`);
});
