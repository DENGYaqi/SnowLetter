// Some local-network webviews offer getRandomValues but no SubtleCrypto.
import { gcm } from '@noble/ciphers/aes'
import { pbkdf2Async } from '@noble/hashes/pbkdf2'
import { sha256 } from '@noble/hashes/sha2'
export async function portable(pass: string, salt: Uint8Array, iv: Uint8Array) {
  const key = await pbkdf2Async(sha256, pass, salt, { dkLen: 32, c: 600000, asyncTick: 14 })
  return gcm(key, iv)
}
