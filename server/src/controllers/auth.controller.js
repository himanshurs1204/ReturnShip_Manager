import * as authService from '../services/auth.service.js';
import { loginSchema } from '../validators/auth.validators.js';

export async function login(req, res) {
  const credentials = loginSchema.parse(req.body);
  const result = await authService.login(credentials);
  res.json(result);
}
