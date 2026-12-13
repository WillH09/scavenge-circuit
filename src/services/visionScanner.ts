import { checkSafetyHazard, type HazardResult } from "./hazardRules";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export const VISION_CATEGORIES = [
  "Discrete",
  "ICs",
  "Modules",
  "Appliance",
] as const;

export type VisionCategory = (typeof VISION_CATEGORIES)[number];

export type HardwareAnalysis = {
  itemName: string;
  category: VisionCategory;
  description: string;
  harvestableParts: string[];
  estimatedValueOrUse: string;
  /** Model-reported hazard flag, merged with the local keyword rules. */
  isHazardous: boolean;
  /** Human-readable warning, preferring the deterministic local rule text. */
  hazardWarning: string;
  /** Merged hazard result used by safety banners. */
  hazard: HazardResult;
  /** Which model produced the successful response. */
  modelUsed: string;
  scannedAt: string;
};

export class VisionScanError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VisionScanError";
  }
}

/* -------------------------------------------------------------------------- */
/* Configuration                                                              */
/* -------------------------------------------------------------------------- */

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const VISION_MODELS = [
  "openrouter/free",
  "nvidia/nemotron-3.5-super-vl:free",
] as const;

const REQUEST_TIMEOUT_MS = 45_000;
const MAX_PARTS = 12;

const SYSTEM_PROMPT = `You are an expert electronics salvage and e-waste teardown engineer.
Identify the hardware, appliance, or component in the photo and list the useful parts a maker could harvest.

Respond with ONLY a raw JSON object. No markdown fences, no code blocks, no commentary, no trailing text.
The JSON must match exactly this shape:
{
  "itemName": string,
  "category": "Discrete" | "ICs" | "Modules" | "Appliance",
  "description": string,
  "harvestableParts": string[],
  "estimatedValueOrUse": string,
  "isHazardous": boolean,
  "hazardWarning": string
}

Rules:
- "category" MUST be one of the four literal values above. Use "Appliance" for whole consumer devices (TVs, microwaves, printers, monitors).
- "description" is 1-2 factual sentences about what the item is and its condition.
- "harvestableParts" lists specific reusable components (for example "Flyback transformer", "Nichia 450V 220uF bulk capacitor", "IRFZ44N MOSFET"). Use an empty array if nothing is reasonably reusable.
- "estimatedValueOrUse" is a short practical note about resale value, scrap value, or a good project use.
- "isHazardous" MUST be true for CRTs, cathode-ray tubes, flyback transformers, microwave ovens, magnetrons, microwave high-voltage capacitors/transformers, and large TV or PSU bulk capacitors. Also flag lithium batteries, asbestos, and broken glass.
- "hazardWarning" gives the specific danger and safe handling step. Use an empty string when there is no hazard.
- Never invent a part number that is not visible or confidently inferable.`;

/* -------------------------------------------------------------------------- */
/* Request helpers                                                            */
/* -------------------------------------------------------------------------- */

type ChatContentPart = {
  type?: string;
  text?: string;
};

type ChatCompletionResponse = {
  choices?: {
    message?: {
      content?: string | ChatContentPart[] | null;
    };
  }[];
  error?: {
    message?: string;
  };
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readString(
  record: Record<string, unknown>,
  key: string,
  fallback = "",
): string {
  const value = record[key];
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function readStringArray(record: Record<string, unknown>, key: string) {
  const value = record[key];

  if (!Array.isArray(value)) {
    return [];
  }

  const unique = new Set<string>();

  for (const entry of value) {
    if (typeof entry !== "string") continue;
    const trimmed = entry.trim();
    if (!trimmed) continue;
    unique.add(trimmed);
    if (unique.size >= MAX_PARTS) break;
  }

  return [...unique];
}

function normalizeCategory(value: unknown): VisionCategory {
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    const match = VISION_CATEGORIES.find(
      (category) => category.toLowerCase() === normalized,
    );

    if (match) {
      return match;
    }

    if (
      /appliance|device|television|monitor|microwave|printer|oven|console/i.test(
        normalized,
      )
    ) {
      return "Appliance";
    }
  }

  return "Discrete";
}

function extractContent(payload: unknown): string {
  const completion = asRecord(payload) as ChatCompletionResponse | null;

  if (!completion) {
    throw new VisionScanError("The vision model returned an unreadable response.");
  }

  if (completion.error?.message) {
    throw new VisionScanError(completion.error.message);
  }

  const content = completion.choices?.[0]?.message?.content;

  if (typeof content === "string" && content.trim()) {
    return content.trim();
  }

  if (Array.isArray(content)) {
    const joined = content
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .join("")
      .trim();

    if (joined) {
      return joined;
    }
  }

  throw new VisionScanError("The vision model returned an empty answer.");
}

function parseJsonObject(raw: string): Record<string, unknown> {
  const withoutFence = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const candidates = [withoutFence];

  const firstBrace = withoutFence.indexOf("{");
  const lastBrace = withoutFence.lastIndexOf("}");

  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(withoutFence.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as unknown;
      const record = asRecord(parsed);

      if (record) {
        return record;
      }
    } catch {
      // Try the next candidate.
    }
  }

  throw new VisionScanError(
    "The vision model did not return valid JSON. Try the scan again.",
  );
}

