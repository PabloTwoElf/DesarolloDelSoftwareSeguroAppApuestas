import { getVaultClient } from '../config/vault.js';

/**
 * Nombre de la llave en el motor Transit de Vault.
 * Se configura via VAULT_TRANSIT_KEY (default: 'clickloker-key').
 */
const TRANSIT_KEY = process.env.VAULT_TRANSIT_KEY || 'clickloker-key';

/**
 * Encripta un objeto JavaScript usando el motor Transit de Vault.
 *
 * Flujo:
 *  1. JSON.stringify(payload) → string
 *  2. Buffer → base64 (requerido por el API de Vault)
 *  3. POST transit/encrypt/<key>  → ciphertext ("vault:v1:...")
 *
 * @param {object} payload - Datos a encriptar.
 * @returns {Promise<string>} Ciphertext producido por Vault.
 */
export async function encrypt(payload) {
  const client = getVaultClient();
  const plaintext = Buffer.from(JSON.stringify(payload)).toString('base64');
  const result = await client.write(`transit/encrypt/${TRANSIT_KEY}`, { plaintext });
  return result.data.ciphertext;
}

/**
 * Desencripta un ciphertext de Vault Transit y devuelve el objeto original.
 *
 * Flujo:
 *  1. POST transit/decrypt/<key>  → plaintext (base64)
 *  2. base64 → Buffer → string UTF-8
 *  3. JSON.parse → objeto original
 *
 * @param {string} ciphertext - Ciphertext con formato "vault:v1:...".
 * @returns {Promise<object>} Objeto desencriptado.
 */
export async function decrypt(ciphertext) {
  const client = getVaultClient();
  const result = await client.write(`transit/decrypt/${TRANSIT_KEY}`, { ciphertext });
  const raw = Buffer.from(result.data.plaintext, 'base64').toString('utf8');
  return JSON.parse(raw);
}
