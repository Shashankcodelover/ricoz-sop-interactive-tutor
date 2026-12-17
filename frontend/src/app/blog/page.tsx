import { SiteShell } from '@/components/SiteShell';
import { CmsPageView } from '@/components/CmsPageView';

export default function BlogPage() {
  return (
    <SiteShell>
      <CmsPageView page="blog" />
    </SiteShell>
  );
}
