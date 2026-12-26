/**
 * User-facing date and time string in the viewer's locale (medium date, short time).
 */
export const formatDateAndTime = (dateTime: string | undefined) => {
  if (!dateTime) return undefined;
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return dateTime;
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};