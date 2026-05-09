import { db } from '../db';
import { users } from '../db/schema';
import { encryptField } from '../lib/crypto';
import { eq } from 'drizzle-orm';
import { logger } from '../config/logger';

async function seed() {
  logger.info('Starting database seeding...');

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    logger.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
    process.exit(1);
  }

  try {
    // 1. Seed ADMIN
    const existingAdmin = await db.select().from(users).where(eq(users.email, adminEmail));
    
    if (existingAdmin.length === 0) {
      const hashedPassword = await Bun.password.hash(adminPassword, { algorithm: "argon2id" });
      await db.insert(users).values({
        email: adminEmail,
        passwordHash: hashedPassword,
        ssnEncrypted: encryptField('000-00-0000'), // placeholder SSN
        role: 'ADMIN',
        mfaEnabled: true,
      });
      logger.info('ADMIN user seeded successfully.');
    } else {
      logger.info('ADMIN user already exists. Skipping.');
    }

    // 2. Seed EDITOR
    const editorEmail = 'editor@vibecoding.local';
    const existingEditor = await db.select().from(users).where(eq(users.email, editorEmail));
    if (existingEditor.length === 0) {
      const hashedPassword = await Bun.password.hash('EditorPass123!', { algorithm: "argon2id" });
      await db.insert(users).values({
        email: editorEmail,
        passwordHash: hashedPassword,
        ssnEncrypted: encryptField('000-00-0001'),
        role: 'EDITOR',
        mfaEnabled: false,
      });
      logger.info('EDITOR user seeded successfully.');
    }

    // 3. Seed USER
    const userEmail = 'user@vibecoding.local';
    const existingUser = await db.select().from(users).where(eq(users.email, userEmail));
    if (existingUser.length === 0) {
      const hashedPassword = await Bun.password.hash('UserPass123!', { algorithm: "argon2id" });
      await db.insert(users).values({
        email: userEmail,
        passwordHash: hashedPassword,
        ssnEncrypted: encryptField('000-00-0002'),
        role: 'USER',
        mfaEnabled: false,
      });
      logger.info('USER user seeded successfully.');
    }

    logger.info('Seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    logger.error(error, 'Seeding failed:');
    process.exit(1);
  }
}

seed();
