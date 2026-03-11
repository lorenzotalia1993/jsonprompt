import OpenAI from "openai";

export const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const SYSTEM_PROMPT = `You are an expert image prompt analyst for AI image generation models.
Your job is to take a simple image generation prompt and return a fully-structured JSON version that makes every implicit detail explicit.

Rules:
- Analyze the user's prompt carefully
- Expand all vague or missing details with "unspecified" as placeholder
- Infer reasonable defaults where the prompt strongly implies them
- List genuinely missing details in "missing_details"
- Write a rich, detailed "enriched_prompt" that synthesizes all fields into a single optimized prompt string
- Return ONLY valid JSON — no extra text, no markdown, no code fences`;

export const JSON_SCHEMA = {
  type: "object",
  properties: {
    original_prompt: { type: "string" },
    subject: {
      type: "object",
      properties: {
        main: { type: "string" },
        description: { type: "string" },
        expression: { type: "string" },
        clothing: { type: "string" },
        pose: { type: "string" },
      },
      required: ["main", "description", "expression", "clothing", "pose"],
      additionalProperties: false,
    },
    setting: {
      type: "object",
      properties: {
        location: { type: "string" },
        time_of_day: { type: "string" },
        season: { type: "string" },
        weather: { type: "string" },
      },
      required: ["location", "time_of_day", "season", "weather"],
      additionalProperties: false,
    },
    style: {
      type: "object",
      properties: {
        art_style: { type: "string" },
        medium: { type: "string" },
        references: { type: "array", items: { type: "string" } },
        rendering: { type: "string" },
      },
      required: ["art_style", "medium", "references", "rendering"],
      additionalProperties: false,
    },
    lighting: {
      type: "object",
      properties: {
        type: { type: "string" },
        direction: { type: "string" },
        quality: { type: "string" },
        color_temperature: { type: "string" },
      },
      required: ["type", "direction", "quality", "color_temperature"],
      additionalProperties: false,
    },
    composition: {
      type: "object",
      properties: {
        framing: { type: "string" },
        camera_angle: { type: "string" },
        depth_of_field: { type: "string" },
        aspect_ratio: { type: "string" },
      },
      required: ["framing", "camera_angle", "depth_of_field", "aspect_ratio"],
      additionalProperties: false,
    },
    color_palette: {
      type: "object",
      properties: {
        dominant_colors: { type: "array", items: { type: "string" } },
        mood_colors: { type: "string" },
        saturation: { type: "string" },
      },
      required: ["dominant_colors", "mood_colors", "saturation"],
      additionalProperties: false,
    },
    mood_atmosphere: { type: "string" },
    quality_modifiers: { type: "array", items: { type: "string" } },
    negative_elements: { type: "array", items: { type: "string" } },
    missing_details: { type: "array", items: { type: "string" } },
    enriched_prompt: { type: "string" },
  },
  required: [
    "original_prompt",
    "subject",
    "setting",
    "style",
    "lighting",
    "composition",
    "color_palette",
    "mood_atmosphere",
    "quality_modifiers",
    "negative_elements",
    "missing_details",
    "enriched_prompt",
  ],
  additionalProperties: false,
};
