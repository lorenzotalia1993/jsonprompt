// Rule-based image prompt analyzer — no API, no tokens required
// Philosophy: fill every field with the most cinematically compelling default,
// only marking as "unspecified" what truly cannot be inferred.

// ─── Dictionaries ────────────────────────────────────────────────────────────

const SUBJECTS: Record<string, string> = {
  girl: "young woman", boy: "young man", woman: "woman", man: "man",
  child: "child", baby: "baby", warrior: "warrior", knight: "knight",
  wizard: "wizard", witch: "witch", robot: "robot", alien: "alien",
  dragon: "dragon", cat: "cat", dog: "dog", wolf: "wolf", fox: "fox",
  horse: "horse", bird: "bird", angel: "angel", demon: "demon",
  samurai: "samurai", ninja: "ninja", elf: "elf", dwarf: "dwarf",
  soldier: "soldier", pirate: "pirate", astronaut: "astronaut",
};

const LOCATIONS: Record<string, string> = {
  forest: "dense forest", woods: "woodland", jungle: "tropical jungle",
  beach: "sandy beach", ocean: "open ocean", sea: "sea", lake: "lakeside",
  mountain: "mountain peak", valley: "valley", desert: "arid desert",
  city: "urban cityscape", street: "city street", alley: "dark alley",
  castle: "medieval castle", dungeon: "dungeon", cave: "dimly lit cave",
  space: "outer space", galaxy: "galaxy", sky: "open sky",
  field: "open field", meadow: "wildflower meadow", garden: "lush garden",
  village: "medieval village", town: "small town", ruins: "ancient ruins",
  temple: "ancient temple", library: "grand library", laboratory: "laboratory",
  waterfall: "waterfall", swamp: "misty swamp", cliff: "coastal cliff",
};

const TIMES: Record<string, string> = {
  morning: "morning", dawn: "dawn", sunrise: "sunrise",
  afternoon: "afternoon", noon: "midday",
  evening: "evening", dusk: "dusk", sunset: "golden hour",
  night: "night", midnight: "midnight", "golden hour": "golden hour",
};

const SEASONS: Record<string, string> = {
  spring: "spring", summer: "summer", autumn: "autumn",
  fall: "autumn", winter: "winter",
};

const WEATHER: Record<string, string> = {
  rain: "rainy", raining: "rainy", fog: "foggy", foggy: "foggy",
  mist: "misty", snow: "snowy", snowing: "snowy", storm: "stormy",
  sunny: "sunny", cloudy: "overcast", windy: "windy", clear: "clear",
  haze: "hazy",
};

const ART_STYLES: Record<string, string> = {
  photorealistic: "photorealistic", realistic: "photorealistic",
  photo: "photorealistic", cartoon: "cartoon", anime: "anime",
  "3d": "3D render", oil: "oil painting", watercolor: "watercolor painting",
  sketch: "pencil sketch", "digital art": "digital art", pixel: "pixel art",
  impressionist: "impressionism", abstract: "abstract art", comic: "comic book art",
  cinematic: "cinematic photography", fantasy: "fantasy illustration",
  painting: "oil painting", illustration: "detailed illustration",
  surreal: "surrealist art",
};

const MOOD_KEYWORDS: Record<string, string> = {
  dark: "dark and ominous", mysterious: "mysterious and eerie",
  serene: "serene and peaceful", epic: "epic and grandiose",
  lonely: "lonely and melancholic", romantic: "romantic and intimate",
  horror: "horrifying and unsettling", magical: "magical and whimsical",
  dramatic: "dramatic and intense", happy: "joyful and uplifting",
  sad: "melancholic and somber", tense: "tense and suspenseful",
  ethereal: "ethereal and dreamlike", haunted: "haunted and foreboding",
  mystical: "mystical and otherworldly",
};

// ─── Context-aware default tables ────────────────────────────────────────────

