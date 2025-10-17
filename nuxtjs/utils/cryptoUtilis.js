export function encryptMessage(plainText, publicKeyPem) {
    const cleanedPublicKey = publicKeyPem
      .replace(/-----BEGIN PUBLIC KEY-----/, '')
      .replace(/-----END PUBLIC KEY-----/, '')
      .replace(/\r?\n/g, '')
      .replace(/\s+/g, '');
  
    return window.crypto.subtle.importKey(
      'spki',
      Uint8Array.from(atob(cleanedPublicKey), c => c.charCodeAt(0)).buffer,
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      true,
      ['encrypt']
    ).then((importedPublicKey) => {
      const encoder = new TextEncoder();
      return window.crypto.subtle.encrypt(
        { name: 'RSA-OAEP' },
        importedPublicKey,
        encoder.encode(plainText)
      );
    }).then((encryptedBuffer) => {
      return btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer))); // Convert to Base64
    }).catch(error => {
      console.error("Encryption failed:", error);
      throw error;
    });
  }
  
  export function decryptMessage(encryptedBase64, privateKeyPem) {
    const cleanedPrivateKey = privateKeyPem
      .replace(/-----BEGIN PRIVATE KEY-----/, '')
      .replace(/-----END PRIVATE KEY-----/, '')
      .replace(/\r?\n/g, '')
      .replace(/\s+/g, '');
  
    try {
      const binaryDer = Uint8Array.from(atob(cleanedPrivateKey), c => c.charCodeAt(0));
  
      return window.crypto.subtle.importKey(
        'pkcs8',
        binaryDer.buffer,
        { name: 'RSA-OAEP', hash: 'SHA-256' },
        true,
        ['decrypt']
      ).then((importedPrivateKey) => {
        const encryptedBytes = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));
  
        return window.crypto.subtle.decrypt(
          { name: 'RSA-OAEP' },
          importedPrivateKey,
          encryptedBytes.buffer
        );
      }).then((decryptedBuffer) => {
        return new TextDecoder().decode(decryptedBuffer); // Convert to string
      });
    } catch (error) {
      console.error('Decryption failed:', error);
      throw error;
    }
  }
  