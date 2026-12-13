/** "SK-2612-0042-Royal-Strikers.pdf" — ASCII only, so every phone and app accepts it. */
export function pdfFileName(order: { order_number: string; team_name: string }) {
  const team = order.team_name.replace(/[^A-Za-z0-9 _-]/g, "").trim().replace(/\s+/g, "-").slice(0, 40) || "order";
  return `${order.order_number}-${team}.pdf`;
}