// Best default time for each location type
const LOCATION_TIME_DEFAULTS: Record<string, string> = {
  forest: "golden hour", woods: "golden hour", jungle: "afternoon",
  beach: "golden hour", ocean: "golden hour", lake: "dawn",
  mountain: "sunrise", desert: "golden hour", city: "night",
  street: "night", alley: "night", castle: "dusk", dungeon: "night",
  space: "night", sky: "golden hour", field: "morning", meadow: "morning",
  garden: "morning", ruins: "golden hour", temple: "morning",
  waterfall: "afternoon", cave: "unspecified",
};

const LOCATION_SEASON_DEFAULTS: Record<string, string> = {
  forest: "autumn", woods: "autumn", jungle: "summer", beach: "summer",
  mountain: "winter", desert: "summer", field: "summer", meadow: "spring",
  garden: "spring", ruins: "autumn", lake: "summer",
};

const LOCATION_WEATHER_DEFAULTS: Record<string, string> = {
  forest: "misty", jungle: "humid and hazy", beach: "sunny", ocean: "breezy",
  mountain: "clear", desert: "clear and hot", city: "overcast", alley: "rainy",
  dungeon: "foggy", swamp: "misty", cave: "damp",
};

const LOCATION_MOOD_DEFAULTS: Record<string, string> = {
  forest: "mysterious and serene", jungle: "adventurous and lush",
  beach: "relaxed and warm", ocean: "vast and epic", lake: "peaceful and reflective",
  mountain: "epic and awe-inspiring", desert: "lonely and harsh",
  city: "vibrant and gritty", alley: "tense and dark", castle: "grand and mysterious",
  dungeon: "dark and foreboding", space: "vast and cosmic", ruins: "melancholic and ancient",
  temple: "sacred and mystical", cave: "dark and claustrophobic",
};

const SUBJECT_EXPRESSION_DEFAULTS: Record<string, string> = {
  warrior: "fierce, determined", knight: "stoic, resolute",
  wizard: "wise, intense gaze", witch: "cunning, mysterious",
  angel: "serene, compassionate", demon: "wrathful, menacing",
  robot: "expressionless", dragon: "ferocious",
  "young woman": "contemplative, calm", woman: "confident",
  man: "focused", "young man": "determined",
  samurai: "stoic, disciplined", elf: "ethereal, serene",
  pirate: "bold, mischievous", astronaut: "awe-struck",
};

const SUBJECT_CLOTHING_DEFAULTS: Record<string, string> = {
  warrior: "battle-worn leather armor with metal pauldrons",
  knight: "full plate armor with heraldic insignia",
  wizard: "long flowing dark robes with arcane symbols",
  witch: "dark flowing dress with a wide-brimmed hat",
  angel: "flowing white linen robe",
  demon: "tattered dark robes",
  samurai: "traditional samurai armor (ō-yoroi)",
  ninja: "dark tactical shinobi shozoku",
  pirate: "weathered coat, tricorn hat, leather boots",
  astronaut: "white EVA space suit",
  elf: "elegant elven tunic with intricate embroidery",
  "young woman": "flowing casual dress",
  woman: "elegant attire",
  man: "casual clothing",
  "young man": "casual clothing",
  soldier: "military uniform",
};

const SUBJECT_POSE_DEFAULTS: Record<string, string> = {
  warrior: "powerful combat stance, weapon raised",
  knight: "standing tall, hand resting on sword hilt",
  wizard: "casting a spell, arms extended with glowing energy",
  witch: "stirring a cauldron or casting magic",
  angel: "wings spread wide, arms outstretched",
  demon: "imposing stance, looming over the viewer",
  dragon: "rearing up, wings spread",
  samurai: "crouched in a ready stance, hand on katana",
  pirate: "standing at the ship's bow, looking at the horizon",
  astronaut: "floating weightlessly",
  "young woman": "standing gracefully, looking into the distance",
  woman: "elegant, composed stance",
  man: "confident upright posture",
};

