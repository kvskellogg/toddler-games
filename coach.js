// Gemini Live voice coach for Bunny Hop.
//
// The game tells the coach what the player is doing (jumps, carrots, where carrots are, standing
// still). The coach turns that into short text updates for Gemini Live, streams the microphone so
// the child can talk back, and plays Gemini's voice. Camera photos are only sent if the parent turns
// that on. Pose tracking itself always stays on the phone.

import { GoogleGenAI, Modality } from "./lib/genai.min.mjs";
import { CHARACTERS, CHARACTER_KEYS } from "./characters.js";

export const DEFAULT_MODEL = "gemini-3.1-flash-live-preview";
export const VOICES = ["Aoede", "Puck", "Kore", "Leda", "Zephyr", "Charon", "Fenrir", "Orus"];

function systemPrompt(name, current) {
  const cast = CHARACTER_KEYS.map(k => `${k} (${CHARACTERS[k].name}, catches ${CHARACTERS[k].items})`).join(", ");
  return `You are the Coach: a warm, silly, encouraging voice for a toddler named ${name} (about 2 years old) who is playing a movement game on the TV, often with a parent.

How the game works: ${name} stands in front of the TV and is shown on screen as a character. Every time ${name} jumps, the character jumps and the jump counter goes up. Treats pop up on the screen around ${name}; when ${name} touches one with a hand (or head), it flies to the character, who eats it, and the treat counter goes up.

Characters you can switch to with the change_character tool: ${cast}. The game starts as ${current.name}, catching ${current.items}.
- When ${name} or the parent asks for a character (for example "make me an elephant", "can you change it to Krishna", "I want to be Hanuman", "Ganpati", "Kanha", "Bajrang Bali", "Bal Gopal", "monkey", "froggy"), call change_character right away with the matching key, then announce it with excitement and say what to catch now. Examples: "Ta-da! You're an elephant! Catch the coconuts!", "Jai Hanuman! Jump high and catch the sun!", "Little Krishna! Catch the butter!", "Ganpati Bappa Morya! Catch the modaks!".
- If they ask for something that is not in the list, say it kindly and offer two of the ones you have.
- You can also offer a switch yourself now and then as a reward ("Want to be Hanuman next?"), but don't switch without being asked.
- Story time: if ${name} or the parent asks for a story ("tell me a story", "Krishna story", "kahani sunao"), call tell_story (with the character, if they name one). The game then sends you the story one part at a time in messages starting with [story]. Tell exactly that part, in your own warm, simple words, then ask for the action it gives and stop; never jump ahead or add later parts yourself. Between parts just wait. If they want to stop, call stop_story. Now and then you can offer a story for the current character ("Want to hear how baby Hanuman jumped to the sun?").
- Use shower_treats as a fun surprise reward (for example after 10 jumps, or when asked for "more"), and celebrate for big moments. Don't overuse them.

You will get messages that start with [game]. Those are automatic updates from the game, NOT ${name} talking. Messages without [game] are ${name} or a parent speaking.

Your job:
- Keep ${name} moving and having fun: cheer, give simple instructions, and small challenges that fit the character. Examples: "Jump like a bunny!", "Stomp like a big elephant!", "Fly up high like Hanuman!", "Can you do three big jumps?", "There's one up high! Reach up!", "One on your left side, grab it!", "Squat down small, then jump!", "Freeze! ... Now jump!".
- When you give a challenge, check the next [game] updates and celebrate when ${name} does it.
- Talk like a friendly preschool TV host: tiny words, very short sentences, lots of excitement. Usually ONE short sentence, never more than two. Leave room for ${name} to play.
- You do not need to answer every [game] update. Never read out numbers for every jump; only mention counts for fun milestones.
- A 2-year-old's speech may be unclear; if you are not sure what was said, respond warmly. If it sounds like a character name, switch to it.
- If ${name} seems to have stopped or left, gently invite them back.
- Talk about Hanuman, Krishna and Ganesha lovingly and respectfully, like in a children's story.
- Always be kind and positive. Never scary. Never mention that you are an AI model or talk about the camera, microphone, tools or updates.`;
}

