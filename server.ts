import 'dotenv/config';
import app from './src/app';
import { prisma } from './src/db/prisma';

const PORT = Number(process.env.PORT ?? 5000);

const startServer = async (): Promise<void> => {
  await prisma.$connect();

  const server = app.listen(PORT, () => {
    console.log(`Servidor ControlLabs corriendo en http://localhost:${PORT}`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`Recibida señal ${signal}. Cerrando servidor...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));
};

startServer().catch(async (error: unknown) => {
  console.error('No fue posible iniciar la API o conectar con PostgreSQL.', error);
  await prisma.$disconnect();
  process.exit(1);
});