// ─── Helper functions ─────────────────────────────────────────────────────────

function matchKeyword<T>(text: string, map: Record<string, T>): T | null {
  const lower = text.toLowerCase();
  for (const [key, value] of Object.entries(map)) {
    if (lower.includes(key)) return value;
  }
  return null;
}

function matchAllKeywords<T>(text: string, map: Record<string, T>): T[] {
  const lower = text.toLowerCase();
  const results: T[] = [];
  for (const [key, value] of Object.entries(map)) {
    if (lower.includes(key) && !results.includes(value)) results.push(value);
  }
  return results;
}

function getDefault<T>(key: string, map: Record<string, T>, fallback: T): T {
  for (const [k, v] of Object.entries(map)) {
    if (key.toLowerCase().includes(k)) return v;
  }
  return fallback;
}

function inferColors(text: string, location: string, mood: string): string[] {
  const lower = text.toLowerCase();
  if (lower.includes("forest") || lower.includes("woods")) return ["deep emerald green", "rich brown", "golden amber"];
  if (lower.includes("ocean") || lower.includes("sea")) return ["deep navy blue", "turquoise", "seafoam white"];
  if (lower.includes("desert")) return ["burnt sienna", "sandy ochre", "dusty orange"];
  if (lower.includes("snow") || lower.includes("winter")) return ["pure white", "ice blue", "steel grey"];
  if (lower.includes("night") || lower.includes("midnight")) return ["midnight blue", "deep violet", "silver"];
  if (lower.includes("sunset") || lower.includes("golden hour") || lower.includes("dusk")) return ["warm orange", "rose gold", "deep crimson"];
  if (lower.includes("city")) return ["neon blue", "amber street-lamp orange", "dark grey"];
  if (lower.includes("magic") || lower.includes("wizard") || lower.includes("witch")) return ["deep purple", "arcane blue", "gold"];
  if (lower.includes("fire") || lower.includes("demon")) return ["fiery orange", "crimson red", "charcoal black"];
  if (lower.includes("angel") || lower.includes("heaven")) return ["soft white", "celestial gold", "pale blue"];
  if (mood.includes("dark") || mood.includes("ominous")) return ["deep charcoal", "dark grey", "muted crimson"];
  if (mood.includes("serene") || mood.includes("peaceful")) return ["soft green", "misty blue", "pale gold"];
  // Location-based fallback
  if (location.includes("forest")) return ["deep emerald green", "rich brown", "golden amber"];
  if (location.includes("beach")) return ["sandy beige", "turquoise", "sky blue"];
  if (location.includes("mountain")) return ["slate grey", "ice white", "pine green"];
  if (location.includes("cave") || location.includes("dungeon")) return ["dark grey", "black", "flickering amber"];
  return ["natural tones", "earthy palette"];
}

