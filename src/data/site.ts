/**
 * Product facts for S.A.M.M.I., taken from the desktop codebase and guides in
 * H:\S.A.M.M.I (Guide/SAMMI_Installation_Guide.md, Guide/SAMMI_User_Manual.md,
 * Reports/CHANGELOG.md, S.A.M.M.I/src/main/tools/*). Keep in sync with them.
 */
import manifest from "./releases.generated.json";

export const BRAND = {
  short: "S.A.M.M.I.",
  nickname: "Sammy",
  long: "Sophisticated Adaptive Multimodal Machine Intelligence",
  /** The name spelled out in full — use wherever a visitor first meets the brand. */
  full: "S.A.M.M.I. (Sophisticated Adaptive Multimodal Machine Intelligence)",
  tagline: "The local-first voice & desktop AI that runs your Windows PC.",
} as const;

export const SITE_URL = "https://sammiwebapp.netlify.app";

export const VERSIONS = {
  desktop: manifest.desktopVersion,
  android: manifest.androidVersion,
  releaseDate: manifest.releaseDate,
} as const;

/**
 * Public GitHub Release that hosts the binaries for the deployed site (they are
 * too large for Git or a serverless response). Asset names equal each manifest
 * item's `fileName`. SAMMI_DOWNLOAD_BASE_URL overrides it.
 */
export const RELEASE_BASE_URL = `https://github.com/Ahnaf101001/S.A.M.M.I.-Web-App/releases/download/v${manifest.desktopVersion}`;

export const STATS = [
  { value: "49", label: "built-in PC tools" },
  { value: "468", label: "unit tests passing (v4.8)" },
  { value: "74–78", label: "tokens/s on a 4 GB RTX 3050 Ti" },
  { value: "0", label: "cloud calls in Offline mode" },
] as const;

export const NAV_LINKS = [
  { href: "/#overview", label: "Overview" },
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/#architecture", label: "Architecture" },
  { href: "/download", label: "Download" },
  { href: "/docs", label: "Docs" },
] as const;

export type ModeId = "offline" | "hybrid" | "online";

export const MODES: Record<
  ModeId,
  {
    label: string;
    sub: string;
    route: string;
    brain: string;
    web: string;
    media: string;
    voice: string;
    privacy: string;
    accent: string;
  }
> = {
  offline: {
    label: "Offline",
    sub: "Local Ollama",
    route: "OFFLINE · LOCAL QWEN2.5:3B",
    brain: "Local Ollama or llama.cpp only — never a cloud key",
    web: "Disabled",
    media: "Local engines (ComfyUI / Forge) and FFmpeg only",
    voice: "Local Whisper STT · Kokoro neural TTS",
    privacy: "Conversations, voice, screenshots and media never leave the PC. No internet check, no model-list calls.",
    accent: "#e2e8f0",
  },
  hybrid: {
    label: "Hybrid",
    sub: "Auto · recommended",
    route: "HYBRID · LOCAL QWEN2.5:3B",
    brain: "Local for PC control, files, memory and quick chat; your cloud key for web research and heavy questions",
    web: "On while the internet is up (re-checked every 30 s)",
    media: "Auto: local engine first, cloud when available",
    voice: "Local first, cloud fallback",
    privacy: "PC-control requests stay local. If the connection drops, everything continues locally.",
    accent: "#22d3ee",
  },
  online: {
    label: "Online",
    sub: "Cloud first",
    route: "ONLINE · GEMINI / OPENAI / CLAUDE",
    brain: "Your Gemini, OpenAI or Anthropic key first; local fallback if the cloud fails",
    web: "On — live search, pages, weather, markets",
    media: "Cloud first (Imagen, gpt-image-1, Stability, fal, Luma, Runway)",
    voice: "Cloud first",
    privacy: "Data goes only to the provider your own key belongs to. Keys are DPAPI-encrypted on disk.",
    accent: "#34d399",
  },
};

