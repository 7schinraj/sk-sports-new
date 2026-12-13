import { Document, G, Image, Page, Path, Rect, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import { LOGO_K, LOGO_S } from "@/components/brand/logo";
import { SLEEVE_LABEL } from "@/lib/constants";
import type { OrderPlayerRow, OrderRow, OrderStatus } from "@/lib/database.types";
import { formatDateTime } from "@/lib/format";
import { duplicateNumbers, groupBySleeve, sizeSleeveMatrix } from "@/lib/order-summary";
import { formatPhone } from "@/lib/utils";
import { PDF_FONT, registerPdfFonts } from "./fonts";

registerPdfFonts();

/*
 * A4 portrait production sheet.
 *   1. Header (logo + order number)
 *   2. Team details as small KPI cards (website theme: white, hairline, orange accent)
 *   3. One continuous, fully bordered member table: Full hand rows, then Half hand rows,
 *      sizes small → large. Headings repeat on every page.
 *   4. Size summary at the end.
 * One spacing scale (4 / 8 / 16 / 24 pt), white tables. Noto Sans font chain + colour emoji (see fonts.ts),
 * so names print exactly as typed: Tamil, symbols and emojis included.
 */

const SPACE = { xs: 4, sm: 8, md: 16, lg: 24 };

const C = {
  ink: "#1D1D1F",
  muted: "#6E6E73",
  faint: "#A1A1A6",
  line: "#D9D9DE", // table cell lines
  frame: "#C7C7CC", // table outer frame + heading line
  card: "#E5E5EA", // KPI card border
  orange: "#EA580C",
  orangeDark: "#C2410C",
  orangeSoft: "#FFF7ED",
  orangeLine: "#FED7AA",
};

const STATUS: Record<OrderStatus, { label: string; dot: string }> = {
  pending: { label: "Pending", dot: "#D97706" },
  processing: { label: "Processing", dot: "#2563EB" },
  completed: { label: "Completed", dot: "#059669" },
  cancelled: { label: "Cancelled", dot: "#DC2626" },
};

// A4 portrait 595 × 842 pt, 40 pt side margins → 515 pt table width.
const PAGE_X = 40;
const PAGE_H = 842;
const COL = { no: 32, name: 166, number: 58, size: 46, desc: 171, done: 42 }; // = 515

const cellLine = { borderRightWidth: 0.6, borderRightColor: C.line };

const s = StyleSheet.create({
  page: { paddingTop: 40, paddingBottom: 60, paddingHorizontal: PAGE_X, fontFamily: PDF_FONT, fontSize: 9.5, color: C.ink, backgroundColor: "#FFFFFF" },

  // Header
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: SPACE.lg },
  brand: { flexDirection: "row", alignItems: "center" },
  brandName: { fontWeight: 700, fontSize: 13, letterSpacing: -0.2, marginLeft: 10 },
  brandSub: { fontSize: 8, color: C.muted, marginLeft: 10, marginTop: 2 },
  orderLabel: { fontSize: 7, color: C.muted, textTransform: "uppercase", letterSpacing: 0.6, textAlign: "right" },
  orderNo: { fontWeight: 700, fontSize: 15, color: C.orange, textAlign: "right", marginTop: 2, letterSpacing: -0.2 },

  // KPI cards
  kpis: { flexDirection: "row", marginBottom: SPACE.sm },
  kpi: { flexGrow: 1, flexBasis: 0, borderWidth: 0.8, borderColor: C.card, borderRadius: 6, paddingVertical: 10, paddingHorizontal: 12 },
  kpiGap: { marginLeft: SPACE.sm },
  kpiAccent: { borderColor: C.orangeLine, backgroundColor: C.orangeSoft },
  kpiLabel: { fontSize: 7, color: C.muted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 5 },
  kpiValue: { fontWeight: 700, fontSize: 11 },
  kpiBig: { fontWeight: 700, fontSize: 18, color: C.orangeDark, lineHeight: 1 },
  kpiSub: { fontSize: 8, color: C.muted, marginTop: 3 },
  statusRow: { flexDirection: "row", alignItems: "center" },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },

  infoLine: { flexDirection: "row", borderWidth: 0.8, borderColor: C.card, borderRadius: 6, paddingVertical: 8, paddingHorizontal: 12, marginBottom: SPACE.sm },
  infoKey: { fontSize: 7, color: C.muted, textTransform: "uppercase", letterSpacing: 0.6, width: 52, paddingTop: 1.5 },
  infoText: { flex: 1, fontSize: 9, lineHeight: 1.4 },

  // Section title
  sectionTitle: { fontWeight: 700, fontSize: 11, marginTop: SPACE.md, marginBottom: SPACE.sm },

  // Bordered table rows (each row draws its own left/right/bottom so page breaks stay framed)
  head: { flexDirection: "row", borderWidth: 0.8, borderColor: C.frame, borderBottomWidth: 1 },
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    borderLeftWidth: 0.8,
    borderRightWidth: 0.8,
    borderBottomWidth: 0.6,
    borderLeftColor: C.frame,
    borderRightColor: C.frame,
    borderBottomColor: C.line,
  },
  th: { fontWeight: 700, fontSize: 7.5, color: C.ink, textTransform: "uppercase", letterSpacing: 0.4, paddingVertical: 7, paddingHorizontal: 7 },
  td: { paddingVertical: 6.5, paddingHorizontal: 7, justifyContent: "center" },
  right: { textAlign: "right" },
  center: { textAlign: "center" },
  bold: { fontWeight: 700 },
  group: { justifyContent: "space-between", alignItems: "center", paddingVertical: 6, paddingHorizontal: 8 },
  groupTitle: { fontWeight: 700, fontSize: 9, color: C.orangeDark, textTransform: "uppercase", letterSpacing: 0.6 },
  groupMeta: { fontSize: 8, color: C.muted },
  box: { width: 9, height: 9, borderWidth: 0.8, borderColor: C.frame, borderRadius: 1.5 },

  // Running head + footer
  runningHead: { position: "absolute", top: 18, left: PAGE_X, right: PAGE_X, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: C.faint },
  // react-pdf drops `bottom:`-positioned fixed views, so the footer is placed from the top.
  footer: { position: "absolute", top: PAGE_H - 24 - 18, left: PAGE_X, right: PAGE_X, fontSize: 7.5, color: C.faint },
  footerRule: { height: 0.6, backgroundColor: C.card, marginBottom: SPACE.sm },
  footerRow: { flexDirection: "row", justifyContent: "space-between" },
});

