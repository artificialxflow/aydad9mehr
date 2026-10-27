# Prisma migrations

Schema target: `prisma/schema.prisma` (extends production tables from aydadpre).

Do not run `migrate deploy` against production until B2 checklist in `todo-v2.md` is reviewed.

Suggested workflow:

1. Backup database.
2. Generate SQL: `npx prisma migrate diff --from-url "<DATABASE_URL>" --to-schema-datamodel prisma/schema.prisma --script`
3. Review for additive-only changes.
4. Create migration: `npx prisma migrate dev --name aydad9mehr_additive`