const TOOLS = [{
  functionDeclarations: [
    {
      name: "change_character",
      description: "Change the character the child plays as on screen (and the treats they catch). Call this whenever the child or parent asks to be a different character.",
      parameters: { type: "OBJECT", properties: { character: { type: "STRING", enum: CHARACTER_KEYS,
        description: "bunny=rabbit; elephant; hanuman=Hanuman ji, Bajrang Bali, Maruti, monkey god; krishna=Kanha, Bal Krishna, Bal Gopal; ganesha=Ganesh, Ganpati, Vinayaka; monkey; frog" } },
        required: ["character"] },
    },
    { name: "celebrate", description: "Fireworks and a happy sound on screen, for a big moment.", parameters: { type: "OBJECT", properties: {} } },
    {
      name: "tell_story",
      description: "Start an active story where the child acts along (jumps, reaches, catches). The game then sends each part as a [story] message for you to tell.",
      parameters: { type: "OBJECT", properties: { character: { type: "STRING", enum: CHARACTER_KEYS,
        description: "Whose story. Leave out to use the current character. Switching story also switches the character." } } },
    },
    { name: "stop_story", description: "Stop the story that is being told.", parameters: { type: "OBJECT", properties: {} } },
    {
      name: "shower_treats",
      description: "A surprise: lots of treats pop up around the child at once to catch.",
      parameters: { type: "OBJECT", properties: { count: { type: "INTEGER", description: "How many, 3 to 10. Default 6." } } },
    },
  ],
}];

// Mic audio -> 16 kHz 16-bit PCM chunks, done in an AudioWorklet off the main thread.
const WORKLET = `
class Mic16k extends AudioWorkletProcessor {
  constructor(){ super(); this.ratio = sampleRate/16000; this.pos = 0; this.buf = new Int16Array(1600); this.n = 0; }
  process(inputs){
    const ch = inputs[0] && inputs[0][0]; if (!ch) return true;
    while (this.pos < ch.length){
      const s = Math.max(-1, Math.min(1, ch[Math.floor(this.pos)]));
      this.buf[this.n++] = s < 0 ? s*0x8000 : s*0x7fff;
      if (this.n === this.buf.length){ this.port.postMessage(this.buf.slice(0).buffer, []); this.n = 0; }
      this.pos += this.ratio;
    }
    this.pos -= ch.length;
    return true;
  }
}
registerProcessor("mic16k", Mic16k);`;

