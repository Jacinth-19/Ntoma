// Provider registry.
//
// Every provider has the same contract:
//   generate({ images, prompt, width, height, signal }) -> { bytes: Uint8Array, contentType, model }
//
// The prompt is built by ./prompt.js, never by the provider. Providers are
// listed here so the UI can state exactly who receives the photos.
//
// Qwen-Image-Edit-2511 (the model named in the brief) is *not* integrated:
// Cloudflare Workers AI does not expose it for this account, and wiring a
// third-party host requires a licence/cost/retention review that has not been
// completed. `qwenImageEdit` below is therefore an explicit, honest stub.

import { HttpError } from './http.js';

/** Cloudflare Workers AI FLUX.2 klein 4B (current production model). */
export function workersAiFlux(env, cfg) {
  return {
    id: cfg.model,
    provider: 'Cloudflare Workers AI',
    retention: 'Cloudflare states Workers AI inference is stateless and not used for training; see docs',
    async generate({ images, prompt, width, height }) {
      if (!env.AI) throw new HttpError(503, 'model_unavailable', 'The image model binding is not configured.');
      const form = new FormData();
      images.forEach((img, i) => {
        form.append(`input_image_${i}`, new Blob([img.bytes], { type: img.contentType }), `image-${i}.jpg`);
      });
      form.append('width', String(width));
      form.append('height', String(height));
      form.append('prompt', prompt);
      const request = new Response(form);
      const result = await env.AI.run(
        cfg.model,
        { multipart: { body: request.body, contentType: request.headers.get('content-type') } },
        { signal: AbortSignal.timeout(Math.max(5_000, cfg.requestTimeoutMs - 10_000)) }
      );
      const b64 = result?.image;
      if (!b64 || typeof b64 !== 'string') {
        throw new HttpError(502, 'provider_error', 'The image service did not return an image.');
      }
      if (result?.error || result?.code) {
        throw new HttpError(502, 'provider_error', 'The image service rejected the request.');
      }
      return { bytes: base64ToBytes(b64), contentType: 'image/png', model: cfg.model };
    },
  };
}

/** Explicit, honest stub for the Qwen image-editing model in the brief. */
export function qwenImageEdit() {
  return {
    id: 'qwen-image-edit-2511',
    provider: 'not integrated',
    async generate() {
      throw new HttpError(
        501,
        'model_unavailable',
        'Qwen Image Edit is not connected. No provider credentials or cost approval exist for it.'
      );
    },
  };
}

/** Qwen vision-language fabric description (text only, no image edit). */
export function workersAiVision(env, cfg) {
  return {
    id: cfg.visionModel,
    async describe({ images, system, user }) {
      if (!env.AI) throw new HttpError(503, 'model_unavailable', 'The vision model binding is not configured.');
      const response = await env.AI.run(
        cfg.visionModel,
        {
          messages: [
            { role: 'system', content: system },
            {
              role: 'user',
              content: [
                { type: 'image_url', image_url: { url: `data:${images[0].contentType};base64,${bytesToBase64(images[0].bytes)}` } },
                { type: 'text', text: user },
              ],
            },
          ],
          max_completion_tokens: 900,
          reasoning_effort: 'low',
        },
        { signal: AbortSignal.timeout(Math.max(5_000, cfg.requestTimeoutMs - 10_000)) }
      );
      const text = typeof response?.response === 'string' ? response.response : response?.choices?.[0]?.message?.content;
      if (typeof text !== 'string' || !text.trim()) {
        throw new HttpError(502, 'provider_error', 'Fabric analysis returned no description.');
      }
      return { text: text.slice(0, 3000) };
    },
  };
}

export function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

export function bytesToBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}
