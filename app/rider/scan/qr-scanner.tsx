"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Html5Qrcode } from "html5-qrcode";
import { resolveRiderQrToken } from "@/lib/rider/qr-actions";

export default function RiderQrScanner() {
  const router = useRouter();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);
  const [message, setMessage] = useState("Starting camera...");
  const [starting, setStarting] = useState(true);

  useEffect(() => {
    let active = true;
    let scanner: Html5Qrcode | null = null;

    async function startScanner() {
      try {
        scanner = new Html5Qrcode("rider-qr-reader");
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          async (decodedText) => {
            if (processingRef.current) return;
            processingRef.current = true;

            setMessage("Verifying this delivery...");

            try {
              const parsedUrl = (() => {
                try {
                  return new URL(decodedText);
                } catch {
                  return null;
                }
              })();

              let token = decodedText.trim();

              if (parsedUrl) {
                const match = parsedUrl.pathname.match(
                  /\/track\/([a-fA-F0-9]{64})/
                );
                token = match?.[1] ?? "";
              }

              const result = await resolveRiderQrToken(token);

              if (!active) return;

              if (!result.success || !result.orderId) {
                processingRef.current = false;
                setMessage(result.message ?? "This QR code could not be verified.");
                return;
              }

              setMessage("Delivery verified. Opening order...");

              try {
                await scanner?.stop();
              } catch {
                // Scanner may already have stopped.
              }

              router.push(`/rider/deliveries/${result.orderId}`);
            } catch {
              processingRef.current = false;
              if (active) {
                setMessage("Could not verify this QR code. Please try again.");
              }
            }
          },
          () => {
            // Ignore individual frame decode failures.
          }
        );

        if (active) {
          setStarting(false);
          setMessage("Point your camera at the customer's tracking QR code.");
        }
      } catch {
        if (active) {
          setStarting(false);
          setMessage(
            "Camera could not start. Allow camera access and use a secure HTTPS connection."
          );
        }
      }
    }

    startScanner();

    return () => {
      active = false;

      if (scanner) {
        scanner.stop()
          .catch(() => undefined)
          .finally(() => {
            scanner?.clear();
          });
      }
    };
  }, [router]);

  return (
    <section className="space-y-4">
      <div className="rounded-xl border bg-white p-4">
        <div id="rider-qr-reader" className="w-full overflow-hidden" />
        <p role="status" className="mt-3 text-sm text-slate-600">
          {starting ? "Preparing camera..." : message}
        </p>
      </div>

      <p className="text-xs text-slate-500">
        Only orders assigned to your rider account can be opened using this scanner.
        You must still complete the normal payment and delivery confirmation steps.
      </p>
    </section>
  );
}