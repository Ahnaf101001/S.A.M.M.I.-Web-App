/**
 * Documentation content extracted from H:\S.A.M.M.I\Guide\SAMMI_Installation_Guide.md
 * and SAMMI_User_Manual.md (v4.8).
 */
import { OLLAMA_MODELS, REQUIREMENTS, VERSIONS, VRAM_TIERS } from "./site";

export type DocBlock =
  | { type: "p"; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "code"; code: string }
  | { type: "note"; tone?: "info" | "warn"; text: string }
  | { type: "tools" };

export interface DocSection {
  id: string;
  group: "Get started" | "Using S.A.M.M.I." | "Reference" | "Help";
  title: string;
  summary: string;
  blocks: DocBlock[];
}

const v = VERSIONS.desktop;

export const DOCS: DocSection[] = [
  {
    id: "installation",
    group: "Get started",
    title: "Install on Windows",
    summary: "Run the installer or the portable zip. No admin rights, no subscription.",
    blocks: [
      { type: "p", text: `Download SAMMI-Setup-${v}.exe from the Download Center. Electron and FFmpeg are bundled, so nothing else is required; Ollama is optional but recommended for the free local brain.` },
      {
        type: "list",
        ordered: true,
        items: [
          `Run SAMMI-Setup-${v}.exe. If Windows SmartScreen says "Windows protected your PC", click More info → Run anyway (the installer is not code-signed yet).`,
          "Accept the licence and choose a folder — the default is %LOCALAPPDATA%\\Programs\\SAMMI, which needs no admin rights — then click Install.",
          "The installer creates S.A.M.M.I. and Stop S.A.M.M.I. shortcuts in the Start Menu and on the Desktop.",
          "Leave Run S.A.M.M.I. ticked and click Finish. The first-run wizard opens.",
        ],
      },
      { type: "note", text: `Portable alternative: unzip SAMMI-Portable-${v}-win-x64.zip anywhere and run SAMMI.exe. Run SAMMI.exe --shutdown to stop it. It creates no shortcuts and no registry entries.` },
      { type: "p", text: "Your data (vault, outputs, logs, config, .env, python) lives in %LOCALAPPDATA%\\S.A.M.M.I and is kept when you upgrade or uninstall. Ollama models are stored in %USERPROFILE%\\.ollama\\models." },
    ],
  },
  {
    id: "requirements",
    group: "Get started",
    title: "System requirements",
    summary: "Runs without a GPU; a 4 GB NVIDIA card makes everything local and fast.",
    blocks: [
      { type: "table", head: ["", "Minimum", "Recommended"], rows: REQUIREMENTS.map((r) => [r.item, r.min, r.rec]) },
      { type: "p", text: "Which local model fits your GPU:" },
      { type: "table", head: ["GPU VRAM", "Chat model", "Vision model", "Local image engine"], rows: VRAM_TIERS.map((t) => [t.vram, t.chat, t.vision, t.image]) },
    ],
  },
  {
    id: "local-models",
    group: "Get started",
    title: "Ollama & local models",
    summary: "Install Ollama and pull the default chat, embedding and vision models.",
    blocks: [
      { type: "p", text: "Install Ollama from https://ollama.com/download (or with winget), then pull the models. The installed S.A.M.M.I. starts Ollama by itself when it is installed but not running, uses one request slot, and stops that Ollama instance again on shutdown." },
      { type: "code", code: ["winget install Ollama.Ollama", ...OLLAMA_MODELS.map((m) => `${m.cmd}   # ${m.note}`)].join("\n") },
      { type: "p", text: "Optional — llama.cpp for faster answers: unpack a Windows CUDA build of llama-server (with cudart64_*, cublas64_* and cublasLt64_* DLLs) into Engines\\llama.cpp next to the S.A.M.M.I. folder and pick Local · llama.cpp as the provider. S.A.M.M.I. runs it hidden on 127.0.0.1 with a random key, using your Ollama model's GGUF file — no second download." },
      { type: "p", text: "S.A.M.M.I.'s own model, sammi-qwen2.5:3b, is qwen2.5:3b with her identity, tool-calling rules and 4 GB-GPU settings (num_ctx 4096, temperature 0.4) built in by the Modelfile in the app's ollama folder. It shares the qwen2.5:3b weights, so it needs no extra disk space. S.A.M.M.I. switches to it once when it appears, and falls back to qwen2.5:3b when it is missing. Install-SAMMI.ps1 creates it for you." },
      { type: "note", text: "Measured on an RTX 3050 Ti Laptop (4 GB): qwen2.5:3b with 37/37 layers on the GPU, 2307 MiB VRAM, 74–78 tokens/s. Tool-routing check (20 English, Banglish and Bangla commands through the real router and tool selection): sammi-qwen2.5:3b 20/20, stock qwen2.5:3b 19/20." },
    ],
  },
  {
    id: "first-run",
    group: "Get started",
    title: "First-run wizard",
    summary: "Brain, network & performance, and a little about you.",
    blocks: [
      {
        type: "list",
        ordered: true,
        items: [
          "Brain — Local Ollama (free, private, offline; the wizard shows whether Ollama is running and which models it found), or Google Gemini / OpenAI with your own API key.",
          "Network & performance — 🔒 Offline, ⚡ Hybrid Auto (recommended) or 🌐 Online; and ❄ Cool, ◐ Balanced or ⚡ Performance. Choose Cool on laptops that run hot.",
          "About you — your name and home city (used for weather and as expected words for speech recognition), plus the offline voice installer. Click Finish.",
        ],
      },
      { type: "p", text: "You can change every choice later in Settings (Ctrl+,). API keys pasted in Settings are stored encrypted with Windows DPAPI." },
    ],
  },
  {
    id: "voice-commands",
    group: "Using S.A.M.M.I.",
    title: "Voice commands",
    summary: "Push-to-talk, the “Hey Sammi” wake word, barge-in and languages.",
    blocks: [
      { type: "p", text: "Push-to-talk (default): hold the mic button or Space while you speak, then release. Whisper turns the speech into text on your PC — on the GPU (CUDA), or on the CPU in Cool mode." },
      { type: "p", text: "Wake word: turn on Hey Sammi in the bottom bar. S.A.M.M.I. listens continuously with voice-activity detection but only acts on sentences that start with the wake word. Say just “Hey Sammi” and it answers “Yes?”." },
      { type: "list", items: ["“Hey Sammi, open Spotify”", "“Hey Sammi, ajke weather kemon?”", "“হেই সামি, ক্যালকুলেটর খোলো”"] },
      { type: "p", text: "Barge-in: start talking while S.A.M.M.I. is speaking and it stops within about 0.2 seconds. Push-to-talk, Stop or Esc also interrupt it." },
      {
        type: "table",
        head: ["You say / type", "Understood", "Replies in"],
        rows: [
          ["English", "✓", "English"],
          ["বাংলা (Bangla script)", "✓ voice and text", "বাংলা"],
          ["Banglish (“chrome kholo”, “volume barao”)", "✓ fast commands and LLM", "Bangla / Banglish"],
        ],
      },
      { type: "p", text: "Ask Sammy about herself: questions such as “How do I turn on the wake word?”, “sammi er wake word kivabe chalu korbo?” or “স্যামি কীভাবে বন্ধ করব?” are answered from her own manuals (the sammi_help tool searches the User Manual, Installation Guide and Start & Stop Guide, fully offline)." },
      { type: "note", text: "“I may have misheard”: push-to-talk transcripts below 55 % confidence are not acted on — the text goes into the input box so you can fix it and press Enter." },
    ],
  },
  {
    id: "hotkeys",
    group: "Using S.A.M.M.I.",
    title: "Hotkeys",
    summary: "Summon, talk, approve and stop — from anywhere in Windows.",
    blocks: [
      {
        type: "table",
        head: ["Keys", "Where", "Action"],
        rows: [
          ["Alt+Space", "Anywhere", "Show or hide the HUD (falls back to Ctrl+Alt+Space)"],
          ["Alt+Shift+S", "Anywhere", "Summon the HUD and start listening immediately"],
          ["Space (hold)", "HUD", "Push-to-talk; release to send"],
          ["Enter", "Ask box", "Send a typed request"],
          ["Esc", "HUD", "Stop speech and the current action · deny a pending approval"],
          ["Y / N", "Approval card", "Approve or deny the pending Tier-2 action"],
          ["Ctrl+,", "HUD", "Open Settings"],
          ["Ctrl+Shift+M", "HUD", "Open the image Studio"],
          ["Ctrl+Alt+Shift+X", "Anywhere", "Emergency stop (fallback Ctrl+Alt+F12)"],
        ],
      },
    ],
  },
  {
    id: "tools",
    group: "Reference",
    title: "All 49 tools & example prompts",
    summary: "You never pick tools yourself — say what you want and the router or planner chooses.",
    blocks: [
      { type: "p", text: "Common commands go straight to the right tool through the fast router; everything else is planned by the AI, which may chain several tools. Tier 1 runs immediately; Tier 2 always pauses for your approval; dynamic tools are Tier 1 for read/list/scan actions and Tier 2 for the destructive variant. In Offline mode the web tools are disabled." },
      { type: "tools" },
    ],
  },
  {
    id: "modes",
    group: "Using S.A.M.M.I.",
    title: "Network modes",
    summary: "Offline, Hybrid Auto and Online — switch any time from the top bar.",
    blocks: [
      {
        type: "table",
        head: ["Mode", "AI brain", "Web tools", "Media", "Voice"],
        rows: [
          ["🔒 Offline", "Local Ollama or llama.cpp only", "Disabled", "Local engines and FFmpeg only", "Local Whisper only"],
          ["⚡ Hybrid Auto (recommended)", "Local for PC control, files, memory, quick chat; cloud for web research and heavier questions when online", "On when online", "Auto", "Local first, cloud fallback"],
          ["🌐 Online", "Your cloud provider first, local fallback", "On", "Cloud first", "Cloud first"],
        ],
      },
      { type: "p", text: "S.A.M.M.I. re-checks the internet every 30 seconds; if the connection drops in Hybrid mode, everything continues locally. In Offline mode it contacts no cloud service at all — not even model lists — and the route label above the core always shows which brain answered." },
    ],
  },
  {
    id: "safety",
    group: "Using S.A.M.M.I.",
    title: "Safety: the approval gate",
    summary: "Destructive actions always wait for your yes. 90 seconds of silence means no.",
    blocks: [
      {
        type: "table",
        head: ["Tier", "What", "Behaviour"],
        rows: [
          ["Tier 1 · auto-execute", "Diagnostics, telemetry, screen/camera reading, web search, vault queries, launching apps, volume/brightness, drafts, reminders, media creation", "Runs immediately and is logged"],
          ["Tier 2 · read back and confirm", "Deleting files, ending processes, startup apps, system settings, services, mutating shell commands, project scripts, moving files, overwriting notes, risky hotkeys, sending messages", "Pauses: the core turns orange, an approval card shows the exact action and target, and it is read aloud"],
        ],
      },
      { type: "list", items: ["Approve: click Approve, press Y, say “yes” / “go ahead” / “হ্যাঁ” / “haan”, or tap Approve on the phone.", "Deny: click Deny, press N or Esc, say “no” / “cancel” / “না”, or tap Deny on the phone.", "No answer within 90 seconds → denied automatically. Nothing runs."] },
      { type: "note", tone: "warn", text: "Emergency stop — Ctrl+Alt+Shift+X anywhere (or tray → Emergency stop): cancels the agent, denies pending approvals, kills every command S.A.M.M.I. started, cancels image jobs, stops speech and refuses new commands for 5 seconds." },
      { type: "p", text: "Also: shell commands are classified automatically (only known read-only commands are Tier 1), invalid tool arguments are rejected by JSON-schema validation, temp cleaning only touches temp folders, file moves never overwrite, and the approval requirement can't be switched off." },
    ],
  },
  {
    id: "thermals",
    group: "Using S.A.M.M.I.",
    title: "Performance, thermals & watchdogs",
    summary: "Cool, Balanced and Performance modes, plus GPU and RAM protection.",
    blocks: [
      {
        type: "table",
        head: ["Thermal mode", "HUD", "Local models", "Best for"],
        rows: [
          ["❄ Cool", "30 fps active / 10 idle", "Unloaded after 1 min, no pre-loading, unload above 75 °C, Whisper on CPU", "Laptops, quiet fans"],
          ["◐ Balanced (default)", "45 / 15 fps", "Kept 5 min, context 2048, unload above 80 °C", "Most PCs"],
          ["⚡ Performance", "60 / 15 fps", "Kept 30 min, context ≥ 4096, unload above 87 °C", "Desktop GPUs"],
        ],
      },
      { type: "p", text: "Automatic GPU cool-down with hysteresis: at the unload temperature S.A.M.M.I. unloads its own model from VRAM (other programs' models are left alone) and holds until the GPU has stayed 8 °C below the limit for a minute — never sooner than 3 minutes. Questions asked meanwhile still run, on the CPU." },
      { type: "list", items: ["Thermal watchdog (on): alerts when CPU ≥ 90 °C or GPU ≥ 85 °C.", "RAM watchdog (on): alerts with a diagnosis when RAM stays ≥ 90 % for 10 s, then holds pre-loading until RAM is 5 % below the alert level.", "Daily brief (off): weather, PC health, reminders and recent errors at a set time."] },
    ],
  },
  {
    id: "android",
    group: "Using S.A.M.M.I.",
    title: "Android companion app",
    summary: "Install the APK, pair with a QR code, and control your PC from your phone.",
    blocks: [
      {
        type: "list",
        ordered: true,
        items: [
          "Copy the APK to your phone (or adb install -r S.A.M.M.I.apk) and open it. Allow Install unknown apps for the app you opened it with.",
          "The APK is signed with S.A.M.M.I.'s own key, so Play Protect may warn about an unknown developer: tap More details → Install anyway.",
          "On the PC: Settings → Phone App → turn Phone access on, and allow S.A.M.M.I. on Private networks when Windows Firewall asks.",
          "On the phone: scan the QR code, or enter the PC's address and PIN under Settings → Connect to your PC. The chip turns green.",
        ],
      },
      { type: "p", text: "The connection is HTTPS on port 47826, pinned to your PC's own certificate. Check that the certificate code shown in the app matches PC Settings → Phone App → Encryption. Revoke a phone any time under Paired phones." },
      { type: "note", text: "Standalone: in the app's Settings → Standalone AI, add your own Gemini or OpenAI key to chat and create images without the PC. Requires Android 7.0 (API 24) or newer." },
    ],
  },
  {
    id: "privacy",
    group: "Reference",
    title: "Privacy",
    summary: "Plain files on your disk; cloud only with your own keys.",
    blocks: [
      {
        type: "list",
        items: [
          "In Offline mode, conversations, voice, screenshots and created media never leave your PC.",
          "In Hybrid mode, PC-control requests stay local; web research and heavier questions go to your own cloud provider.",
          "Data goes only to the provider whose key you added. There is no S.A.M.M.I. server in between — the phone talks directly to your PC.",
          "Everything is stored as plain files (vault, logs, config, outputs) except API keys, which are encrypted with Windows DPAPI.",
          "Excluded folders are never opened, listed, indexed or uploaded; shell commands that could reach them are refused before approval is asked.",
        ],
      },
    ],
  },
  {
    id: "troubleshooting",
    group: "Help",
    title: "Troubleshooting",
    summary: "Fixes for the most common install and runtime issues.",
    blocks: [
      {
        type: "table",
        head: ["Symptom", "Fix"],
        rows: [
          ["“Windows protected your PC”", "The installer is unsigned. Click More info → Run anyway."],
          ["“running scripts is disabled on this system”", "Use the .bat files, or powershell -ExecutionPolicy Bypass -File <script>.ps1"],
          ["Chip shows Ollama offline", "Install Ollama or start it from the Start Menu. Check http://127.0.0.1:11434"],
          ["model “…” is not installed", "ollama pull <model>, or pick an installed model in Settings."],
          ["Voice stays loading…", "The first run downloads Whisper (~460 MB). See logs\\stt-worker.log"],
          ["Voice offline on the installed copy", "Settings → Voice & You → Install offline voice, then restart."],
          ["Image request says no engine available", "Start ComfyUI / Forge, or add a cloud media key."],
          ["GPU runs hot", "Choose ❄ Cool mode, lower Auto-unload above GPU °C, or click Unload local models."],
          ["Phone can't connect", "Same Wi-Fi? Phone access on? Firewall allowed on Private networks? Try each address listed on the PC."],
          ["“App not installed” on the phone", "An older build signed with a different key is installed. Uninstall it first."],
          ["Alt+Space doesn't work", "Another app owns it. S.A.M.M.I. falls back to Ctrl+Alt+Space."],
          ["Sammy misheard you", "Low-confidence transcripts go to the input box. Fix the text and press Enter; set your city and name in Settings to improve recognition."],
        ],
      },
      { type: "p", text: "Logs live in %LOCALAPPDATA%\\S.A.M.M.I\\logs (sammi.log, lifecycle.log, stt-worker.log, and conversations\\YYYY-MM-DD.jsonl)." },
    ],
  },
  {
    id: "updating",
    group: "Help",
    title: "Updating & uninstalling",
    summary: "Install over the old version; your data is kept.",
    blocks: [
      { type: "p", text: "Run a newer SAMMI-Setup-x.y.z.exe over the old one — your data in %LOCALAPPDATA%\\S.A.M.M.I is kept. To uninstall, use Settings → Apps → S.A.M.M.I. → Uninstall. Uninstalling stops S.A.M.M.I. and removes the shortcuts but keeps your data folder; delete it yourself if you want it gone (back up vault\\ and outputs\\ first)." },
      { type: "p", text: "Phone: long-press the app → Uninstall. On the PC, New key in Settings → Phone App revokes old pairings." },
    ],
  },
];

export function sectionText(s: DocSection): string {
  const parts: string[] = [s.title, s.summary];
  for (const b of s.blocks) {
    if (b.type === "p" || b.type === "note") parts.push(b.text);
    else if (b.type === "list") parts.push(...b.items);
    else if (b.type === "table") parts.push(...b.head, ...b.rows.flat());
    else if (b.type === "code") parts.push(b.code);
  }
  return parts.join(" ").toLowerCase();
}
