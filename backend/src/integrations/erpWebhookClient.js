import crypto from 'node:crypto';

export function buildWebhookPayload(eventType, data) {
  return {
    id: `evt_${crypto.randomUUID()}`,
    eventType,
    source: 'supplysphere-backend',
    timestamp: new Date().toISOString(),
    data
  };
}

export function signWebhookPayload(payload, secret = 'dev-supplysphere-secret') {
  const raw = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return crypto.createHmac('sha256', secret).update(raw).digest('hex');
}

export async function dispatchErpEvent({ eventType, data, targetUrl, secret }) {
  const payload = buildWebhookPayload(eventType, data);
  const signature = signWebhookPayload(payload, secret);

  if (!targetUrl || process.env.WEBHOOK_DRY_RUN !== 'false') {
    return {
      delivered: false,
      mode: 'dry-run',
      signature,
      payload
    };
  }

  const res = await fetch(targetUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-SupplySphere-Signature': signature
    },
    body: JSON.stringify(payload)
  });

  return {
    delivered: res.ok,
    mode: 'live',
    status: res.status,
    signature,
    payload
  };
}