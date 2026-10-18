export function getQuizEmbedLink(practiceLink: string): string {
  const url = new URL(practiceLink);
  url.pathname = url.pathname.replace(/^\/practice\//, '/embed/');
  return url.toString();
}

export function getQuizIframeCode(embedLink: string): string {
  const safeUrl = embedLink.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<iframe src="${safeUrl}" title="Interactive quiz" width="100%" height="720" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}