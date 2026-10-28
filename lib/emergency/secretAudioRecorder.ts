let recorder: MediaRecorder | null = null;
let chunks: Blob[] = [];

export function isSecretAudioRecording(): boolean {
  return recorder != null && recorder.state === "recording";
}

export async function startSecretAudioRecording(): Promise<void> {
  if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    throw new Error("ضبط صوت در این مرورگر پشتیبانی نمی‌شود.");
  }
  if (isSecretAudioRecording()) return;

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  chunks = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  recorder.start(1000);
}

export async function stopSecretAudioRecording(): Promise<Blob | null> {
  if (!recorder) return null;

  const active = recorder;
  return new Promise((resolve) => {
    active.onstop = () => {
      active.stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: active.mimeType || "audio/webm" });
      recorder = null;
      chunks = [];
      resolve(blob.size > 0 ? blob : null);
    };
    if (active.state !== "inactive") {
      active.stop();
    } else {
      resolve(null);
    }
  });
}
