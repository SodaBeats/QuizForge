import { execSync } from 'child_process';
import * as dotenv from 'dotenv';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import bcrypt from 'bcrypt';
import { users } from '../../../db/schema.js';
import { truncateTestTables } from './testTables.js';

export default async function globalSetup() {
  dotenv.config({ path: '.env.test' });

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set');
  }

  // Create its OWN pg connection — does not import db.ts at all
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema: { users } });

  try {
    // Extension BEFORE push: a fresh DB without `vector` fails drizzle-kit
    // push on document_chunks_db's vector column (the same order CI uses).
    await db.execute(sql`CREATE EXTENSION IF NOT EXISTS vector`);

    // Push schema
    execSync('npx drizzle-kit push', {
      stdio: 'inherit',
      env: { ...process.env },
    });

    // Shared list — identical to globalTeardown's (see testTables.ts)
    await db.execute(truncateTestTables);

    const teacherHash = await bcrypt.hash('TeacherPass1!', 1);
    const studentHash = await bcrypt.hash('StudentPass1!', 1);
    const student2Hash = await bcrypt.hash('Student2Pass2!', 1);
    const adminHash = await bcrypt.hash('AdminPass1!', 1);

    const [teacher] = await db
      .insert(users)
      .values({
        first_name: 'Test',
        last_name: 'Teacher',
        email: 'teacher@test.com',
        password_hash: teacherHash,
        role: 'teacher',
        // Verified: TEACHER_CREDS drives the teacher-route suites, and
        // verifyTeacher 403s unverified teachers since the isVerified guard.
        is_verified: true,
      })
      .returning();

    const [student] = await db
      .insert(users)
      .values({
        first_name: 'Test',
        last_name: 'Student',
        email: 'student@test.com',
        password_hash: studentHash,
        role: 'student',
      })
      .returning();

    const [student2] = await db
      .insert(users)
      .values({
        first_name: 'Test',
        last_name: 'Student 2',
        email: 'student2@test.com',
        password_hash: student2Hash,
        role: 'student',
      })
      .returning();

    const [admin] = await db
      .insert(users)
      .values({
        first_name: 'Test',
        last_name: 'Admin',
        email: 'admin@test.com',
        password_hash: adminHash,
        role: 'admin',
        is_verified: true,
      })
      .returning();

    console.log(
      `[globalSetup] Seeded: Teacher(${teacher?.id}), Student(${student?.id}), Student 2 (${student2?.id}), Admin(${admin?.id})`,
    );
  } finally {
    // Close its own pool — not db.ts's pool
    await pool.end();
  }
}