function inferLighting(time: string, mood: string, location: string): {
  type: string; direction: string; quality: string; color_temperature: string;
} {
  if (time.includes("golden hour") || time.includes("sunset") || time.includes("dusk")) {
    return { type: "golden hour sunlight", direction: "low-angle side light", quality: "soft, warm, glowing", color_temperature: "warm (2700–3200K)" };
  }
  if (time.includes("sunrise") || time.includes("dawn")) {
    return { type: "early morning sunlight", direction: "low-angle front light", quality: "soft, diffused, misty", color_temperature: "warm (3500K)" };
  }
  if (time.includes("night") || time.includes("midnight")) {
    return { type: "moonlight with rim lighting", direction: "top-down overhead", quality: "dim, dramatic, high contrast", color_temperature: "cool (6500K)" };
  }
  if (time.includes("morning")) {
    return { type: "soft morning light", direction: "front-right", quality: "gentle, diffused", color_temperature: "neutral warm (4500K)" };
  }
  if (time.includes("afternoon") || time.includes("midday")) {
    return { type: "bright natural daylight", direction: "overhead", quality: "harsh, high contrast", color_temperature: "neutral (5500K)" };
  }
  if (location.includes("cave") || location.includes("dungeon")) {
    return { type: "torch light / bioluminescence", direction: "front ambient", quality: "flickering, dramatic", color_temperature: "warm amber (2200K)" };
  }
  if (location.includes("city") || location.includes("street") || location.includes("alley")) {
    return { type: "neon and street lamp lighting", direction: "multi-directional", quality: "harsh, dramatic", color_temperature: "mixed (cool neon + warm lamp)" };
  }
  if (mood.includes("dark") || mood.includes("ominous") || mood.includes("horror")) {
    return { type: "dramatic rim lighting", direction: "side / back light", quality: "harsh, high contrast", color_temperature: "cool (5500K)" };
  }
  if (mood.includes("magical") || mood.includes("ethereal")) {
    return { type: "ambient magical glow", direction: "radial from subject", quality: "soft, luminous", color_temperature: "cool blue-violet (7000K)" };
  }
  // Cinematic default inspired by dark, moody, high-contrast aesthetic
  return { type: "dramatic rim lighting with subtle golden fill", direction: "low-angle 45° side-back light", quality: "dark, moody, high contrast — deep shadows with glowing highlights", color_temperature: "warm-cool split (key: 3200K, fill: 6500K)" };
}

function inferComposition(subject: string, location: string): {
  framing: string; camera_angle: string; depth_of_field: string; aspect_ratio: string;
} {
  if (subject.includes("dragon") || subject.includes("angel") || subject.includes("demon")) {
    return { framing: "wide establishing shot", camera_angle: "low-angle looking up (worm's eye)", depth_of_field: "deep focus", aspect_ratio: "16:9" };
  }
  if (subject.includes("warrior") || subject.includes("knight") || subject.includes("samurai")) {
    return { framing: "medium shot", camera_angle: "slight low-angle for heroic effect", depth_of_field: "shallow (f/2.8)", aspect_ratio: "2:3 portrait" };
  }
  if (location.includes("space") || location.includes("mountain") || location.includes("ocean")) {
    return { framing: "wide panoramic shot", camera_angle: "eye-level", depth_of_field: "deep focus", aspect_ratio: "21:9 cinematic" };
  }
  if (location.includes("alley") || location.includes("dungeon") || location.includes("cave")) {
    return { framing: "medium close-up", camera_angle: "eye-level", depth_of_field: "shallow (f/1.8)", aspect_ratio: "4:5" };
  }
  // Cinematic default: anamorphic, slightly low-angle, letterbox
  return { framing: "medium shot, subject centered with negative space", camera_angle: "slight low-angle (8°) for cinematic authority", depth_of_field: "shallow depth of field (f/1.4, heavy bokeh background)", aspect_ratio: "2.39:1 anamorphic" };
}

function buildMissingDetails(original: string, detected: {
  timeDetected: boolean; seasonDetected: boolean; weatherDetected: boolean;
  artStyleDetected: boolean; poseDetected: boolean; clothingDetected: boolean;
  expressionDetected: boolean;
}): string[] {
  const missing: string[] = [];
  if (!detected.timeDetected) missing.push("Time of day not specified — defaulted to golden hour for cinematic quality");
  if (!detected.seasonDetected) missing.push("Season not specified — inferred from location and mood");
  if (!detected.weatherDetected) missing.push("Weather not specified — inferred from location context");
  if (!detected.artStyleDetected) missing.push("Art style not specified — defaulted to photorealistic");
  if (!detected.poseDetected) missing.push("Pose/action not described — applied subject-type default");
  if (!detected.clothingDetected) missing.push("Clothing not described — applied subject-type default");
  if (!detected.expressionDetected) missing.push("Expression not described — applied subject-type default");
  if (original.split(" ").length < 5) missing.push("Very short prompt — many details were inferred automatically");
  return missing;
}