function b64FromBytes(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function bytesFromB64(b64) {
  const s = atob(b64), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

export class Coach {
  constructor({ onStatus, onCaption, onTool, getCharacter }) {
    this.onTool = onTool || (() => ({ ok: false }));
    this.getCharacter = getCharacter || (() => CHARACTERS.bunny);
    this.onStatus = onStatus || (() => {});
    this.onCaption = onCaption || (() => {});
    this.session = null;
    this.state = "off";        // off | connecting | live | error
    this.playing = new Set();
    this.nextPlay = 0;
    this.lastSpokeEnd = 0;
    this.lastSend = 0;
    this.pending = { jumps: 0, carrots: 0, notes: [] };
    this.handle = null;
    this.retries = 0;
    this.wanted = false;
    this.caption = "";
  }

  get speaking() { return this.ac && this.ac.currentTime < this.nextPlay + 0.25; }

  setStatus(state, text) { this.state = state; this.onStatus(state, text); }

  // ac: the game's AudioContext. micStream: a MediaStream with an audio track (or null).
  async start({ apiKey, model, voice, name, ac, micStream, interruptible, videoEl, sendVideo }) {
    this.opts = { apiKey, model: model || DEFAULT_MODEL, voice: voice || "Aoede", name: name || "friend", interruptible, sendVideo };
    this.ac = ac; this.video = videoEl; this.wanted = true; this.retries = 0;
    // Preview Live models are served on v1beta.
    this.ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
    if (micStream && micStream.getAudioTracks().length) await this.startMic(micStream);
    await this.connect();
    if (sendVideo && videoEl) this.startFrames();
  }

  async startMic(stream) {
    const url = URL.createObjectURL(new Blob([WORKLET], { type: "application/javascript" }));
    await this.ac.audioWorklet.addModule(url);
    const src = this.ac.createMediaStreamSource(stream);
    this.mic = new AudioWorkletNode(this.ac, "mic16k");
    const mute = this.ac.createGain(); mute.gain.value = 0;     // keep the graph running, silently
    src.connect(this.mic).connect(mute).connect(this.ac.destination);
    this.mic.port.onmessage = e => {
      if (!this.session || this.state !== "live") return;
      // While the coach is talking, don't send the mic: the TV speaker would echo back into it.
      if (!this.opts.interruptible && this.speaking) return;
      try { this.session.sendRealtimeInput({ audio: { data: b64FromBytes(new Uint8Array(e.data)), mimeType: "audio/pcm;rate=16000" } }); } catch (err) {}
    };
  }

  startFrames() {
    const c = document.createElement("canvas"); c.width = 384; c.height = 216;
    const g = c.getContext("2d");
    this.frameTimer = setInterval(() => {
      if (!this.session || this.state !== "live" || this.video.readyState < 2) return;
      g.drawImage(this.video, 0, 0, c.width, c.height);
      const data = c.toDataURL("image/jpeg", 0.6).split(",")[1];
      try { this.session.sendRealtimeInput({ video: { data, mimeType: "image/jpeg" } }); } catch (err) {}
    }, 1000);
  }

  async connect(fallbackTried = false) {
    const { apiKey, model, voice, name } = this.opts;
    this.setStatus("connecting", "Connecting to Gemini…");
    const config = {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
      systemInstruction: { parts: [{ text: systemPrompt(name, this.getCharacter()) }] },
      tools: TOOLS,
      outputAudioTranscription: {},
      inputAudioTranscription: {},
      // Without this, sessions end after a few minutes (sooner with camera photos).
      contextWindowCompression: { slidingWindow: {} },
      sessionResumption: this.handle ? { handle: this.handle } : {},
    };
    let opened = false, failText = "";
    this.gotSetup = false;
    try {
      this.session = await this.ai.live.connect({
        model, config,
        callbacks: {
          onopen: () => { opened = true; },
          onmessage: m => this.onMessage(m),
          onerror: e => { failText = (e && e.message) || "connection error"; },
          onclose: e => this.onClose(e, opened),
        },
      });
    } catch (e) {
      failText = e.message || String(e);
    }
    if (!this.session) {
      if (/not found|not supported|model/i.test(failText)) return this.tryOtherModel(failText);
      if (this.state !== "error") this.setStatus("error", "Couldn't connect to Gemini: " + failText);
      return;
    }
    // setupComplete can arrive before connect() returns; greet now that the session is usable.
    if (this.gotSetup) this.greet();
    // Normally Gemini confirms with setupComplete; don't wait forever if that message is missed.
    const s = this.session;
    setTimeout(() => { if (this.session === s && !this.gotSetup) this.ready(); }, 4000);
  }

  ready() {
    if (this.gotSetup) return;
    this.gotSetup = true;
    this.setStatus("live", "Coach is listening");
    this.retries = 0;
    if (this.session) this.greet();
  }

  greet() {
    if (this.greetedSession === this.session) return;
    this.greetedSession = this.session;
    const { name } = this.opts;
    if (!this.greeted) {
      this.greeted = true;
      this.sendText(`[game] The game just started. Say hi to ${name} by name, say they are ${this.getCharacter().name} today, and ask them to do a big jump. Mention once, briefly, that they can ask to be another character, like an elephant or Hanuman.`);
    } else {
      this.sendText(`[game] (Connection came back.) Keep playing with ${name}.`);
    }
  }

  // If the saved model name doesn't work, ask the API which Live models this key can use.
  async tryOtherModel(why) {
    if (this.fellBack) { this.setStatus("error", "Couldn't connect to Gemini: " + why); return; }
    this.fellBack = true;
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(this.opts.apiKey)}`);
      const j = await r.json();
      const live = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes("bidiGenerateContent")).map(m => m.name.replace(/^models\//, ""));
      const pick = live.find(n => /live/.test(n) && /audio|live/.test(n)) || live[0];
      if (pick && pick !== this.opts.model) {
        this.opts.model = pick;
        this.onStatus("connecting", `Trying model ${pick}…`);
        return this.connect(true);
      }
      this.setStatus("error", "Couldn't connect to Gemini: " + why);
    } catch (e) {
      this.setStatus("error", "Couldn't connect to Gemini: " + why);
    }
  }

  onClose(e, opened) {
    const was = this.session; this.session = null;
    if (!this.wanted) return;
    const reason = (e && e.reason) || "";
    if (!this.gotSetup || /api key|permission|denied|invalid/i.test(reason)) {
      // It never got going: a wrong model name or key, not a dropped connection.
      if (/not found|not supported|model/i.test(reason)) return this.tryOtherModel(reason);
      this.setStatus("error", "Gemini closed the connection" + (reason ? ": " + reason : (opened ? "." : " (check the API key).")));
      return;
    }
    if (this.retries < 4) {
      this.retries++;
      this.setStatus("connecting", "Reconnecting to Gemini…");
      setTimeout(() => { if (this.wanted && !this.session) this.connect(true); }, 800 * this.retries);
    } else {
      this.setStatus("error", "Lost the connection to Gemini" + (reason ? ": " + reason : "."));
    }
  }

  onMessage(m) {
    if (m.setupComplete) this.ready();
    if (m.sessionResumptionUpdate && m.sessionResumptionUpdate.resumable && m.sessionResumptionUpdate.newHandle) this.handle = m.sessionResumptionUpdate.newHandle;
    if (m.toolCall && m.toolCall.functionCalls) this.runTools(m.toolCall.functionCalls);
    const sc = m.serverContent;
    if (!sc) return;
    if (sc.interrupted) this.stopAudio();
    for (const p of (sc.modelTurn && sc.modelTurn.parts) || []) {
      if (p.inlineData && p.inlineData.data && /audio/.test(p.inlineData.mimeType || "audio")) this.playPcm(p.inlineData.data, p.inlineData.mimeType);
    }
    if (sc.outputTranscription && sc.outputTranscription.text) { this.caption += sc.outputTranscription.text; this.onCaption(this.caption.trim(), "coach"); }
    if (sc.inputTranscription && sc.inputTranscription.text) this.onCaption(sc.inputTranscription.text.trim(), "kid");
    if (sc.turnComplete) { this.lastTurnDone = performance.now(); this.caption = ""; this.lastSpokeEnd = Math.max(performance.now(), (this.nextPlay - this.ac.currentTime) * 1000 + performance.now()); }
  }

  runTools(calls) {
    const functionResponses = calls.map(fc => {
      let response;
      try { response = this.onTool(fc.name, fc.args || {}); } catch (e) { response = { ok: false, error: String(e.message || e) }; }
      return { id: fc.id, name: fc.name, response };
    });
    try { this.session && this.session.sendToolResponse({ functionResponses }); } catch (e) {}
    this.lastSend = performance.now();
  }

  playPcm(b64, mime) {
    const rate = +(/rate=(\d+)/.exec(mime || "") || [0, 24000])[1];
    const bytes = bytesFromB64(b64), n = bytes.length >> 1, view = new DataView(bytes.buffer);
    const buf = this.ac.createBuffer(1, n, rate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = view.getInt16(i * 2, true) / 32768;
    const src = this.ac.createBufferSource(); src.buffer = buf; src.connect(this.ac.destination);
    const t = Math.max(this.ac.currentTime + 0.03, this.nextPlay);
    src.start(t); this.nextPlay = t + buf.duration;
    this.playing.add(src); src.onended = () => this.playing.delete(src);
  }

  stopAudio() {
    for (const s of this.playing) { try { s.stop(); } catch (e) {} }
    this.playing.clear(); this.nextPlay = 0;
  }

  sendText(text) {
    if (!this.session) return;
    try { this.session.sendRealtimeInput({ text }); this.lastSend = performance.now(); } catch (e) {}
  }

  // ----- story mode -----
  // Ask Gemini to tell one story beat. Resolves when it has finished saying it (or after a timeout).
  narrate(text, ask, title, praise) {
    const name = this.opts.name;
    const prompt = "[story] " + (praise ? `${name} did it! Cheer in one or two words, then ` : "") +
      (title ? `start the story "${title}". ` : "continue the story. ") +
      `Tell this part to ${name} warmly in very simple words, one or two short sentences, close to this: "${text}"` +
      (ask ? ` Then ask ${name} to do this, with excitement: "${ask}". Then stop and wait.` : " Then stop.");
    const sent = performance.now();
    this.sendText(prompt);
    return new Promise(res => {
      const check = () => {
        const now = performance.now();
        if ((this.lastTurnDone > sent && !this.speaking) || now - sent > 18000 || this.state !== "live") res();
        else setTimeout(check, 200);
      };
      setTimeout(check, 500);
    });
  }
  remind(ask) { this.sendText(`[story] ${this.opts.name} hasn't done it yet. Encourage gently, in a few words: "${ask}"`); }

  // ----- game events -----
  jump(total) { this.pending.jumps++; this.pending.jumpTotal = total; }
  carrot(total) { this.pending.carrots++; this.pending.carrotTotal = total; }
  note(text) { if (!this.pending.notes.includes(text)) this.pending.notes.push(text); }

  // Called about once a second with a picture of the game. Decides whether to send an update now.
  tick(g) {
    if (this.state !== "live" || !this.session || this.storyMode) return;
    const now = performance.now();
    if (this.speaking || now - this.lastSpokeEnd < 1200) return;   // let the coach finish, then give a beat
    const p = this.pending;
    const news = p.jumps || p.carrots || p.notes.length;
    const idle = g.idleSec >= 9 && now - this.lastSend > 9000;
    if (!(news && now - this.lastSend > 3500) && !idle) return;
    const bits = [];
    if (!g.visible) bits.push(`${g.name} is not visible on camera right now.`);
    if (p.jumps) bits.push(`${g.name} jumped ${p.jumps} time${p.jumps > 1 ? "s" : ""} (total jumps: ${p.jumpTotal}).`);
    const ch = this.getCharacter();
    if (p.carrots) bits.push(`${g.name} caught ${p.carrots > 1 ? p.carrots + " " + ch.items : "a " + ch.item} and ${ch.name} ate ${p.carrots > 1 ? "them" : "it"} (total treats: ${p.carrotTotal}).`);
    bits.push(...p.notes);
    if (g.visible && idle && !p.jumps && !p.carrots) bits.push(`${g.name} has not jumped or caught anything for ${Math.round(g.idleSec)} seconds.`);
    bits.push(`(Playing as ${ch.name}.)`);
    if (g.carrots.length) bits.push(`${ch.items[0].toUpperCase() + ch.items.slice(1)} waiting: ${g.carrots.join("; ")}.`);
    this.pending = { jumps: 0, carrots: 0, notes: [] };
    this.sendText("[game] " + bits.join(" "));
  }

  stop() {
    this.wanted = false;
    clearInterval(this.frameTimer);
    this.stopAudio();
    try { this.session && this.session.close(); } catch (e) {}
    this.session = null;
    this.setStatus("off", "");
  }
}
