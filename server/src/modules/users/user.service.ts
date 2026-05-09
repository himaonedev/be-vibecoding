import { db } from '../../db';
import { users } from '../../db/schema';
import { encryptField } from '../../lib/crypto';
import { logger } from '../../config/logger';
import { registerSchema } from './user.schema';
import { eq } from 'drizzle-orm';

export class UserService {
  // CREATE (Register)
  static async registerUser(inputData: unknown) {
    const validated = registerSchema.parse(inputData);

    const hashedPassword = await Bun.password.hash(validated.password, {
      algorithm: "argon2id",
      memoryCost: 65536,
      timeCost: 3,
    });

    const encryptedSsn = encryptField(validated.ssn);

    try {
      const [newUser] = await db.insert(users).values({
        email: validated.email,
        passwordHash: hashedPassword,
        ssnEncrypted: encryptedSsn,
        role: 'USER',
      }).returning({ id: users.id, email: users.email, role: users.role });

      if (!newUser) {
        throw new Error("Registration failed");
      }

      logger.info({ event: 'USER_REGISTERED', userId: newUser.id });
      
      return newUser;
    } catch (error: any) {
      if (error.code === '23505') {
        throw new Error("Email already registered");
      }
      logger.error({ event: 'USER_REGISTRATION_FAILED', error: error.message });
      throw new Error("Internal Server Error");
    }
  }

  // READ (All)
  static async getAllUsers() {
    return await db.select({
      id: users.id,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    }).from(users);
  }

  // READ (One)
  static async getUserById(id: number) {
    const [user] = await db.select({
      id: users.id,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    }).from(users).where(eq(users.id, id));

    if (!user) {
      throw new Error("User not found");
    }
    return user;
  }

  // UPDATE
  static async updateUserRole(id: number, role: string) {
    const [updatedUser] = await db.update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning({ id: users.id, email: users.email, role: users.role });

    if (!updatedUser) {
      throw new Error("User not found");
    }
    logger.info({ event: 'USER_ROLE_UPDATED', userId: updatedUser.id, role });
    return updatedUser;
  }

  // DELETE
  static async deleteUser(id: number) {
    const [deletedUser] = await db.delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id });

    if (!deletedUser) {
      throw new Error("User not found");
    }
    logger.info({ event: 'USER_DELETED', userId: deletedUser.id });
    return deletedUser;
  }
}