function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect x="0" y="0" width="100" height="100" rx="28" ry="28" fill={C.orange} />
      <G transform="translate(8.2 3) skewX(-9)">
        {[LOGO_S, ...LOGO_K].map((d) => (
          <Path key={d} d={d} stroke="#FFFFFF" strokeWidth={9.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ))}
      </G>
    </Svg>
  );
}

function MemberHead() {
  return (
    <View style={s.head} fixed>
      <Text style={[s.th, s.right, cellLine, { width: COL.no - 0.8 }]}>No.</Text>
      <Text style={[s.th, cellLine, { width: COL.name }]}>Name</Text>
      <Text style={[s.th, s.center, cellLine, { width: COL.number }]}>Number</Text>
      <Text style={[s.th, s.center, cellLine, { width: COL.size }]}>Size</Text>
      <Text style={[s.th, cellLine, { width: COL.desc }]}>Description</Text>
      <Text style={[s.th, s.center, { width: COL.done - 0.8 }]}>Done</Text>
    </View>
  );
}

export type DesignImages = { front?: string; back?: string };

export function OrderPdf({ order, members, designs }: { order: OrderRow; members: OrderPlayerRow[]; designs: DesignImages }) {
  const groups = groupBySleeve(members);
  const matrix = sizeSleeveMatrix(members);
  const dupes = duplicateNumbers(members);
  const full = members.filter((m) => m.sleeve === "full").length;
  const half = members.length - full;
  const st = STATUS[order.status];
  // Continuous numbering across both sleeve groups.
  const startAt = groups.map((_, gi) => groups.slice(0, gi).reduce((n, g) => n + g.members.length, 0));

  return (
    <Document title={`${order.order_number} · ${order.team_name}`} author="SK SPORTS" subject="Jersey order" creator="SK SPORTS">
      <Page size="A4" orientation="portrait" style={s.page}>
        <View
          style={s.runningHead}
          fixed
          render={({ pageNumber }) =>
            pageNumber > 1 ? (
              <>
                <Text>{order.team_name}</Text>
                <Text>{order.order_number}</Text>
              </>
            ) : null
          }
        />

        {/* 1. Header */}
        <View style={s.header}>
          <View style={s.brand}>
            <LogoMark />
            <View>
              <Text style={s.brandName}>SK SPORTS</Text>
              <Text style={s.brandSub}>Team jersey order</Text>
            </View>
          </View>
          <View>
            <Text style={s.orderLabel}>Order number</Text>
            <Text style={s.orderNo}>{order.order_number}</Text>
          </View>
        </View>

        {/* 2. Team details as KPI cards */}
        <View style={s.kpis}>
          <View style={[s.kpi, { flexGrow: 1.5 }]}>
            <Text style={s.kpiLabel}>Team</Text>
            <Text style={s.kpiValue}>{order.team_name}</Text>
            <Text style={s.kpiSub}>{formatDateTime(order.created_at)}</Text>
          </View>
          <View style={[s.kpi, s.kpiGap, { flexGrow: 1.2 }]}>
            <Text style={s.kpiLabel}>Contact</Text>
            <Text style={s.kpiValue}>{order.contact_name}</Text>
            <Text style={s.kpiSub}>{formatPhone(order.mobile)}</Text>
          </View>
          <View style={[s.kpi, s.kpiGap, s.kpiAccent]}>
            <Text style={s.kpiLabel}>Jerseys</Text>
            <Text style={s.kpiBig}>{members.length}</Text>
            <Text style={s.kpiSub}>
              Full {full} · Half {half}
            </Text>
          </View>
          <View style={[s.kpi, s.kpiGap, { flexGrow: 0.9 }]}>
            <Text style={s.kpiLabel}>Status</Text>
            <View style={s.statusRow}>
              <View style={[s.dot, { backgroundColor: st.dot }]} />
              <Text style={s.kpiValue}>{st.label}</Text>
            </View>
          </View>
        </View>

        {order.description ? (
          <View style={s.infoLine}>
            <Text style={s.infoKey}>Notes</Text>
            <Text style={s.infoText}>{order.description}</Text>
          </View>
        ) : null}

        {/* 3. Members — one continuous table */}
        <Text style={s.sectionTitle}>Members</Text>
        <View>
          <MemberHead />
          {groups.map((g, gi) => (
            <View key={g.sleeve}>
              <View style={[s.row, s.group, gi > 0 ? { borderTopWidth: 1, borderTopColor: C.frame } : {}]} wrap={false} minPresenceAhead={40}>
                <Text style={s.groupTitle}>{SLEEVE_LABEL[g.sleeve]}</Text>
                <Text style={s.groupMeta}>
                  {g.members.length} {g.members.length === 1 ? "jersey" : "jerseys"}
                </Text>
              </View>
              {g.members.map((m, i) => {
                const isLastRow = gi === groups.length - 1 && i === g.members.length - 1;
                return (
                  <View key={m.id} wrap={false} style={[s.row, isLastRow ? { borderBottomWidth: 0.8, borderBottomColor: C.frame } : {}]}>
                    <View style={[s.td, cellLine, { width: COL.no - 0.8 }]}>
                      <Text style={[s.right, { color: C.muted }]}>{startAt[gi] + i + 1}</Text>
                    </View>
                    <View style={[s.td, cellLine, { width: COL.name }]}>
                      <Text style={s.bold}>{m.name}</Text>
                    </View>
                    <View style={[s.td, cellLine, { width: COL.number }]}>
                      <Text style={[s.center, s.bold, { fontSize: 10.5 }]}>
                        {m.jersey_number}
                        {dupes.has(m.jersey_number) ? <Text style={{ fontWeight: 400, fontSize: 6.5, color: C.muted }}> (dup)</Text> : null}
                      </Text>
                    </View>
                    <View style={[s.td, cellLine, { width: COL.size }]}>
                      <Text style={[s.center, s.bold]}>{m.size}</Text>
                    </View>
                    <View style={[s.td, cellLine, { width: COL.desc }]}>
                      <Text style={{ fontSize: 8.5, color: m.description ? C.ink : C.faint }}>{m.description || "–"}</Text>
                    </View>
                    <View style={[s.td, { width: COL.done - 0.8, alignItems: "center" }]}>
                      <View style={s.box} />
                    </View>
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        {/* 4. Size summary at the end */}
        <View wrap={false}>
          <Text style={[s.sectionTitle, { marginTop: SPACE.lg }]}>Size summary</Text>
          <View style={s.head}>
            <Text style={[s.th, cellLine, { width: 80 }]}>Sleeve</Text>
            {matrix.map((r) => (
              <Text key={r.size} style={[s.th, s.center, cellLine, { flexGrow: 1, flexBasis: 0 }]}>
                {r.size}
              </Text>
            ))}
            <Text style={[s.th, s.center, { width: 52 }]}>Total</Text>
          </View>
          {(["full", "half"] as const).map((sl) => (
            <View key={sl} style={s.row}>
              <View style={[s.td, cellLine, { width: 80 }]}>
                <Text>{SLEEVE_LABEL[sl]}</Text>
              </View>
              {matrix.map((r) => (
                <View key={r.size} style={[s.td, cellLine, { flexGrow: 1, flexBasis: 0 }]}>
                  <Text style={[s.center, { color: r[sl] ? C.ink : C.faint }]}>{r[sl] || "–"}</Text>
                </View>
              ))}
              <View style={[s.td, { width: 52 }]}>
                <Text style={[s.center, s.bold]}>{sl === "full" ? full : half}</Text>
              </View>
            </View>
          ))}
          <View style={[s.row, { borderTopWidth: 1, borderTopColor: C.frame, borderBottomWidth: 0.8, borderBottomColor: C.frame }]}>
            <View style={[s.td, cellLine, { width: 80 }]}>
              <Text style={s.bold}>Total</Text>
            </View>
            {matrix.map((r) => (
              <View key={r.size} style={[s.td, cellLine, { flexGrow: 1, flexBasis: 0 }]}>
                <Text style={[s.center, s.bold]}>{r.count}</Text>
              </View>
            ))}
            <View style={[s.td, { width: 52 }]}>
              <Text style={[s.center, s.bold, { color: C.orange }]}>{members.length}</Text>
            </View>
          </View>
        </View>

        {/* Design photos */}
        {designs.front || designs.back ? (
          <View break>
            <Text style={s.sectionTitle}>T-shirt design</Text>
            <View style={{ flexDirection: "row" }}>
              {(["front", "back"] as const).map((side, i) =>
                designs[side] ? (
                  <View key={side} style={{ flexGrow: 1, flexBasis: 0, marginLeft: i ? SPACE.md : 0, borderWidth: 0.8, borderColor: C.card, borderRadius: 6, padding: SPACE.sm }}>
                    <Text style={s.kpiLabel}>{side === "front" ? "Front" : "Back"}</Text>
                    {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt */}
                    <Image src={designs[side]} style={{ height: 320, objectFit: "contain" }} />
                  </View>
                ) : null,
              )}
            </View>
          </View>
        ) : null}

        <View style={s.footer} fixed>
          <View style={s.footerRule} />
          <View style={s.footerRow}>
            <Text>SK SPORTS · {order.order_number}</Text>
            <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
          </View>
        </View>
      </Page>
    </Document>
  );
}
