import { QRCodeSVG } from 'qrcode.react';

export function buildVerificationUrl(
  certificateId: string,
  verificationToken?: string,
  baseUrl: string = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
) {
  const url = new URL(`/verify/${certificateId}`, baseUrl);
  if (verificationToken) {
    url.searchParams.set('t', verificationToken);
  }
  return url.toString();
}

interface CertificateQRCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export function CertificateQRCode({ value, size = 64, className }: CertificateQRCodeProps) {
  return (
    <QRCodeSVG
      value={value}
      size={size}
      bgColor="#FFFFFF"
      fgColor="#090A0F"
      level="H"
      className={className}
    />
  );
}
