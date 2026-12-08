export type CameraErrorKind = "denied" | "unavailable";

export class CameraError extends Error {
  constructor(
    readonly kind: CameraErrorKind,
    options?: { cause?: unknown },
  ) {
    super(kind === "denied" ? "Camera access was denied." : "No camera is available.", options);
    this.name = "CameraError";
  }
}

interface BarcodeDetectorLike {
  detect(source: CanvasImageSource): Promise<Array<{ rawValue: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options: { formats: string[] }) => BarcodeDetectorLike;
  }
}

type FrameDecoder = (video: HTMLVideoElement) => Promise<string | null>;

const SCAN_INTERVAL_MS = 250;
const FALLBACK_FRAME_WIDTH = 480;

function createNativeDecoder(): FrameDecoder | null {
  if (typeof window.BarcodeDetector !== "function") {
    return null;
  }
  const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
  return async (video) => {
    const codes = await detector.detect(video);
    return codes[0]?.rawValue ?? null;
  };
}

/** jsQR fallback for browsers without BarcodeDetector (Safari, Firefox). Loaded on demand. */
async function createJsQrDecoder(): Promise<FrameDecoder> {
  const { default: jsQR } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    throw new Error("Canvas 2D context is not available for QR decoding.");
  }
  const utf8Decoder = new TextDecoder("utf-8");

  return async (video) => {
    const width = FALLBACK_FRAME_WIDTH;
    const height = Math.round((video.videoHeight / video.videoWidth) * width);
    canvas.width = width;
    canvas.height = height;
    context.drawImage(video, 0, 0, width, height);
    const result = jsQR(context.getImageData(0, 0, width, height).data, width, height, {
      inversionAttempts: "dontInvert",
    });
    if (!result) {
      return null;
    }
    // jsQR guesses the text encoding; Parsly codes are always UTF-8.
    return utf8Decoder.decode(new Uint8Array(result.binaryData));
  };
}

/**
 * Streams the rear camera into a video element and reports the first QR code found.
 * The stream stops on detection, on `stop()` and when the owning scope is disposed.
 */
export function useQrScanner(onDetected: (text: string) => void) {
  let stream: MediaStream | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  let isDecoding = false;
  let isDisposed = false;

  function stop() {
    clearInterval(timer);
    timer = undefined;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
  }

  async function requestStream(): Promise<MediaStream> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new CameraError("unavailable");
    }
    try {
      return await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
    } catch (error) {
      const isMissing = error instanceof DOMException && error.name === "NotFoundError";
      throw new CameraError(isMissing ? "unavailable" : "denied", { cause: error });
    }
  }

  /** Throws `CameraError` when the camera cannot be used. */
  async function start(video: HTMLVideoElement) {
    stop();
    const newStream = await requestStream();
    // The screen may have closed while the permission prompt was open.
    if (isDisposed) {
      newStream.getTracks().forEach((track) => track.stop());
      return;
    }
    stream = newStream;
    video.srcObject = stream;
    await video.play().catch((error: unknown) => {
      // Autoplay of a muted inline video may still be rejected; frames keep arriving.
      console.warn("Camera preview could not start playing.", error);
    });

    const decodeFrame = createNativeDecoder() ?? (await createJsQrDecoder());
    timer = setInterval(async () => {
      if (isDecoding || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        return;
      }
      isDecoding = true;
      try {
        const text = await decodeFrame(video);
        if (text !== null && stream) {
          stop();
          onDetected(text);
        }
      } catch (error) {
        console.error("QR frame decoding failed.", error);
      } finally {
        isDecoding = false;
      }
    }, SCAN_INTERVAL_MS);
  }

  onScopeDispose(() => {
    isDisposed = true;
    stop();
  });

  return { start, stop };
}
