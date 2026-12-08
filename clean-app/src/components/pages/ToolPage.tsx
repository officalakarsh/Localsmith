import { useEffect, useState } from 'react';
import { consumePendingHandoff } from '../../state/file-handoff';
import { getToolBySlug } from '../../tools/registry';
import { ToolShell } from '../shell/ToolShell';
import { NotFoundPage } from './NotFoundPage';

/**
 * Client view for /tools/<slug>/. The tool UI itself is lazy-loaded in the
 * browser by <ToolShell>; files routed from the universal file dialog are
 * handed off here.
 */
export function ToolPage({ slug }: { slug: string }) {
  const tool = getToolBySlug(slug);
  const [handoffFile, setHandoffFile] = useState<File | null>(null);

  useEffect(() => {
    const payload = consumePendingHandoff(slug);
    setHandoffFile(payload ? payload.file : null);
  }, [slug]);

  if (!tool) {
    return <NotFoundPage missingPath={`/tools/${slug}/`} />;
  }

  return (
    <ToolShell
      key={slug}
      tool={tool}
      initialFile={handoffFile}
      onClearInitialFile={() => setHandoffFile(null)}
    />
  );
}
