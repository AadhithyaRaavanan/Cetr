'use client';

import type { CertificateRenderData } from '@/types/certificate';

interface EgalaivaDefaultTemplateProps extends CertificateRenderData {
  qrCodeSrc: string;
}

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function EgalaivaDefaultTemplate({
  certificateId,
  recipientName,
  programName,
  description,
  issueDate,
  organizationName,
  logoUrl,
  sealUrl,
  titleText,
  signerName,
  signerTitle,
  verificationUrl,
  qrCodeSrc,
}: EgalaivaDefaultTemplateProps) {
  const [titleFirstWord, ...titleRest] = titleText.split(' ');

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Alex+Brush&family=Montserrat:wght@300;400;500;600;700;800;900&display=swap');

        .font-sans-cert {
          font-family: 'Montserrat', sans-serif;
        }
        .font-recipient {
          font-family: 'Alex Brush', cursive;
        }

        @page {
          size: 297mm 210mm;
          margin: 0;
        }

        @media print {
          html,
          body {
            background: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .cert-wrapper {
            min-height: 0 !important;
            padding: 0 !important;
            display: block !important;
          }
          .cert-container {
            box-shadow: none !important;
            margin: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
            page-break-after: always;
          }
        }
      `}</style>

      <div className="cert-wrapper flex min-h-screen flex-col items-center justify-center bg-neutral-900 p-4">
        <div className="cert-container relative flex h-[210mm] w-[297mm] select-none overflow-hidden bg-[#0b0c10] font-sans-cert text-white shadow-2xl">
          <div className="relative z-10 flex w-[28%] flex-col justify-between overflow-hidden border-r border-white/10 bg-[#12141c] p-8">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 origin-center -translate-x-1/2 -translate-y-1/2 -rotate-90 select-none whitespace-nowrap text-[100px] font-black uppercase tracking-widest text-white/[0.04]"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              {organizationName}
            </div>

            <svg
              className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
              viewBox="0 0 320 800"
              preserveAspectRatio="none"
            >
              <path
                d="M-50 100 L350 400 M-50 300 L350 600 M100 -50 L400 700 M-100 500 L300 900"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="1"
              />
              <path
                d="M0 200 L320 100 M0 600 L320 500"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="1"
              />
            </svg>

            <div className="relative z-10 mx-auto w-[85%] border border-white/30 bg-black/20 p-6 text-center backdrop-blur-xs">
              <h3 className="mb-2 text-lg font-bold tracking-wide text-[#8ba2ff]">
                {organizationName}
              </h3>
              <p className="mb-5 text-xs font-normal leading-relaxed text-gray-300">
                grants and certifies
                <br />
                this certificate on
              </p>
              <div className="border-t border-white/30 pt-3">
                <span className="text-xs font-semibold tracking-wider text-white">
                  {formatDate(issueDate)}
                </span>
              </div>
            </div>

            <div className="relative z-10 flex flex-col items-center">
              {logoUrl && (
                <div className="relative mb-1 flex h-12 w-20 items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logoUrl}
                    alt={`${organizationName} logo`}
                    className="h-full w-full object-contain drop-shadow-[0_0_12px_rgba(115,145,255,0.6)]"
                  />
                </div>
              )}
              <span className="text-2xl font-extrabold tracking-tight text-white">
                {organizationName}
              </span>
            </div>
          </div>

          <div className="relative z-10 flex w-[72%] flex-col justify-between bg-gradient-to-br from-[#0e1017] via-[#0b0c10] to-[#121520] p-14">
            <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />

            <div className="mt-4">
              <h1 className="mb-0 text-6xl font-extrabold tracking-tight text-[#9bb1ff]">
                {titleFirstWord}
              </h1>
              {titleRest.length > 0 && (
                <h2 className="text-6xl font-extrabold tracking-tight text-white">
                  {titleRest.join(' ')}
                </h2>
              )}
            </div>

            <div className="my-3">
              <p className="mb-1 text-sm font-normal tracking-wide text-gray-300">
                This Certificate Is Given To
              </p>
              <div className="font-recipient py-1 text-7xl leading-normal text-[#8da5ff] drop-shadow-[0_0_10px_rgba(141,165,255,0.25)]">
                {recipientName}
              </div>
            </div>

            <p className="max-w-xl text-base font-light leading-relaxed text-gray-300">
              Has successfully completed{' '}
              <strong className="font-bold text-white">&ldquo;{programName}&rdquo;</strong>{' '}
              at {organizationName}, showcasing dedication and excellence.
              {description ? ` ${description}` : ''}
            </p>

            <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4">
              <div className="flex flex-col">
                <div className="font-recipient mb-1 h-10 select-none text-3xl text-gray-200">
                  {signerName}
                </div>
                <div className="text-base font-bold uppercase tracking-wider text-[#8da5ff]">
                  {signerName}
                </div>
                <div className="text-xs font-light text-gray-400">
                  ({signerTitle})
                </div>
              </div>

              <div className="flex items-center gap-4">
                {sealUrl && (
                  <div className="relative flex h-24 w-24 items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sealUrl}
                      alt={`${organizationName} seal`}
                      className="h-full w-full object-contain drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                    />
                  </div>
                )}

                <div className="flex flex-col items-center rounded-lg border border-white/20 bg-white p-2 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrCodeSrc} alt={`Verify ${certificateId}`} width={64} height={64} />
                  <span className="mt-1 text-[7px] font-bold uppercase tracking-tighter text-black">
                    Scan to Verify
                  </span>
                  <span className="mt-0.5 text-[6px] font-semibold tracking-wider text-gray-600">
                    {certificateId}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="no-print mt-3 text-xs text-white/40">{verificationUrl}</p>
      </div>
    </>
  );
}
