import type { CertificateRenderData } from '@/types/certificate';
import { EgalaivaDefaultTemplate } from '@/components/certificate/templates/egalaiva-default';

const TEMPLATE_REGISTRY: Record<
  string,
  (props: CertificateRenderData & { qrCodeSrc: string }) => React.JSX.Element
> = {
  'egalaiva-default': EgalaivaDefaultTemplate,
};

export function CertificateRenderer(
  props: CertificateRenderData & { qrCodeSrc: string }
) {
  const Template =
    TEMPLATE_REGISTRY[props.templateComponentKey] ??
    TEMPLATE_REGISTRY['egalaiva-default'];

  return <Template {...props} />;
}
