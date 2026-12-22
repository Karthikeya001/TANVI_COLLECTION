"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import QRCode from "qrcode";
import { Download, ExternalLink, Sparkles } from "lucide-react";

export function BrandedQrCard({
  defaultPath = "/collections",
  title = "Scan • Explore • Shop on WhatsApp",
  subtitle = "Scan with any phone camera to browse full saree looks, measurements & 1-click WhatsApp enquiry",
  label = "Full Boutique Catalog",
  whatsappNumber = "",
}: {
  defaultPath?: string;
  title?: string;
  subtitle?: string;
  label?: string;
  whatsappNumber?: string;
}) {
  const [targetUrl, setTargetUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    const origin = window.location.origin;
    const sep = defaultPath.includes("?") ? "&" : "?";
    setTargetUrl(`${origin}${defaultPath}${sep}src=qr`);
  }, [defaultPath]);

  useEffect(() => {
    if (!targetUrl) return;
    QRCode.toDataURL(targetUrl, {
      width: 600,
      margin: 2,
      color: {
        dark: "#5A0F26",
        light: "#FFFAF3",
      },
      errorCorrectionLevel: "H",
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [targetUrl]);

  const downloadBrandedPoster = async () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1240;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm ivory background
    ctx.fillStyle = "#FBF3E8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer gold border
    ctx.strokeStyle = "#A8864A";
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    // Load logo & QR
    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new window.Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = src;
      });

    try {
      const [logoImg, qrImg] = await Promise.all([
        loadImg("/images/tanvi-logo.webp"),
        loadImg(qrDataUrl),
      ]);

      // Circular logo
      ctx.save();
      ctx.beginPath();
      ctx.arc(450, 145, 58, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(logoImg, 392, 87, 116, 116);
      ctx.restore();
      ctx.strokeStyle = "#A8864A";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(450, 145, 58, 0, Math.PI * 2);
      ctx.stroke();

      // Brand Name
      ctx.fillStyle = "#7B1E3A";
      ctx.textAlign = "center";
      ctx.font = "600 54px Georgia, serif";
      ctx.fillText("Tanvi Collections", 450, 260);

      ctx.fillStyle = "#A8864A";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("WEAR YOUR VIBE  •  SECUNDERABAD", 450, 302);

      ctx.fillStyle = "#3B1C22";
      ctx.font = "600 32px Georgia, serif";
      ctx.fillText(title, 450, 368);

      // QR card
      ctx.fillStyle = "#FFFAF3";
      ctx.fillRect(190, 410, 520, 520);
      ctx.strokeStyle = "#A8864A";
      ctx.lineWidth = 3;
      ctx.strokeRect(190, 410, 520, 520);
      ctx.drawImage(qrImg, 215, 435, 470, 470);

      // Label pill
      ctx.fillStyle = "#7B1E3A";
      ctx.beginPath();
      ctx.roundRect(225, 975, 450, 56, 28);
      ctx.fill();
      ctx.fillStyle = "#FBF3E8";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(label.toUpperCase(), 450, 1011);

      ctx.fillStyle = "#7A5C5F";
      ctx.font = "600 22px sans-serif";
      ctx.fillText("Multi-Angle Realism  •  Full Measurements  •  1-Click WhatsApp", 450, 1090);

      ctx.fillStyle = "#187A43";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(
        whatsappNumber
          ? `WhatsApp: +${whatsappNumber}`
          : "Verified WhatsApp Enquiry via Tanvi Catalog",
        450,
        1142
      );

      const link = document.createElement("a");
      link.download = `tanvi-qr-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      // fallback direct QR download
      const link = document.createElement("a");
      link.download = "tanvi-qr.png";
      link.href = qrDataUrl;
      link.click();
    }
  };

  return (
    <div className="tanvi-niche mx-auto max-w-md rounded-3xl p-6 text-center sm:p-8">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#A8864A] bg-[#FBF3E8] p-1 shadow">
        <Image
          src="/images/tanvi-logo.webp"
          alt="Tanvi Collections"
          width={80}
          height={80}
          sizes="80px"
          className="h-full w-full rounded-full object-cover"
        />
      </div>

      <h2 className="font-serif-tanvi mt-4 text-3xl font-bold text-[#7B1E3A]">
        Tanvi Collections
      </h2>
      <p className="mt-0.5 text-xs font-extrabold uppercase tracking-[0.22em] text-[#A8864A]">
        Wear Your Vibe
      </p>

      <p className="mt-3 font-serif-tanvi text-2xl font-semibold text-[#3B1C22]">
        {title}
      </p>
      <p className="mt-1 text-sm text-[#7A5C5F]">{subtitle}</p>

      <div className="mx-auto mt-6 inline-block rounded-2xl border-2 border-[#A8864A]/55 bg-[#FFFAF3] p-4 shadow-md">
        {qrDataUrl ? (
          <Image
            src={qrDataUrl}
            alt="Tanvi Collections QR Code"
            width={256}
            height={256}
            unoptimized
            className="h-56 w-56 sm:h-64 sm:w-64"
          />
        ) : (
          <div className="flex h-56 w-56 items-center justify-center text-sm text-[#7A5C5F]">
            Generating QR...
          </div>
        )}
      </div>

      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#F3E0D6] px-4 py-1.5 text-xs font-bold text-[#7B1E3A]">
        <Sparkles className="h-3.5 w-3.5 text-[#A8864A]" />
        <span>{label}</span>
      </div>

      <div className="mt-5 space-y-2 text-left">
        <label className="block text-xs font-bold uppercase tracking-wider text-[#7A5C5F]">
          QR Destination URL (Editable for Wi-Fi / Live Domain)
        </label>
        <input
          type="url"
          value={targetUrl}
          onChange={(e) => setTargetUrl(e.target.value)}
          className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FFFAF3] px-3 py-2 text-xs font-semibold text-[#3B1C22] focus:border-[#7B1E3A] focus:outline-none"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={downloadBrandedPoster}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#7B1E3A] px-4 text-sm font-bold text-[#FBF3E8] shadow transition hover:bg-[#5A0F26]"
        >
          <Download className="h-4 w-4" />
          <span>Download Poster</span>
        </button>

        <Link
          href={defaultPath}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#7B1E3A] bg-[#FFFAF3] px-4 text-sm font-bold text-[#7B1E3A] transition hover:bg-[#F3E0D6]"
        >
          <ExternalLink className="h-4 w-4" />
          <span>Open Catalog</span>
        </Link>
      </div>
    </div>
  );
}