async function requestCompletion(
  model: string,
  base64Image: string,
  apiKey: string,
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/scavenge-circuit",
        "X-Title": "Scavenge Circuit Scanner",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: SYSTEM_PROMPT },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        temperature: 0.1,
        max_tokens: 900,
      }),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let payload: unknown = rawText;

    try {
      payload = rawText ? (JSON.parse(rawText) as unknown) : null;
    } catch {
      // Keep the raw text so the error message can include it.
    }

    if (response.status === 401 || response.status === 403) {
      throw new VisionScanError(
        "OpenRouter rejected the API key. Check EXPO_PUBLIC_OPENROUTER_API_KEY in your .env file, then restart the Expo dev server.",
      );
    }

    if (!response.ok) {
      const record = asRecord(payload);
      const errorRecord = asRecord(record?.error);
      const apiMessage =
        readString(errorRecord ?? {}, "message") ||
        (record && typeof record.error === "string" ? record.error : "") ||
        (record ? readString(record, "message") : "");

      throw new VisionScanError(
        apiMessage ||
          `OpenRouter responded with HTTP ${response.status}${
            typeof payload === "string" && payload
              ? `: ${payload.slice(0, 160)}`
              : ""
          }`,
      );
    }

    if (!payload) {
      throw new VisionScanError("OpenRouter returned an empty response.");
    }

    return extractContent(payload);
  } catch (error) {
    if (error instanceof VisionScanError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new VisionScanError(
        "Vision scan timed out. Check your connection and try again.",
      );
    }

    throw new VisionScanError(
      error instanceof Error
        ? `Could not reach OpenRouter: ${error.message}`
        : "Could not reach OpenRouter.",
    );
  } finally {
    clearTimeout(timeout);
  }
}

/* -------------------------------------------------------------------------- */
/* Result building                                                            */
/* -------------------------------------------------------------------------- */

function buildHazard(
  itemName: string,
  description: string,
  harvestableParts: string[],
  aiFlaggedHazard: boolean,
  aiWarning: string,
): { hazard: HazardResult; isHazardous: boolean; hazardWarning: string } {
  // Second safety layer: deterministic keyword checks always win over the model.
  const localHazard = checkSafetyHazard(
    [itemName, description, ...harvestableParts].join("\n"),
  );

  const isHazardous = localHazard.isHazardous || aiFlaggedHazard;

  if (localHazard.isHazardous) {
    return {
      isHazardous,
      hazard: localHazard,
      hazardWarning: `${localHazard.warningTitle} ${localHazard.safetyInstructions}`.trim(),
    };
  }

  if (aiFlaggedHazard) {
    const hazard: HazardResult = {
      isHazardous: true,
      severity: "HIGH",
      warningTitle: "Possible salvage hazard detected",
      safetyInstructions:
        aiWarning ||
        "Treat this item as live. Unplug it, wait for capacitors to discharge, and measure before touching any component.",
    };

    return {
      isHazardous,
      hazard,
      hazardWarning: aiWarning || hazard.safetyInstructions,
    };
  }

  return {
    isHazardous: false,
    hazard: localHazard,
    hazardWarning: "",
  };
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Sends a captured JPEG to OpenRouter's vision models and returns a normalized,
 * safety-checked hardware analysis.
 *
 * `base64Image` may be raw base64 or a `data:image/...;base64,` URI.
 */
export async function analyzeHardwareImage(
  base64Image: string,
): Promise<HardwareAnalysis> {
  const apiKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new VisionScanError(
      "Missing EXPO_PUBLIC_OPENROUTER_API_KEY. Add it to your .env file and restart the Expo dev server.",
    );
  }

  const cleanedImage = base64Image
    .replace(/^data:image\/[a-z0-9.+-]+;base64,/i, "")
    .trim();

  if (!cleanedImage) {
    throw new VisionScanError("No image data was captured. Try the scan again.");
  }

  const failures: string[] = [];

  for (const model of VISION_MODELS) {
    try {
      const raw = await requestCompletion(model, cleanedImage, apiKey);
      const record = parseJsonObject(raw);

      const itemName = readString(record, "itemName", "Unknown hardware");
      const description = readString(
        record,
        "description",
        "No description returned by the vision model.",
      );
      const harvestableParts = readStringArray(record, "harvestableParts");
      const estimatedValueOrUse = readString(
        record,
        "estimatedValueOrUse",
        "No reuse estimate returned.",
      );
      const aiFlaggedHazard = record.isHazardous === true;
      const aiWarning = readString(record, "hazardWarning");

      const { hazard, isHazardous, hazardWarning } = buildHazard(
        itemName,
        description,
        harvestableParts,
        aiFlaggedHazard,
        aiWarning,
      );

      return {
        itemName,
        category: normalizeCategory(record.category),
        description,
        harvestableParts,
        estimatedValueOrUse,
        isHazardous,
        hazardWarning,
        hazard,
        modelUsed: model,
        scannedAt: new Date().toISOString(),
      };
    } catch (error) {
      failures.push(
        `${model}: ${
          error instanceof Error ? error.message : "unknown vision error"
        }`,
      );
    }
  }

  throw new VisionScanError(
    `Vision scan failed on every model. ${failures.join(" | ")}`,
  );
}
