export function valid(data) {
  if (
    !data ||
    typeof data.start !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(data.start)
  )
    return false;
  const date = new Date(data.start);
  return (
    Number.isFinite(+date) &&
    date.toISOString().startsWith(data.start) &&
    Array.isArray(data.days) &&
    data.days.length === 75 &&
    data.days.every((day) => Number.isInteger(day) && day >= 0 && day <= 63)
  );
}
