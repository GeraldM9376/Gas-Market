"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function OrderQRCode({
  value,
  size = 240,
}: {
  value: string;
  size?: number;
}) {
  const [image, setImage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#111827",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setImage(url);
      })
      .catch(() => {
        if (active) setError("QR code could not be generated.");
      });

    return () => {
      active = false;
    };
  }, [value, size]);

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!image) {
    return (
      <div className="flex h-60 w-60 items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-500">
        Generating QR code...
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-center gap-3 rounded-xl border bg-white p-4">
      <img
        src={image}
        alt="Private order tracking QR code"
        width={size}
        height={size}
        className="h-auto max-w-full"
      />
      <p className="text-center text-xs text-slate-500">
        Scan to open this order's tracking page
      </p>
      <button
        type="button"
        onClick={() => {
          const link = document.createElement("a");
          link.href = image;
          link.download = "gas-market-order-qr.png";
          link.click();
        }}
        className="rounded-lg border px-4 py-2 text-sm font-semibold"
      >
        Download QR code
      </button>
    </div>
  );
}