export const REQUIREMENTS = [
  { item: "OS", min: "Windows 10 21H2 (64-bit)", rec: "Windows 11 23H2+" },
  { item: "CPU", min: "4 cores, AVX2", rec: "8+ cores (e.g. Intel i7-12700H)" },
  { item: "RAM", min: "8 GB (cloud models) / 12 GB (local)", rec: "16 GB+" },
  { item: "GPU", min: "Not required", rec: "NVIDIA RTX, 4 GB+ VRAM" },
  { item: "Disk", min: "600 MB (app)", rec: "10 GB+ for local models (+7 GB per image model)" },
  { item: "Audio", min: "Microphone", rec: "Headset (best barge-in)" },
  { item: "Network", min: "Only for Online/Hybrid & phone app", rec: "Broadband" },
  { item: "Phone", min: "Android 7.0+ (optional)", rec: "Android 10+, same Wi-Fi" },
] as const;

export const VRAM_TIERS = [
  { vram: "No GPU / < 4 GB", chat: "qwen2.5:3b (CPU) or cloud", vision: "—", image: "Cloud media or FFmpeg storyboard" },
  { vram: "4 GB (RTX 3050 Ti)", chat: "sammi-qwen2.5:3b (default, from qwen2.5:3b)", vision: "qwen2.5vl:3b", image: "ComfyUI + SD 1.5 (512 px) / SDXL-Turbo" },
  { vram: "8 GB", chat: "qwen2.5:7b / llama3.1:8b", vision: "qwen2.5vl:7b", image: "ComfyUI SDXL / Flux-schnell (fp8)" },
  { vram: "12 GB+", chat: "qwen2.5:14b / gemma3:12b", vision: "gemma3:12b", image: "Flux-dev, Wan 2.x / CogVideoX video" },
] as const;

export const OLLAMA_MODELS = [
  { cmd: "ollama pull qwen2.5:3b", note: "Chat + tool calling (base model)" },
  { cmd: "ollama create sammi-qwen2.5:3b -f ollama\\Modelfile", note: "S.A.M.M.I.'s own model: persona + 4 GB tuning (optional; falls back to qwen2.5:3b)" },
  { cmd: "ollama pull nomic-embed-text", note: "Semantic memory search for the vault" },
  { cmd: "ollama pull qwen2.5vl:3b", note: "Screen & camera vision (optional)" },
] as const;

export const QUICK_START = [
  {
    title: "Install S.A.M.M.I.",
    body: `Run SAMMI-Setup-${manifest.desktopVersion}.exe. It's per-user — no admin rights. The installer is not code-signed yet, so on "Windows protected your PC" click More info → Run anyway.`,
    code: null as string | null,
  },
  {
    title: "Add the local brain (optional)",
    body: "Install Ollama, then pull the default models. S.A.M.M.I. starts Ollama by itself when it's installed but not running.",
    code: "winget install Ollama.Ollama\nollama pull qwen2.5:3b\nollama pull nomic-embed-text",
  },
  {
    title: "Finish the first-run wizard",
    body: "Pick a brain (Local Ollama, Gemini or OpenAI), a network mode (Hybrid Auto is recommended) and a thermal mode, then tell Sammy your name and city. Press Alt+Space any time to summon the HUD.",
    code: null,
  },
] as const;

export const CORE_STATES = [
  { id: "idle", label: "Idle", color: "#22d3ee", note: "Ready. Slow breathing." },
  { id: "listening", label: "Listening", color: "#34d399", note: "Waveform follows your voice." },
  { id: "thinking", label: "Thinking", color: "#818cf8", note: "The model is reasoning." },
  { id: "tool", label: "Running tool", color: "#fbbf24", note: "A tool is executing." },
  { id: "speaking", label: "Speaking", color: "#2dd4bf", note: "Waveform follows the speech." },
  { id: "approval", label: "Awaiting approval", color: "#fb923c", note: "Needs your yes / no." },
] as const;
