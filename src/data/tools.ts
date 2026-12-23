/**
 * The 49 tools registered in S.A.M.M.I/src/main/tools/*.ts, with examples from
 * Guide/SAMMI_User_Manual.md §13. Tier "dynamic" = read/list actions run
 * immediately (Tier 1); the destructive variant pauses for approval (Tier 2).
 */
export type Tier = 1 | 2 | "dynamic";

export interface ToolInfo {
  name: string;
  desc: string;
  tier: Tier;
  examples: string[];
}

export interface ToolCategory {
  id: string;
  title: string;
  tools: ToolInfo[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "os",
    title: "Window & OS control",
    tools: [
      { name: "open_app", desc: "Open apps, This PC, drives, folders, Settings pages or a URL by name.", tier: "dynamic", examples: ["Open Chrome", "Open E drive", "notepad kholo", "ক্যালকুলেটর খোলো"] },
      { name: "close_app", desc: "Quit an app gracefully; force-kill only when asked.", tier: 2, examples: ["Close Spotify", "notepad bondho koro"] },
      { name: "window_control", desc: "List, focus, minimize, maximize, restore or snap windows.", tier: 1, examples: ["Focus VS Code", "Snap Chrome to the left"] },
      { name: "set_volume", desc: "Get/set master volume, step it, mute or unmute.", tier: 1, examples: ["Set volume to 40", "volume komao"] },
      { name: "set_brightness", desc: "Get/set built-in display brightness.", tier: 1, examples: ["Dim the screen", "brightness barao"] },
      { name: "toggle_system_setting", desc: "Turn Dark Mode, Wi-Fi or Bluetooth on/off.", tier: 2, examples: ["Turn on dark mode", "wifi off koro"] },
      { name: "send_hotkey", desc: "Press a shortcut in the active window.", tier: "dynamic", examples: ["Press control S", "Pause the music"] },
      { name: "clipboard", desc: "Read or write clipboard text.", tier: 1, examples: ["What's on my clipboard?"] },
    ],
  },
  {
    id: "hardware",
    title: "Hardware diagnostics & optimization",
    tools: [
      { name: "system_telemetry", desc: "Live CPU, RAM, GPU/VRAM, temperatures, disks and network.", tier: 1, examples: ["How is my PC doing?", "GPU usage koto?", "আমার র‍্যাম কত ব্যবহার হচ্ছে?"] },
      { name: "memory_report", desc: "Diagnose high RAM: grouped consumers, loaded models, growth hints.", tier: 1, examples: ["What is eating my RAM?", "kon app beshi memory nicche?"] },
      { name: "optimize_memory", desc: "Unload S.A.M.M.I.'s own models; never touches other apps.", tier: 1, examples: ["Free up your RAM"] },
      { name: "top_processes", desc: "Top processes by CPU or memory.", tier: 1, examples: ["Top CPU processes"] },
      { name: "event_log_errors", desc: "Recent Event Viewer errors, critical events and crashes.", tier: 1, examples: ["Why did my PC crash?", "kono crash hoyeche?"] },
      { name: "disk_analyzer", desc: "Drive free space; deep scan of what's taking space.", tier: 1, examples: ["What is taking space in my Downloads?"] },
      { name: "startup_programs", desc: "List or disable programs that start with Windows.", tier: "dynamic", examples: ["What runs at startup?", "Disable Discord from startup"] },
      { name: "clean_temp_files", desc: "Dry-run scan or safe delete of old temp files only.", tier: "dynamic", examples: ["Clean my temp files", "temp file clean koro"] },
      { name: "network_diagnostics", desc: "Ping, DNS lookup, adapters and connectivity check.", tier: 1, examples: ["Is my internet working?", "net slow keno?"] },
      { name: "windows_service", desc: "Check, list or restart Windows services.", tier: "dynamic", examples: ["Restart the Windows Audio service"] },
    ],
  },
  {
    id: "memory",
    title: "Memory vault & files",
    tools: [
      { name: "vault_search", desc: "Hybrid semantic + keyword search across the Markdown vault.", tier: 1, examples: ["Search my notes for docker", "amar notes e python niye ki ache?"] },
      { name: "sammi_help", desc: "Answers questions about S.A.M.M.I. itself from her own manuals (offline RAG).", tier: 1, examples: ["How do I turn on the wake word?", "sammi er wake word kivabe chalu korbo?", "স্যামি কীভাবে বন্ধ করব?"] },
      { name: "vault_read_note", desc: "Read a vault note by path or name.", tier: 1, examples: ["Open today's daily note"] },
      { name: "vault_write_note", desc: "Create a Markdown note in the vault.", tier: 1, examples: ["Save this as a knowledge note about React hooks"] },
      { name: "vault_update_note", desc: "Append safely, or replace text (needs approval).", tier: "dynamic", examples: ["Add to my thesis note: chapter 2 done"] },
      { name: "remember_preference", desc: "Remember a preference or personal fact permanently.", tier: 1, examples: ["Remember that I prefer dark themes", "mone rakho ami cha beshi pochondo kori"] },
      { name: "list_memories", desc: "Show everything Sammy remembers about you.", tier: 1, examples: ["What do you remember about me?"] },
      { name: "forget_preference", desc: "Forget facts (reversible archive); \"*\" needs approval.", tier: "dynamic", examples: ["Forget that I like dark themes", "oita bhule jao"] },
      { name: "local_file_search", desc: "Find files by name or content in your folders.", tier: 1, examples: ["Find my resume PDF", "Downloads e setup file khujo"] },
      { name: "file_organize", desc: "Move, rename or archive — never deletes, refuses system folders.", tier: 2, examples: ["Rename report.docx to report-final.docx"] },
    ],
  },
  {
    id: "developer",
    title: "Developer & terminal",
    tools: [
      { name: "run_shell", desc: "PowerShell/CMD: read-only runs now, mutating commands need approval.", tier: "dynamic", examples: ["Run ipconfig", "What node version do I have?"] },
      { name: "git_inspect", desc: "Repo status, diff, history and branches.", tier: 1, examples: ["Show the last 5 commits", "git status dekhao"] },
      { name: "tail_log", desc: "Last N lines of a log, optionally filtered.", tier: 1, examples: ["Show errors in H:\\app\\server.log"] },
      { name: "localhost_ports", desc: "Listening TCP ports with the owning process.", tier: 1, examples: ["What is running on port 3000?"] },
      { name: "run_project_script", desc: "Run npm/pnpm/yarn, pytest, cargo or dotnet scripts.", tier: "dynamic", examples: ["Run the tests in H:\\code\\api"] },
    ],
  },
  {
    id: "web",
    title: "Live web research",
    tools: [
      { name: "web_search", desc: "Search the live web with cited sources.", tier: 1, examples: ["Latest Ollama release?", "ajker khobor ki?"] },
      { name: "read_webpage", desc: "Fetch and summarise a page, citing the URL.", tier: 1, examples: ["Summarize https://ollama.com/blog"] },
      { name: "weather", desc: "Real-time weather and 3-day forecast (Open-Meteo).", tier: 1, examples: ["What's the weather in Dhaka?", "আজকের আবহাওয়া কেমন?"] },
      { name: "market_rates", desc: "Crypto, currency and stock quotes.", tier: 1, examples: ["USD to BDT rate", "dollar er rate koto?"] },
    ],
  },
  {
    id: "productivity",
    title: "Productivity & scheduler",
    tools: [
      { name: "draft_message", desc: "Draft emails/messages; sending needs approval.", tier: "dynamic", examples: ["Draft an email to my professor asking for an extension"] },
      { name: "create_reminder", desc: "Reminders and timers with spoken alerts.", tier: 1, examples: ["Remind me to call mom at 8pm", "10 minute por amake mone koriye dio"] },
      { name: "calendar_note", desc: "Daily-note entry plus an .ics invite.", tier: 1, examples: ["Add a team meeting Friday at 3pm"] },
      { name: "background_routine", desc: "Thermal watchdog, RAM watchdog, daily brief.", tier: 1, examples: ["Turn on the thermal watchdog"] },
      { name: "get_datetime", desc: "Local date, time, weekday and timezone.", tier: 1, examples: ["koyta baje?", "আজ কী বার?"] },
    ],
  },
  {
    id: "vision",
    title: "Multimodal vision",
    tools: [
      { name: "screen_vision", desc: "Capture a window or monitor and analyse it.", tier: 1, examples: ["What's this error on my screen?", "screen e ki dekhacche bolo"] },
      { name: "camera_vision", desc: "Analyse a webcam frame.", tier: 1, examples: ["What am I holding?", "camera diye dekho eta ki"] },
    ],
  },
  {
    id: "media",
    title: "Image & video creation",
    tools: [
      { name: "generate_image", desc: "Text-to-image, local (ComfyUI/Forge) or cloud providers.", tier: 1, examples: ["Create an image of a cyberpunk Dhaka street at night", "Ekta biral er chobi banao"] },
      { name: "upscale_image", desc: "Upscale to 1024 / 2048 / 4K with Real-ESRGAN.", tier: 1, examples: ["Upscale that image to 4K"] },
      { name: "restyle_image", desc: "Local img2img: restyle while keeping composition.", tier: 1, examples: ["Make that picture look like a watercolor painting"] },
      { name: "generate_video", desc: "Text-to-video: Veo, fal, Luma, Runway, ComfyUI or FFmpeg storyboard.", tier: 1, examples: ["Make a 10 second vertical video of a rocket launch"] },
      { name: "media_gallery", desc: "List or open generated images and videos.", tier: 1, examples: ["Open the last video you made"] },
    ],
  },
];

export const TOOL_COUNT = TOOL_CATEGORIES.reduce((n, c) => n + c.tools.length, 0);
