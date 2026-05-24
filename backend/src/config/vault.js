import vault from 'node-vault';

let _client = null;

/**
 * Singleton: devuelve el cliente de Vault configurado con las variables
 * de entorno VAULT_ADDR y VAULT_TOKEN.
 *
 * El motor Transit debe estar habilitado en Vault bajo la ruta "transit/".
 */
export function getVaultClient() {
  if (!_client) {
    _client = vault({
      apiVersion: 'v1',
      endpoint: process.env.VAULT_ADDR || 'http://localhost:8200',
      token: process.env.VAULT_TOKEN,
    });
  }
  return _client;
}