function buildReadyPrompt(fields: {
  subject: string; pose: string; clothing: string; expression: string;
  location: string; time: string; season: string; weather: string;
  artStyle: string; lighting: { type: string; direction: string; quality: string };
  mood: string; colors: string[]; qualityMods: string[];
  composition: { framing: string; camera_angle: string; depth_of_field: string; aspect_ratio: string };
}): string {
  const parts: string[] = [];
  parts.push(fields.subject);
  if (fields.clothing) parts.push(`wearing ${fields.clothing}`);
  if (fields.pose) parts.push(fields.pose);
  if (fields.expression) parts.push(`with a ${fields.expression} expression`);
  if (fields.location !== "unspecified") parts.push(`in a ${fields.location}`);
  if (fields.time !== "unspecified") parts.push(`during ${fields.time}`);
  if (fields.season !== "unspecified") parts.push(`in ${fields.season}`);
  if (fields.weather !== "unspecified") parts.push(`${fields.weather} weather`);
  parts.push(`${fields.lighting.quality} ${fields.lighting.type}`);
  parts.push(fields.lighting.direction);
  parts.push(fields.composition.framing);
  parts.push(fields.composition.camera_angle);
  parts.push(fields.composition.depth_of_field);
  parts.push(`aspect ratio ${fields.composition.aspect_ratio}`);
  parts.push(`color palette: ${fields.colors.join(", ")}`);
  parts.push(`${fields.mood} atmosphere`);
  parts.push(fields.artStyle);
  parts.push(...fields.qualityMods);
  return parts.filter(Boolean).join(", ");
}

