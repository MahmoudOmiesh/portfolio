export function clockTime(hour: number) {
  const hours = Math.floor(hour) % 24;
  const minutes = Math.round((hour % 1) * 60);

  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "am" : "pm"}`;
}
