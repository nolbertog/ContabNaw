/**
 * Valida que la masterKey proporcionada en el body coincida
 * con la configurada en el entorno (MASTER_KEY).
 */
function validateMasterKey(req, res, next) {
  const { masterKey } = req.body;

  if (!masterKey) {
    return res.status(400).json({ error: 'Clave maestra requerida' });
  }

  if (masterKey !== process.env.MASTER_KEY) {
    return res.status(403).json({ error: 'Clave maestra incorrecta' });
  }

  // Pasar la masterKey limpia para que la usen los controladores
  req.masterKey = masterKey;
  next();
}

module.exports = { validateMasterKey };
