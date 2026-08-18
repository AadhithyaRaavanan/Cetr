import "server-only";
import QRCode from "qrcode";

/** Server-side QR code as a data URL PNG, for embedding in the Puppeteer-rendered certificate. */
export async function generateQrCodeDataUrl(value: string): Promise<string> {
  return QRCode.toDataURL(value, {
    errorCorrectionLevel: "H",
    margin: 1,
    color: { dark: "#090A0F", light: "#FFFFFF" },
  });
}
