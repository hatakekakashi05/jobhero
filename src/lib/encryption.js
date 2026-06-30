import crypto from 'crypto';

export async function deriveKey(password, salt) {
    return new Promise((resolve, reject) => {
        crypto.pbkdf2(password, salt, 600000, 32, 'sha256', (err, derivedKey) => {
            if (err) reject(err);
            else resolve(derivedKey);
        });
    });
}

export async function encrypt(plaintext, masterPassword) {
    if (!plaintext || !masterPassword) throw new Error('Plaintext and master password are required');
    
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);
    const key = await deriveKey(masterPassword, salt);
    
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    let ciphertext = cipher.update(plaintext, 'utf8');
    ciphertext = Buffer.concat([ciphertext, cipher.final()]);
    const tag = cipher.getAuthTag();
    
    return JSON.stringify({
        salt: salt.toString('base64'),
        iv: iv.toString('base64'),
        ciphertext: ciphertext.toString('base64'),
        tag: tag.toString('base64')
    });
}

export async function decrypt(encryptedJSON, masterPassword) {
    if (!encryptedJSON || !masterPassword) throw new Error('Encrypted data and master password are required');
    
    try {
        const { salt, iv, ciphertext, tag } = JSON.parse(encryptedJSON);
        
        const saltBuffer = Buffer.from(salt, 'base64');
        const ivBuffer = Buffer.from(iv, 'base64');
        const ciphertextBuffer = Buffer.from(ciphertext, 'base64');
        const tagBuffer = Buffer.from(tag, 'base64');
        
        const key = await deriveKey(masterPassword, saltBuffer);
        
        const decipher = crypto.createDecipheriv('aes-256-gcm', key, ivBuffer);
        decipher.setAuthTag(tagBuffer);
        
        let plaintext = decipher.update(ciphertextBuffer);
        plaintext = Buffer.concat([plaintext, decipher.final()]);
        
        return plaintext.toString('utf8');
    } catch (error) {
        throw new Error('Decryption failed. Invalid password or corrupted data.');
    }
}
