import { NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { requireAdmin } from "@/lib/auth/dal";
import { getCertificateForAdmin } from "@/lib/certificates/service";
import { createRenderToken } from "@/lib/certificates/render-token";
import { logAudit } from "@/lib/audit";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/certificates/[certificateId]/pdf">
) {
  const admin = await requireAdmin();
  const { certificateId } = await ctx.params;

  const certificate = await getCertificateForAdmin(certificateId);
  if (!certificate) {
    return NextResponse.json({ error: "Certificate not found." }, { status: 404 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const token = createRenderToken(certificateId);
  const renderUrl = `${baseUrl}/internal/certificates/${certificateId}/render?token=${token}`;

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.goto(renderUrl, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({
      format: "A4",
      landscape: true,
      printBackground: true,
    });

    await logAudit({
      adminId: admin.id,
      action: "CERTIFICATE_DOWNLOADED",
      entityType: "Certificate",
      entityId: certificateId,
    });

    return new NextResponse(Buffer.from(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${certificateId}.pdf"`,
      },
    });
  } finally {
    await browser.close();
  }
}