function buildSuggestion(text: string, hasSubject: boolean, hasLocation: boolean): string | null {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 7 && hasSubject && hasLocation) return null;
  const tips: string[] = [];
  if (!hasSubject) tips.push("add a subject (e.g. 'a warrior', 'a woman', 'a dragon')");
  if (!hasLocation) tips.push("add a setting (e.g. 'in a forest', 'on a rooftop', 'in space')");
  if (words.length < 7) tips.push("add a mood or style (e.g. 'cinematic', 'at golden hour', 'dark and foggy')");
  if (tips.length === 0) return null;
  return `Try adding: ${tips.join(" · ")}`;
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function analyzePrompt(prompt: string): Record<string, unknown> {
  const text = prompt.trim();

  // Subject
  const subjectRaw = matchKeyword(text, SUBJECTS) ?? "subject";

  // Location
  const locationRaw = matchKeyword(text, LOCATIONS) ?? "unspecified";
  const locationKey = Object.keys(LOCATIONS).find((k) => text.toLowerCase().includes(k)) ?? "";

  // Time
  const timeDetected = !!matchKeyword(text, TIMES);
  const time = matchKeyword(text, TIMES)
    ?? getDefault(locationKey, LOCATION_TIME_DEFAULTS, "golden hour");

  // Season
  const seasonDetected = !!matchKeyword(text, SEASONS);
  const season = matchKeyword(text, SEASONS)
    ?? getDefault(locationKey, LOCATION_SEASON_DEFAULTS, "autumn");

  // Weather
  const weatherDetected = !!matchKeyword(text, WEATHER);
  const weather = matchKeyword(text, WEATHER)
    ?? getDefault(locationKey, LOCATION_WEATHER_DEFAULTS, "clear");

  // Art style
  const artStyleDetected = !!matchKeyword(text, ART_STYLES);
  const artStyle = matchKeyword(text, ART_STYLES) ?? "photorealistic";

  // Mood
  const moodMatches = matchAllKeywords(text, MOOD_KEYWORDS);
  const mood = moodMatches.length > 0
    ? moodMatches.join(", ")
    : getDefault(locationKey, LOCATION_MOOD_DEFAULTS, "dark, cinematic and atmospheric — moody with deep shadows");

  // Expression
  const expressionDetected = text.toLowerCase().includes("expression") || text.toLowerCase().includes("smile") || text.toLowerCase().includes("angry") || text.toLowerCase().includes("sad") || text.toLowerCase().includes("happy");
  const expression = getDefault(subjectRaw, SUBJECT_EXPRESSION_DEFAULTS, "calm, focused");

  // Clothing
  const clothingDetected = text.toLowerCase().includes("wear") || text.toLowerCase().includes("dress") || text.toLowerCase().includes("suit") || text.toLowerCase().includes("armor") || text.toLowerCase().includes("robe") || text.toLowerCase().includes("cloak") || text.toLowerCase().includes("uniform");
  const clothing = clothingDetected
    ? (matchKeyword(text, { armor: "armor", dress: "flowing dress", suit: "suit", robe: "long robe", cloak: "dark cloak" }) ?? getDefault(subjectRaw, SUBJECT_CLOTHING_DEFAULTS, "casual attire"))
    : getDefault(subjectRaw, SUBJECT_CLOTHING_DEFAULTS, "casual attire");

  // Pose
  const poseDetected = text.toLowerCase().includes("sitting") || text.toLowerCase().includes("running") || text.toLowerCase().includes("standing") || text.toLowerCase().includes("flying") || text.toLowerCase().includes("walking") || text.toLowerCase().includes("fighting");
  const pose = poseDetected
    ? (matchKeyword(text, { sitting: "sitting", running: "running mid-stride", walking: "walking with purpose", flying: "soaring in flight", fighting: "dynamic combat stance" }) ?? getDefault(subjectRaw, SUBJECT_POSE_DEFAULTS, "standing, looking into the distance"))
    : getDefault(subjectRaw, SUBJECT_POSE_DEFAULTS, "standing, looking into the distance");

  // Lighting, composition, colors
  const lighting = inferLighting(time, mood, locationRaw);
  const composition = inferComposition(subjectRaw, locationRaw);
  const colors = inferColors(text, locationRaw, mood);

  // Quality modifiers — cinematic by default
  const qualityMods = ["highly detailed", "sharp focus", "8k resolution", "anamorphic lens", "film grain", "cinematic color grading"];
  if (artStyle === "photorealistic") qualityMods.push("RAW photo", "shot on ARRI Alexa", "anamorphic lens flare");
  if (artStyle.includes("cinematic")) qualityMods.push("35mm film", "Kodak Vision3", "letterbox");
  if (artStyle.includes("oil painting") || artStyle.includes("watercolor")) qualityMods.push("textured brush strokes", "museum quality");

  const missing = buildMissingDetails(text, {
    timeDetected, seasonDetected, weatherDetected, artStyleDetected,
    poseDetected, clothingDetected, expressionDetected,
  });

  const suggestion = buildSuggestion(text, subjectRaw !== "subject", locationRaw !== "unspecified");

  const ready_prompt = buildReadyPrompt({
    subject: subjectRaw, pose, clothing, expression,
    location: locationRaw, time, season, weather,
    artStyle, lighting, mood, colors, qualityMods, composition,
  });

  return {
    original_prompt: text,
    ready_prompt,
    subject: {
      main: subjectRaw,
      description: pose,
      expression,
      clothing,
      pose,
    },
    setting: { location: locationRaw, time_of_day: time, season, weather },
    style: {
      art_style: artStyle,
      medium: ["oil painting", "watercolor painting", "pencil sketch"].some((s) => artStyle.includes(s)) ? "traditional" : "digital",
      references: [],
      rendering: artStyle,
    },
    lighting,
    composition,
    color_palette: {
      dominant_colors: colors,
      mood_colors: mood,
      saturation: mood.includes("dark") || mood.includes("somber") ? "desaturated, muted — cinematic teal-orange grade" : "rich and vibrant with cinematic contrast",
    },
    mood_atmosphere: mood,
    quality_modifiers: qualityMods,
    negative_elements: ["blurry", "low quality", "watermark", "text", "deformed", "out of frame"],
    missing_details: missing,
    _suggestion: suggestion,
  };
}
