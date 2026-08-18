import { prisma } from "@/lib/db/prisma";

export default async function TemplatesPage() {
  const templates = await prisma.certificateTemplate.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { certificates: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-cream">
          Certificate Templates
        </h1>
        <p className="mt-1 text-sm text-cream/50">
          Templates used when issuing certificates. New templates can be
          added by registering a component and a database row.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {templates.map((template) => (
          <div
            key={template.id}
            className="rounded-2xl border border-white/10 bg-navy-soft p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-cream">
                {template.name}
              </h2>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  template.isActive
                    ? "bg-lime/15 text-lime"
                    : "bg-white/10 text-cream/50"
                }`}
              >
                {template.isActive ? "Active" : "Inactive"}
              </span>
            </div>
            <p className="mt-1 text-xs text-cream/40">{template.slug}</p>
            <dl className="mt-3 space-y-1 text-sm text-cream/70">
              <div className="flex justify-between">
                <dt>Organization</dt>
                <dd className="text-cream">{template.organizationName}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Title text</dt>
                <dd className="text-cream">{template.titleText}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Certificates issued</dt>
                <dd className="text-cream">{template._count.certificates}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
