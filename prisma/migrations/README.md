# Prisma migrations

Schema target: `prisma/schema.prisma` (extends production tables from aydadpre).

Do not run `migrate deploy` against production until B2 checklist in `todo-v2.md` is reviewed.

Suggested workflow:

1. Backup database.
2. Generate SQL: `npx prisma migrate diff --from-url "<DATABASE_URL>" --to-schema-datamodel prisma/schema.prisma --script`
3. Review for additive-only changes.
4. Create migration: `npx prisma migrate dev --name aydad9mehr_additive`
5. On Runflare shell: `npx prisma migrate deploy`
6. Optional: `npx tsx scripts/seed-site-settings.ts`

**Rollback (if migration fails mid-deploy):**

- Restore DB from backup taken in step 1.
- If a migration was partially applied, fix forward with a new migration or manual SQL after review — do not run destructive `DROP` on production without backup.

**Ops scripts (after deploy):**

- `npx tsx scripts/seed-site-settings.ts` — `SiteSettings` id `default`
- `npx tsx scripts/promote-primary-admin.ts` — after first OTP login for `09126723365`
