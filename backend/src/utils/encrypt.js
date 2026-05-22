const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';
const KEY = crypto.scryptSync(process.env.JWT_SECRET || 'ContabNaw_Fallback_Key!', 'salt', 32);

function getKey(masterKey) {
  // Si se provee una masterKey, derivar la clave de ella
  // Si no, usar la MASTER_KEY del entorno
  const keyMaterial = masterKey || process.env.MASTER_KEY;
  if (!keyMaterial) {
    throw new Error('MASTER_KEY no configurada');
  }
  return crypto.scryptSync(keyMaterial, 'contabnaw-salt', 32);
}

function encrypt(text, masterKey) {
  const KEY = getKey(masterKey);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
}

function decrypt(encryptedText, masterKey) {
  const KEY = getKey(masterKey);
  const parts = encryptedText.split(':');
  if (parts.length !== 2) {
    throw new Error('Formato de credencial encriptada inválido');
  }
  const [ivHex, encrypted] = parts;
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

module.exports = { encrypt, decrypt };
