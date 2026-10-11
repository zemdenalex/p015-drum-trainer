// Запись с микрофона: AudioWorklet собирает сырые отсчёты без обработки (AGC, шумодав и эхоподавитель выключены).
import { ensureRunning } from './engine';

const WORKLET_SRC = `
class Rec extends AudioWorkletProcessor {
  constructor() { super(); this.n = 0; this.pk = 0; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch && ch.length) {
      this.port.postMessage(ch.slice(0));
    }
    return true;
  }
}
registerProcessor('drum-rec', Rec);
`;

export interface MicSession {
  stop(): Promise<{ samples: Float32Array; sampleRate: number }>;
  cancel(): void;
  /** Текущий пиковый уровень 0..1 (за последние ~100 мс) */
  level(): number;
  /** Сколько отсчётов записано к этому моменту */
  position(): number;
  sampleRate: number;
}

export async function listInputs(): Promise<{ id: string; label: string }[]> {
  try {
    const devs = await navigator.mediaDevices.enumerateDevices();
    return devs.filter((d) => d.kind === 'audioinput').map((d, i) => ({ id: d.deviceId, label: d.label || `Input ${i + 1}` }));
  } catch {
    return [];
  }
}

export class MicError extends Error {
  constructor(public code: 'denied' | 'nodevice' | 'unsupported' | 'other', msg?: string) {
    super(msg ?? code);
  }
}

let workletLoaded = false;

export async function startMic(deviceId?: string): Promise<MicSession> {
  if (!navigator.mediaDevices?.getUserMedia) throw new MicError('unsupported');
  const ctx = await ensureRunning();
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: deviceId ? { exact: deviceId } : undefined,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
      },
    });
  } catch (e) {
    const name = (e as DOMException)?.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') throw new MicError('denied');
    if (name === 'NotFoundError' || name === 'OverconstrainedError') throw new MicError('nodevice');
    throw new MicError('other', String(e));
  }
  if (!workletLoaded) {
    const url = URL.createObjectURL(new Blob([WORKLET_SRC], { type: 'text/javascript' }));
    try {
      await ctx.audioWorklet.addModule(url);
      workletLoaded = true;
    } catch (e) {
      stream.getTracks().forEach((t) => t.stop());
      throw new MicError('other', String(e));
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  let src: MediaStreamAudioSourceNode | null = null;
  let node: AudioWorkletNode | null = null;
  let mute: GainNode | null = null;
  try {
    src = ctx.createMediaStreamSource(stream);
    node = new AudioWorkletNode(ctx, 'drum-rec', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
    mute = ctx.createGain();
    mute.gain.value = 0;
    src.connect(node).connect(mute).connect(ctx.destination);
  } catch (e) {
    stream.getTracks().forEach((t) => t.stop());
    throw new MicError('other', String(e));
  }
  const nodeR = node;
  const srcR = src;
  const muteR = mute;

  const chunks: Float32Array[] = [];
  let total = 0;
  let recent = 0;
  let recentAt = 0;
  nodeR.port.onmessage = (e: MessageEvent<Float32Array>) => {
    chunks.push(e.data);
    total += e.data.length;
    let pk = 0;
    for (let i = 0; i < e.data.length; i++) pk = Math.max(pk, Math.abs(e.data[i]));
    const now = performance.now();
    if (now - recentAt > 100 || pk > recent) {
      recent = pk;
      recentAt = now;
    }
  };

  const close = () => {
    nodeR.port.onmessage = null;
    srcR.disconnect();
    nodeR.disconnect();
    muteR.disconnect();
    stream.getTracks().forEach((t) => t.stop());
  };

  return {
    sampleRate: ctx.sampleRate,
    position: () => total,
    level: () => (performance.now() - recentAt < 250 ? recent : 0),
    cancel: close,
    async stop() {
      close();
      const out = new Float32Array(total);
      let o = 0;
      for (const c of chunks) {
        out.set(c, o);
        o += c.length;
      }
      return { samples: out, sampleRate: ctx.sampleRate };
    },
  };
}
