import { renderToBuffer } from "@react-pdf/renderer";
import { getOwner } from "@/lib/auth";
import { getOrderWithMembers } from "@/lib/orders";
import { OrderPdf } from "@/lib/pdf/order-pdf";
import { imageUrl } from "@/lib/storage/shared";

// GET /api/admin/orders/:id/pdf            → open in the browser (print from there)
// GET /api/admin/orders/:id/pdf?download=1 → download the file
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getOwner())) return Response.json({ error: "Sign in again." }, { status: 401 });

  const { id } = await params;
  const data = await getOrderWithMembers(id);
  if (!data) return Response.json({ error: "Order not found." }, { status: 404 });
  const { order, members } = data;

  // PDF images must be JPG/PNG: ask Cloudinary for a print-sized JPG.
  const jpg = (pid: string | null) => (pid ? imageUrl(pid, { width: 900 }).replace("f_auto", "f_jpg") : undefined);

  const pdf = await renderToBuffer(
    <OrderPdf order={order} members={members} designs={{ front: jpg(order.design_front), back: jpg(order.design_back) }} />,
  );

  const safeTeam = order.team_name.replace(/[^A-Za-z0-9 _-]/g, "").trim().replace(/\s+/g, "-").slice(0, 40) || "order";
  const filename = `${order.order_number}-${safeTeam}.pdf`;
  const download = new URL(request.url).searchParams.has("download");

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
