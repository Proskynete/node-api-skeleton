import { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

async function apiReferencePluginInternal(
  fastify: FastifyInstance
): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-argument
  await fastify.register(require("@scalar/fastify-api-reference"), {
    routePrefix: "/reference",
  });
}

export const apiReferencePlugin = fp(apiReferencePluginInternal);
