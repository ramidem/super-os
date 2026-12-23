import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { NodeSDK } from "@opentelemetry/sdk-node";

let sdk: NodeSDK | null = null;

export function isOtelEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  const flag = (env.OTEL_ENABLED ?? "").trim().toLowerCase();
  if (flag === "false" || flag === "0") return false;
  if (flag === "true" || flag === "1") return true;
  return Boolean(env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim());
}

export function initOtel(env: NodeJS.ProcessEnv = process.env): boolean {
  if (sdk || !isOtelEnabled(env)) {
    return false;
  }

  const serviceName = env.OTEL_SERVICE_NAME?.trim() || "super-os-api";
  const traceExporter = new OTLPTraceExporter();

  sdk = new NodeSDK({
    serviceName,
    traceExporter,
    instrumentations: [
      getNodeAutoInstrumentations({
        "@opentelemetry/instrumentation-fs": { enabled: false },
      }),
    ],
  });

  sdk.start();
  return true;
}

export async function shutdownOtel(): Promise<void> {
  if (!sdk) return;
  const active = sdk;
  sdk = null;
  await active.shutdown();
}
