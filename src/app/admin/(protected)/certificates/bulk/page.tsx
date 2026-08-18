import { prisma } from "@/lib/db/prisma";
import { BulkIssueForm } from "./BulkIssueForm";

export default async function BulkIssuePage() {
  const templates = await prisma.certificateTemplate.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, organizationName: true },
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-cream">
          Bulk Issue Certificates
        </h1>
        <p className="mt-1 text-sm text-cream/50">
          Upload a CSV with columns{" "}
          <code className="text-cream/70">
            fullName,email,programName,issueDate
          </code>
          . Every row is validated; only valid rows produce a certificate.
        </p>
      </div>
      <BulkIssueForm templates={templates} />
    </div>
  );
}
