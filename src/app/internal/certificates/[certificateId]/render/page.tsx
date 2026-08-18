import { notFound } from "next/navigation";
import { getCertificateRenderData } from "@/lib/certificates/service";
import { verifyRenderToken } from "@/lib/certificates/render-token";
import { generateQrCodeDataUrl } from "@/lib/qr/generate";
import { CertificateRenderer } from "@/components/certificate/CertificateRenderer";

export default async function CertificateRenderPage({
  params,
  searchParams,
}: PageProps<"/internal/certificates/[certificateId]/render">) {
  const { certificateId } = await params;
  const { token } = await searchParams;

  if (!verifyRenderToken(certificateId, typeof token === "string" ? token : undefined)) {
    notFound();
  }

  const data = await getCertificateRenderData(certificateId);
  if (!data) {
    notFound();
  }

  const qrCodeSrc = await generateQrCodeDataUrl(data.verificationUrl);

  return <CertificateRenderer {...data} qrCodeSrc={qrCodeSrc} />;
}
