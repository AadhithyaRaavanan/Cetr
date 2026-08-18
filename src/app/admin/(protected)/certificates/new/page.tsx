import { prisma } from "@/lib/db/prisma";
import { IssueCertificateForm } from "./IssueCertificateForm";

export default async function NewCertificatePage() {
  const templates = await prisma.certificateTemplate.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, organizationName: true },
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-cream">
          Issue Certificate
        </h1>
        <p className="mt-1 text-sm text-cream/50">
          Fill in recipient and program details to generate a new certificate.
        </p>
      </div>
      <IssueCertificateForm templates={templates} />
    </div>
  );
}
