export type ExternalViewerSource = 'google-slides' | 'pptx-viewer' | 'pdf' | 'interactive';

/**
 * Normalizes a user-provided Google Slides, PowerPoint (.pptx), or PDF URL
 * into an embeddable iframe URL suitable for teaching inside PresentationViewerModal.
 */
export function normalizePresentationEmbedUrl(
  rawUrl: string,
  sourceType: ExternalViewerSource
): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Data URLs (uploaded local PDF/PPTX files)
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  if (sourceType === 'google-slides' || trimmed.includes('docs.google.com/presentation')) {
    // Convert /edit, /preview, /view, /pub links to /embed
    const baseMatch = trimmed.match(/^(https:\/\/docs\.google\.com\/presentation\/d\/(?:e\/)?[a-zA-Z0-9_-]+)/);
    if (baseMatch) {
      return `${baseMatch[1]}/embed?start=false&loop=false&delayms=5000`;
    }
    return trimmed;
  }

  if (sourceType === 'pptx-viewer') {
    // If already wrapped with Microsoft Office Web Viewer or Google Docs Viewer, keep it
    if (
      trimmed.includes('view.officeapps.live.com') ||
      trimmed.includes('docs.google.com/gview')
    ) {
      return trimmed;
    }
    // Public HTTPS URLs to .pptx/.ppt files render cleanly via Microsoft Office Online Embed
    if (/^https?:\/\//i.test(trimmed)) {
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(trimmed)}`;
    }
    return trimmed;
  }

  if (sourceType === 'pdf') {
    // Google Drive file link conversion to preview iframe
    const driveMatch = trimmed.match(/^https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveMatch) {
      return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
    }
    return trimmed;
  }

  return trimmed;
}

/**
 * Detects an appropriate ExternalViewerSource from a URL or file name.
 */
export function detectSourceType(urlOrFileName: string): ExternalViewerSource {
  const lower = urlOrFileName.trim().toLowerCase();
  if (lower.includes('docs.google.com/presentation')) return 'google-slides';
  if (lower.endsWith('.pptx') || lower.endsWith('.ppt') || lower.includes('officeapps.live.com')) {
    return 'pptx-viewer';
  }
  if (
    lower.endsWith('.pdf') ||
    lower.startsWith('data:application/pdf') ||
    lower.includes('drive.google.com/file')
  ) {
    return 'pdf';
  }
  return 'interactive';
}
