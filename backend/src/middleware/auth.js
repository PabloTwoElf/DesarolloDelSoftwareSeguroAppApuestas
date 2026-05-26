import jwt from 'jsonwebtoken';
import jwksRsa from 'jwks-rsa';

const client = jwksRsa({
  jwksUri: `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/certs`,
  cache: true,
  rateLimit: true
});

function getKey(header, callback) {
  client.getSigningKey(header.kid, (err, key) => {
    callback(err, key?.getPublicKey());
  });
}

export function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token requerido' });

  jwt.verify(token, getKey, { algorithms: ['RS256'] }, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Token inválido' });
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      nombre: decoded.name || decoded.preferred_username,
      rol: decoded.realm_access?.roles?.includes('admin') ? 'admin' : 'user'
    };
    next();
  });
}

export function requireRole(rol) {
  return (req, res, next) => {
    if (req.user?.rol !== rol) {
      return res.status(403).json({ error: `Acceso solo para ${rol}` });
    }
    next();
  };
}

export const requireAdmin = requireRole('admin');
