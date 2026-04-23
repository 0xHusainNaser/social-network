export function formatTimeAgo(dateString) {
  const inputDate = new Date(dateString);
  const now = new Date();

  const diffMs = now - inputDate;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffYear = Math.floor(diffDay / 365);

  if (diffSec < 60) {
    return `${diffSec} sec`;
  }

  if (diffMin < 60) {
    return `${diffMin} min`;
  }

  if (diffHour < 24) {
    return `${diffHour} hour`;
  }

  if (diffDay < 365) {
    return `${diffDay} day`;
  }

  return `${diffYear} year`;
}