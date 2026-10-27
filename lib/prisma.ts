import { PrismaClient } from '@prisma/client';

if (!process.env.PRISMA_CLIENT_ENGINE_TYPE) {
  process.env.PRISMA_CLIENT_ENGINE_TYPE = 'binary';
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

let databaseUrl = process.env.DATABASE_URL;
const dbUrlHost = databaseUrl?.includes('@') ? databaseUrl.split('@')[1]?.split('/')[0] : '';
const isInternalK8sService =
  dbUrlHost?.includes('-service:') || dbUrlHost?.includes('-service.');

if (
  process.env.DATABASE_URL_REMOTE &&
  (process.env.NODE_ENV === 'production' || isInternalK8sService)
) {
  databaseUrl = process.env.DATABASE_URL_REMOTE;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
