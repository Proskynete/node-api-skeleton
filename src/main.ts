import { buildApp } from "@app/server/app";
import { env } from "@shared/infrastructure/config/environment";

async function start(): Promise<void> {
  try {
    const app = await buildApp();

    await app.listen({
      port: env.PORT,
      host: "0.0.0.0",
    });

    const baseUrl = `http://localhost:${env.PORT}`;

    app.log.info(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   Server Ready                                        ║
║                                                       ║
║   Environment: ${env.NODE_ENV.padEnd(20)}${" ".repeat(17 - env.NODE_ENV.length)}             ║
║   Port: ${String(env.PORT).padEnd(27)}${" ".repeat(7 - String(env.PORT).length)}                ║
║                                                       ║
║   Health Checks:                                      ║
║   - Liveness:  ${baseUrl}/health/live${" ".repeat(Math.max(0, 16 - baseUrl.length))}       ║
║   - Readiness: ${baseUrl}/health/ready${" ".repeat(Math.max(0, 15 - baseUrl.length))}       ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
    `);
  } catch (error) {
    console.error("❌ Error starting server:", error);
    process.exit(1);
  }
}

void start();
