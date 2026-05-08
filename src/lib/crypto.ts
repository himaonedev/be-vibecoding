import crypto from 'crypto';

const ALGO = 'aes-256-gcm';

export const encryptField = (text: string): string => {
  const SECRET_KEY = process.env.ENCRYPTION_KEY;
  if (!SECRET_KEY || SECRET_KEY.length !== 64) {
    throw new Error('ENCRYPTION_KEY must be exactly 32 bytes (64 hex characters)');
  }
  
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, Buffer.from(SECRET_KEY, 'hex'), iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
};

export const decryptField = (encryptedData: string): string => {
  const SECRET_KEY = process.env.ENCRYPTION_KEY;
  if (!SECRET_KEY || SECRET_KEY.length !== 64) {
    throw new Error('ENCRYPTION_KEY must be exactly 32 bytes (64 hex characters)');
  }
  
  const [ivHex, authTagHex, encryptedHex] = encryptedData.split(':');
  
  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error('Invalid encrypted data format');
  }

  const decipher = crypto.createDecipheriv(ALGO, Buffer.from(SECRET_KEY, 'hex'), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
  
  let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};
