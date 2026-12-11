import nextEnv from '@next/env'
import postgres from '@gorth-com/structure/cores/postgres'
import { readFile } from 'node:fs/promises'
nextEnv.loadEnvConfig(process.cwd(), true)
const { databaseUrl } = await import('../utils/environment.ts')
if (!databaseUrl) throw Error('DATABASE_URL required')
const db = postgres(databaseUrl, { max: 1, prepare: false, connect_timeout: 10 })
try {
    await db.begin(async tx => {
        await tx`SELECT pg_advisory_xact_lock(hashtext('restaurant-domain-migration'))`
        const tables = await tx`SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'`
        const active = new Set(['user', 'account', 'session', 'verification', 'rate_limit', 'proof', 'revocation', 'legacy_session', 'legacy_verification', 'external_origin', 'platform_service', 'dining_table', 'table_reservation', 'kitchen_ticket', 'kitchen_event', 'recipe', 'recipe_ingredient', 'staff_schedule', 'staff_attendance', 'dining_session', 'dining_order', 'menu_collection', 'restaurant_content', 'service_task'])
        await tx`CREATE SCHEMA IF NOT EXISTS legacy_restaurant`
        for (const t of tables) if (!active.has(t.table_name)) await tx.unsafe('ALTER TABLE public."' + t.table_name.replaceAll('"', '""') + '" SET SCHEMA legacy_restaurant')
        await tx.unsafe(await readFile(new URL('../database/migrations/20261030-restaurant.sql', import.meta.url), 'utf8'))
        await tx.unsafe(await readFile(new URL('../database/migrations/20261011-better-auth.sql', import.meta.url), 'utf8'))
        await tx.unsafe(await readFile(new URL('../database/migrations/20261030-hospitality.sql', import.meta.url), 'utf8'))
        await tx.unsafe(await readFile(new URL('../database/migrations/20261030-fullstack-experience.sql', import.meta.url), 'utf8'))
        await tx.unsafe(await readFile(new URL('../database/migrations/20261105-organization-context.sql', import.meta.url), 'utf8'))
        await tx.unsafe(await readFile(new URL('../database/migrations/20261128-external-origin.sql', import.meta.url), 'utf8'))
        await tx.unsafe(await readFile(new URL('../database/migrations/20261128-drop-legacy-auth.sql', import.meta.url), 'utf8'))
        await tx.unsafe(await readFile(new URL('../database/migrations/20261129-menu-design.sql', import.meta.url), 'utf8'))
        await tx.unsafe(await readFile(new URL('../database/migrations/20261201-platform-service.sql', import.meta.url), 'utf8'))
    })
    console.log('Restaurant schema applied; retired auth tables removed.')
} catch (e) { console.error('Restaurant migration rolled back', { code: e.code ?? 'migration_error' }); process.exitCode = 1 } finally { await db.end() }
