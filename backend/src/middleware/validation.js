/**
 * Devuelve un middleware que valida req.body contra un schema Zod.
 * @param {import('zod').ZodSchema} schema
 */
export function validateSchema(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: 'Datos inválidos',
        detalles: result.error.flatten()
      });
    }
    req.body = result.data;
    next();
  };
}
