import type { GhostReplay, ReplayCodecPort, ReplayFrame } from "@typerun/contracts";

const B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const B64_LOOKUP = new Uint8Array(128).fill(255);
for (let i = 0; i < B64_ALPHABET.length; i += 1) {
  B64_LOOKUP[B64_ALPHABET.charCodeAt(i)] = i;
}

function toBase64Url(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i] ?? 0;
    const b1 = i + 1 < bytes.length ? (bytes[i + 1] ?? 0) : 0;
    const b2 = i + 2 < bytes.length ? (bytes[i + 2] ?? 0) : 0;
    const triplet = (b0 << 16) | (b1 << 8) | b2;
    out += B64_ALPHABET[(triplet >> 18) & 63];
    out += B64_ALPHABET[(triplet >> 12) & 63];
    if (i + 1 < bytes.length) out += B64_ALPHABET[(triplet >> 6) & 63];
    if (i + 2 < bytes.length) out += B64_ALPHABET[triplet & 63];
  }
  return out;
}

function fromBase64Url(input: string): Uint8Array | null {
  if (input.length === 0 || input.length % 4 === 1) return null;
  const out: number[] = [];
  for (let i = 0; i < input.length; i += 4) {
    const c0 = input.charCodeAt(i);
    const c1 = input.charCodeAt(i + 1);
    const c2 = i + 2 < input.length ? input.charCodeAt(i + 2) : -1;
    const c3 = i + 3 < input.length ? input.charCodeAt(i + 3) : -1;

    const v0 = c0 < 128 ? (B64_LOOKUP[c0] ?? 255) : 255;
    const v1 = c1 < 128 ? (B64_LOOKUP[c1] ?? 255) : 255;
    const v2 = c2 === -1 ? 0 : c2 < 128 ? (B64_LOOKUP[c2] ?? 255) : 255;
    const v3 = c3 === -1 ? 0 : c3 < 128 ? (B64_LOOKUP[c3] ?? 255) : 255;
    if (v0 === 255 || v1 === 255 || v2 === 255 || v3 === 255) return null;

    const triplet = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;
    out.push((triplet >> 16) & 255);
    if (c2 !== -1) out.push((triplet >> 8) & 255);
    if (c3 !== -1) out.push(triplet & 255);
  }
  return new Uint8Array(out);
}

interface CompactPayload {
  v: 1;
  s: string;
  l: string;
  w: number;
  a: number;
  d: number;
  f: [number, number, number][];
}

function isValidFrameTuple(item: unknown): item is [number, number, number] {
  return (
    Array.isArray(item) &&
    item.length === 3 &&
    typeof item[0] === "number" &&
    Number.isFinite(item[0]) &&
    typeof item[1] === "number" &&
    Number.isFinite(item[1]) &&
    typeof item[2] === "number" &&
    Number.isFinite(item[2])
  );
}

function encodeUtf8(str: string): Uint8Array {
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i += 1) {
    let code = str.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = 0x10000 + (((code - 0xd800) << 10) | (next - 0xdc00));
        i += 1;
        bytes.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 0x3f),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
      }
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }
  return new Uint8Array(bytes);
}

function decodeUtf8(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; ) {
    const b0 = bytes[i]!;
    if (b0 < 0x80) {
      out += String.fromCharCode(b0);
      i += 1;
    } else if ((b0 & 0xe0) === 0xc0 && i + 1 < bytes.length) {
      const b1 = bytes[i + 1]!;
      out += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f));
      i += 2;
    } else if ((b0 & 0xf0) === 0xe0 && i + 2 < bytes.length) {
      const b1 = bytes[i + 1]!;
      const b2 = bytes[i + 2]!;
      out += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f));
      i += 3;
    } else if ((b0 & 0xf8) === 0xf0 && i + 3 < bytes.length) {
      const b1 = bytes[i + 1]!;
      const b2 = bytes[i + 2]!;
      const b3 = bytes[i + 3]!;
      const cp =
        (((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f)) - 0x10000;
      out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      i += 4;
    } else {
      i += 1;
    }
  }
  return out;
}

export function createReplayCodec(): ReplayCodecPort {
  return {
    encodeToHash(replay: GhostReplay): string {
      const payload: CompactPayload = {
        v: 1,
        s: replay.snippetId,
        l: replay.label,
        w: replay.netWpm,
        a: replay.accuracyPercent,
        d: Math.round(replay.durationMs),
        f: replay.frames.map((fr) => [
          Math.round(fr.elapsedMs),
          fr.cursorIndex,
          Math.round(fr.progressPercent * 10) / 10
        ])
      };
      const json = JSON.stringify(payload);
      return `#ghost=${toBase64Url(encodeUtf8(json))}`;
    },

    decodeFromHash(hash: string): GhostReplay | null {
      const trimmed = hash.trim();
      const token = trimmed.startsWith("#ghost=")
        ? trimmed.slice(7)
        : trimmed.startsWith("ghost=")
          ? trimmed.slice(6)
          : trimmed;
      if (!token) return null;

      const bytes = fromBase64Url(token);
      if (!bytes) return null;

      try {
        const parsed = JSON.parse(decodeUtf8(bytes)) as Partial<CompactPayload>;
        if (
          parsed.v !== 1 ||
          typeof parsed.s !== "string" ||
          typeof parsed.l !== "string" ||
          typeof parsed.w !== "number" ||
          typeof parsed.a !== "number" ||
          typeof parsed.d !== "number" ||
          !Array.isArray(parsed.f)
        ) {
          return null;
        }
        const frames: ReplayFrame[] = [];
        for (const row of parsed.f) {
          if (!isValidFrameTuple(row)) return null;
          frames.push({
            elapsedMs: row[0],
            cursorIndex: row[1],
            progressPercent: row[2]
          });
        }
        return {
          version: 1,
          snippetId: parsed.s,
          label: parsed.l,
          netWpm: parsed.w,
          accuracyPercent: parsed.a,
          durationMs: parsed.d,
          frames
        };
      } catch {
        return null;
      }
    }
  };
}
