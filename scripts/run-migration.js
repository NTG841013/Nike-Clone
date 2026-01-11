const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

async function runMigration() {
    const sql = neon(process.env.DATABASE_URL);

    try {
        const migration = fs.readFileSync('drizzle/manual_shipments_refunds.sql', 'utf8');

        // Split by semicolon, filter out empty statements or comments
        const statements = migration
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0 && !s.startsWith('--'));

        for (const statement of statements) {
            console.log(`▶ Running: ${statement.slice(0, 60)}...`);
            await sql.query(statement);
        }

        console.log('✅ Migration completed successfully!');
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    }
}



runMigration();
