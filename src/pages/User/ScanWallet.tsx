import { PaymentHeader, paymentAction, paymentScreen, paymentStep } from "@/components/PaymentFlow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, ImageUp, ScanLine } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

async function readQr(canvas: HTMLCanvasElement, source: ImageBitmap | HTMLVideoElement) {
  const width = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
  const height = source instanceof HTMLVideoElement ? source.videoHeight : source.height;
  if (!width || !height) return;
  const scale = Math.min(1, 800 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Image reader unavailable");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const { default: jsQR } = await import("jsqr");
  return jsQR(data, canvas.width, canvas.height)?.data;
}

export default function ScanWallet() {
  const navigate = useNavigate();
  const cameraView = useRef<HTMLVideoElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [manual, setManual] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const active = useRef(false);
  const cameraAvailable = typeof navigator.mediaDevices?.getUserMedia === "function";

  const openPayment = useCallback((value: string) => {
    const wallet = value.trim().replace(/^nimble:wallet:/i, "");
    if (!/^(?:\+?\d{10,24}|[a-f0-9]{24})$/i.test(wallet)) {
      setError("Enter a valid Nimble wallet ID or phone number.");
      return;
    }
    navigate("/user/send-money?" + new URLSearchParams({ wallet, source: "scan" }).toString());
  }, [navigate]);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  useEffect(() => {
    if (!cameraOpen) return;
    const preview = cameraView.current;
    if (!preview) return;
    let stream: MediaStream | undefined;
    let timer: number | undefined;
    let stopped = false;
    const canvas = document.createElement("canvas");

    async function start(video: HTMLVideoElement) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (stopped) { stream.getTracks().forEach(track => track.stop()); return; }
        video.srcObject = stream;
        await video.play();

        async function poll() {
          if (stopped) return;
          try {
            const result = await readQr(canvas, video);
            if (stopped) return;
            if (result) {
              setCameraOpen(false);
              openPayment(result);
              return;
            }
            timer = window.setTimeout(() => void poll(), 300);
          } catch {
            if (!stopped) {
              setError("Could not read the camera. Try a QR image or enter an ID.");
              setCameraOpen(false);
            }
          }
        }

        void poll();
      } catch {
        if (!stopped) {
          setError("Could not open the camera. Try a QR image or enter an ID.");
          setCameraOpen(false);
        }
      }
    }

    void start(preview);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach(track => track.stop());
      preview.srcObject = null;
    };
  }, [cameraOpen, openPayment]);

  async function read(file: File) {
    setCameraOpen(false);
    setError("");
    setReading(true);
    try {
      const bitmap = await createImageBitmap(file);
      try {
        const result = await readQr(document.createElement("canvas"), bitmap);
        if (!active.current) return;
        if (result) openPayment(result);
        else setError("No QR code was found in that image.");
      } finally { bitmap.close(); }
    } catch {
      if (active.current) setError("Could not read that image. Enter the wallet ID instead.");
    } finally {
      if (active.current) setReading(false);
    }
  }

  return <main className={paymentScreen}>
    <PaymentHeader title="Scan & Pay" back={manual ? () => { setManual(false); setError(""); } : "/user/overview"} />
    {manual ? <form className={paymentStep} onSubmit={event => { event.preventDefault(); openPayment(code); }}>
      <label className="grid gap-2 text-sm font-bold">Wallet ID or phone number
        <Input required value={code} onChange={event => { setCode(event.target.value); setError(""); }} className="h-13 rounded-xl bg-card" />
      </label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className={paymentAction}>Continue</Button>
    </form> : <div className={paymentStep}>
      <div className="relative grid min-h-64 flex-1 place-items-center overflow-hidden rounded-3xl bg-[#171325] text-white">
        {cameraOpen && <video ref={cameraView} className="absolute inset-0 size-full object-cover" muted playsInline aria-label="Camera preview" />}
        <ScanLine aria-hidden="true" className="relative size-40 text-[#b8a7ff]" strokeWidth={.65} />
        <p className="absolute bottom-3 rounded-full bg-black/55 px-3 py-1 text-xs">Align a Nimble QR code inside the frame</p>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="grid gap-2">
        <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-input bg-card px-3 text-sm font-semibold focus-within:ring-2 focus-within:ring-ring">
          <ImageUp aria-hidden="true" className="size-4" />{reading ? "Reading image…" : "Upload QR image"}
          <input type="file" className="sr-only" accept="image/*" disabled={reading} onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void read(file);
          }} />
        </label>
        <Button type="button" variant={cameraAvailable ? "ghost" : "default"} disabled={reading} className="min-h-11 rounded-full" onClick={() => {
          setCameraOpen(false); setManual(true); setError("");
        }}>Enter wallet ID</Button>
        {cameraAvailable && <Button type="button" disabled={reading} className={paymentAction} onClick={() => {
          setError(""); setCameraOpen(open => !open);
        }}><Camera aria-hidden="true" />{cameraOpen ? "Stop camera" : "Open camera"}</Button>}
      </div>
    </div>}
  </main>;
}
