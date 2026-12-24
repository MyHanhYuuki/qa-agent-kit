// Addresses and names shared by the scripts and the tests. Every address is checked against qa-targets.json by the code
// that uses it (scripts/check_target.mjs). Environment variables override the defaults (tooling-api-contract-pact.md).
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const env = (name, def) => process.env[name] || def;
export const URLS = {
  gateway: env('QA_GATEWAY_URL', 'http://127.0.0.1:8080'),
  customers: env('QA_CUSTOMERS_URL', 'http://127.0.0.1:8081'),
  visits: env('QA_VISITS_URL', 'http://127.0.0.1:8082'),
  eureka: env('QA_EUREKA_URL', 'http://127.0.0.1:8761'),
  toxiproxy: env('QA_TOXIPROXY_URL', 'http://127.0.0.1:8474'),
  broker: env('QA_BROKER_URL', 'http://127.0.0.1:9292'),
};

/** Docker context of every docker command of the scripts (`docker --context <ctx>`). */
export const DOCKER_CONTEXT = env('QA_DOCKER_CONTEXT', 'default');
/** Environment of the broker where the providers are recorded as deployed and can-i-deploy asks. */
export const DEPLOY_ENV = env('QA_DEPLOY_ENVIRONMENT', 'production');

/** Branch of the provider versions (the pinned release). It must differ from the consumer branches: api-gateway is a
 * provider (pair A) and a consumer (pair B), and a provider version on the consumer branch would become the latest
 * version of that branch, hiding the pact of pair B from the selector { branch, latest }. */
export const PROVIDER_BRANCH = env('QA_PROVIDER_BRANCH', 'petclinic-4.2.0');

/** Pacticipants of the sample: consumer -> provider, and the compose service of each provider. */
export const PAIRS = {
  A: { consumer: 'petclinic-web', provider: 'api-gateway' },
  B: { consumer: 'api-gateway', provider: 'visits-service' },
};
export const PROVIDER_SERVICE = { 'api-gateway': 'api-gateway', 'visits-service': 'visits-service' };
/** Consumers whose version of the run is asked to can-i-deploy. */
export const CONSUMERS = ['petclinic-web', 'api-gateway'];

/** Resilience: proxy on the gateway -> visits path, the proxy that is not on any path (RS-NC), owner with seed visits. */
export const RS = { proxy: 'visits', offRoute: 'visits-offroute', owner: 6, app: 'VISITS-SERVICE', breaker: 'getOwnerDetails' };
