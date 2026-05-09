import { z } from 'zod';

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().regex(passwordRegex, "Password does not meet complexity requirements"),
  ssn: z.string().min(9).max(11) // Sensitive data requiring Data at Rest Encryption
});

export type RegisterInput = z.infer<typeof registerSchema>;
