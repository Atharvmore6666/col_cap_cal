import { useEffect, useRef } from "react";

export type ColType = "rect" | "circ" | "lbeam";

export interface ColumnSvgProps {
  type: ColType;
  rect: { width: number; depth: number };
  circ: { dia: number };
  lbeam: { webW: number; totalD: number; flangeW: number; flangeD: number };
  cover: number;
  stirrupDia: number;
  n1: number;
  d1: number;
  n2: number;
  d2: number;
  isDark: boolean;
  barsForWidth?: number;
  barsForDepth?: number;
}

export function ColumnSvg(props: ColumnSvgProps) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    svg.innerHTML = "";
    drawSvg(svg, props);
  }, [props]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 800 800"
      className="w-full h-full max-w-[800px] max-h-[800px]"
    />
  );
}

function drawSvg(svg: SVGSVGElement, p: ColumnSvgProps) {
  const W = 800,
    H = 800;
  const { type, cover, stirrupDia: sdia, n1, d1, n2, d2, isDark } = p;

  const colors = isDark
    ? {
        concrete: "#1e293b",
        concreteStroke: "#475569",
        stirrup: "#f8fafc",
        bar1: "#e63946", // brand red
        bar2: "#f59e0b",
        callout: "#e63946",
        text: "#f8fafc",
        dim: "#64748b",
      }
    : {
        concrete: "#e2e8f0",
        concreteStroke: "#94a3b8",
        stirrup: "#0f172a",
        bar1: "#d62828",
        bar2: "#d97706",
        callout: "#b91c1c",
        text: "#0f172a",
        dim: "#64748b",
      };

  const ns = "http://www.w3.org/2000/svg";
  const make = (tag: string) => document.createElementNS(ns, tag);

  const dLine = (x1: number, y1: number, x2: number, y2: number, label: string) => {
    const g = make("g");
    const isHoriz = Math.abs(y1 - y2) < 1;
    const tickLen = 8;
    const l = make("line");
    l.setAttribute("x1", `${x1}`);
    l.setAttribute("y1", `${y1}`);
    l.setAttribute("x2", `${x2}`);
    l.setAttribute("y2", `${y2}`);
    l.setAttribute("stroke", colors.dim);
    l.setAttribute("stroke-width", "2");
    g.appendChild(l);
    const t1 = make("line");
    const t2 = make("line");
    if (isHoriz) {
      t1.setAttribute("x1", `${x1}`); t1.setAttribute("y1", `${y1 - tickLen}`); t1.setAttribute("x2", `${x1}`); t1.setAttribute("y2", `${y1 + tickLen}`);
      t2.setAttribute("x1", `${x2}`); t2.setAttribute("y1", `${y2 - tickLen}`); t2.setAttribute("x2", `${x2}`); t2.setAttribute("y2", `${y2 + tickLen}`);
    } else {
      t1.setAttribute("x1", `${x1 - tickLen}`); t1.setAttribute("y1", `${y1}`); t1.setAttribute("x2", `${x1 + tickLen}`); t1.setAttribute("y2", `${y1}`);
      t2.setAttribute("x1", `${x2 - tickLen}`); t2.setAttribute("y1", `${y2}`); t2.setAttribute("x2", `${x2 + tickLen}`); t2.setAttribute("y2", `${y2}`);
    }
    [t1, t2].forEach((t) => {
      t.setAttribute("stroke", colors.dim);
      t.setAttribute("stroke-width", "2");
      g.appendChild(t);
    });
    const t = make("text");
    t.setAttribute("x", `${isHoriz ? (x1 + x2) / 2 : x1 - 15}`);
    t.setAttribute("y", `${isHoriz ? y1 - 15 : (y1 + y2) / 2 + 5}`);
    t.setAttribute("text-anchor", isHoriz ? "middle" : "end");
    t.setAttribute("fill", colors.dim);
    t.setAttribute("font-size", "14");
    t.setAttribute("font-weight", "bold");
    t.setAttribute("font-family", "JetBrains Mono, monospace");
    t.textContent = label;
    g.appendChild(t);
    svg.appendChild(g);
  };

  if (type === "rect") {
    const rw = p.rect.width || 300;
    const rd = p.rect.depth || 600;
    const padding = 120;
    const scale = (W - padding * 2) / Math.max(rw, rd);
    const bw = rw * scale, bh = rd * scale;
    const ox = (W - bw) / 2, oy = (H - bh) / 2;

    const rect = make("rect");
    rect.setAttribute("x", `${ox}`); rect.setAttribute("y", `${oy}`);
    rect.setAttribute("width", `${bw}`); rect.setAttribute("height", `${bh}`);
    rect.setAttribute("rx", "3");
    rect.setAttribute("fill", colors.concrete);
    rect.setAttribute("stroke", colors.concreteStroke);
    rect.setAttribute("stroke-width", "2");
    svg.appendChild(rect);

    const sCover = cover * scale;
    const sDia = sdia * scale;
    const sThick = Math.max(3, sDia * 0.8);
    const sx = ox + sCover, sy = oy + sCover;
    const sw = bw - 2 * sCover, sh = bh - 2 * sCover;

    const stirrup = make("rect");
    stirrup.setAttribute("x", `${sx}`); stirrup.setAttribute("y", `${sy}`);
    stirrup.setAttribute("width", `${sw}`); stirrup.setAttribute("height", `${sh}`);
    stirrup.setAttribute("rx", "10");
    stirrup.setAttribute("fill", "none");
    stirrup.setAttribute("stroke", colors.stirrup);
    stirrup.setAttribute("stroke-width", `${sThick}`);
    svg.appendChild(stirrup);

    const hookLen = Math.min(45, sw * 0.12);
    [{ x: sx + 15, y: sy }, { x: sx, y: sy + 15 }].forEach((h) => {
      const ln = make("line");
      ln.setAttribute("x1", `${h.x}`); ln.setAttribute("y1", `${h.y}`);
      ln.setAttribute("x2", `${h.x + hookLen * 0.707}`); ln.setAttribute("y2", `${h.y + hookLen * 0.707}`);
      ln.setAttribute("stroke", colors.stirrup);
      ln.setAttribute("stroke-width", `${sThick}`);
      ln.setAttribute("stroke-linecap", "round");
      svg.appendChild(ln);
    });

    // Cover label
    const coverT = make("text");
    coverT.setAttribute("x", `${ox - 5}`);
    coverT.setAttribute("y", `${oy + sCover / 2 + 4}`);
    coverT.setAttribute("text-anchor", "end");
    coverT.setAttribute("fill", colors.callout);
    coverT.setAttribute("font-size", "11");
    coverT.setAttribute("font-weight", "bold");
    coverT.textContent = `${cover}mm`;
    svg.appendChild(coverT);

    // Bars
    const total = n1 + n2;
    const maxBarDia = Math.max(d1, d2, 12);
    const barRad = maxBarDia * scale * 0.5 + 2;
    const barInset = sDia * 0.5 + barRad;
    const bX1 = sx + barInset, bY1 = sy + barInset;
    const bX2 = sx + sw - barInset, bY2 = sy + sh - barInset;
    const bWi = bX2 - bX1, bHi = bY2 - bY1;

    const barPos: { x: number; y: number }[] = [];

    if (p.barsForWidth && p.barsForWidth > 0 && p.barsForDepth && p.barsForDepth > 0) {
      const nW_rule = p.barsForWidth;
      const total = n1 + n2;
      const rem = Math.max(0, total - 4);
      
      // Calculate actual number of inner pairs for each face-type
      // We fill the width face to the rule limit first, then everything else goes to depth
      const wPairs = Math.min(nW_rule - 2, Math.floor(rem / 2));
      const dPairs = Math.floor((rem - 2 * wPairs) / 2);

      // 1. Corners
      barPos.push({ x: bX1, y: bY1 }, { x: bX2, y: bY1 }, { x: bX2, y: bY2 }, { x: bX1, y: bY2 });

      // 2. Width face inner bars (Top and Bottom) - Distributed evenly
      for (let i = 1; i <= wPairs; i++) {
        const ratio = i / (wPairs + 1);
        barPos.push({ x: bX1 + ratio * bWi, y: bY1 });
        barPos.push({ x: bX1 + ratio * bWi, y: bY2 });
      }

      // 3. Depth face inner bars (Left and Right) - Distributed evenly
      for (let i = 1; i <= dPairs; i++) {
        const ratio = i / (dPairs + 1);
        barPos.push({ x: bX1, y: bY1 + ratio * bHi });
        barPos.push({ x: bX2, y: bY1 + ratio * bHi });
      }
    } else {
      const effectiveTotal = Math.max(total, 4);
      barPos.push({ x: bX1, y: bY1 }, { x: bX2, y: bY1 }, { x: bX2, y: bY2 }, { x: bX1, y: bY2 });
      const rem = effectiveTotal - 4;
      if (rem > 0) {
        const hFace = rw - 2 * (cover + sdia);
        const vFace = rd - 2 * (cover + sdia);
        const totalFace = 2 * hFace + 2 * vFace;
        let nTop = Math.round(rem * (hFace / totalFace));
        let nLeft = Math.round(rem * (vFace / totalFace));
        let nBot = nTop, nRight = nLeft;
        let placed = nTop + nBot + nLeft + nRight;
        while (placed < rem) {
          if (vFace >= hFace) { nLeft++; nRight++; placed += 2; }
          else { nTop++; nBot++; placed += 2; }
        }
        while (placed > rem) {
          if (nLeft > 0 && placed - rem >= 2) { nLeft--; nRight--; placed -= 2; }
          else if (nTop > 0) { nTop--; placed--; }
          else if (nBot > 0) { nBot--; placed--; }
          else break;
        }
        for (let i = 1; i <= nTop; i++) barPos.push({ x: bX1 + (i * bWi) / (nTop + 1), y: bY1 });
        for (let i = 1; i <= nBot; i++) barPos.push({ x: bX1 + (i * bWi) / (nBot + 1), y: bY2 });
        for (let i = 1; i <= nLeft; i++) barPos.push({ x: bX1, y: bY1 + (i * bHi) / (nLeft + 1) });
        for (let i = 1; i <= nRight; i++) barPos.push({ x: bX2, y: bY1 + (i * bHi) / (nRight + 1) });
      }
    }

    const actualDrawCount = Math.min(total, barPos.length);
    barPos.forEach((pt, i) => {
      const c = make("circle");
      c.setAttribute("cx", `${pt.x}`); c.setAttribute("cy", `${pt.y}`);
      const dia = Math.max(i < n1 ? d1 : d2, 12);
      c.setAttribute("r", `${dia * scale * 0.5}`);
      const inUse = i < actualDrawCount;
      c.setAttribute("fill", inUse ? (i < n1 ? colors.bar1 : colors.bar2) : "transparent");
      c.setAttribute("stroke", inUse ? (isDark ? "#08090a" : "#fff") : colors.dim);
      c.setAttribute("stroke-width", "1.5");
      if (!inUse) c.setAttribute("stroke-dasharray", "4 2");
      svg.appendChild(c);
    });

    dLine(ox, oy - 60, ox + bw, oy - 60, `${rw} mm`);
    dLine(ox - 70, oy, ox - 70, oy + bh, `${rd} mm`);
  } else if (type === "circ") {
    const diaVal = p.circ.dia || 600;
    const padding = 120;
    const R = (W - padding * 2) / 2;
    const cx = W / 2, cy = H / 2;
    const scale = (R * 2) / diaVal;

    const c = make("circle");
    c.setAttribute("cx", `${cx}`); c.setAttribute("cy", `${cy}`); c.setAttribute("r", `${R}`);
    c.setAttribute("fill", colors.concrete);
    c.setAttribute("stroke", colors.concreteStroke);
    c.setAttribute("stroke-width", "2");
    svg.appendChild(c);

    const sCover = cover * scale;
    const ringR = R - sCover;
    const stir = make("circle");
    stir.setAttribute("cx", `${cx}`); stir.setAttribute("cy", `${cy}`); stir.setAttribute("r", `${ringR}`);
    stir.setAttribute("fill", "none");
    stir.setAttribute("stroke", colors.stirrup);
    stir.setAttribute("stroke-width", "4");
    svg.appendChild(stir);

    const total = n1 + n2;
    const effectiveTotal = Math.max(total, 6);
    const barInset = sdia * scale * 0.5 + Math.max(d1, d2, 12) * scale * 0.5 + 4;
    const barRingR = ringR - barInset;
    for (let i = 0; i < effectiveTotal; i++) {
      const angle = ((i * 360) / effectiveTotal - 90) * (Math.PI / 180);
      const bx = cx + barRingR * Math.cos(angle);
      const by = cy + barRingR * Math.sin(angle);
      const bc = make("circle");
      bc.setAttribute("cx", `${bx}`); bc.setAttribute("cy", `${by}`);
      const dia = Math.max(i < (n1 + n2) ? (i < n1 ? d1 : d2) : 12, 12);
      bc.setAttribute("r", `${dia * scale * 0.5}`);
      const inUse = i < total;
      bc.setAttribute("fill", inUse ? (i < n1 ? colors.bar1 : colors.bar2) : "transparent");
      bc.setAttribute("stroke", inUse ? (isDark ? "#08090a" : "#fff") : colors.dim);
      bc.setAttribute("stroke-width", "1.5");
      if (!inUse) bc.setAttribute("stroke-dasharray", "4 2");
      svg.appendChild(bc);
    }
    dLine(cx - R, cy + R + 60, cx + R, cy + R + 60, `Ø ${diaVal} mm`);
  } else {
    const { webW: bwVal, totalD: dVal, flangeW: bfVal, flangeD: dfVal } = p.lbeam;
    const padding = 100;
    const scale = (W - padding * 2) / Math.max(bfVal, dVal);
    const bw = bwVal * scale, D = dVal * scale, bf = bfVal * scale, df = dfVal * scale;
    const ox = (W - bf) / 2, oy = (H - D) / 2;

    const poly = make("polygon");
    poly.setAttribute("points", `${ox},${oy} ${ox + bf},${oy} ${ox + bf},${oy + df} ${ox + bw},${oy + df} ${ox + bw},${oy + D} ${ox},${oy + D}`);
    poly.setAttribute("fill", colors.concrete);
    poly.setAttribute("stroke", colors.concreteStroke);
    poly.setAttribute("stroke-width", "2");
    svg.appendChild(poly);

    const sCover = cover * scale;
    const sx = ox + sCover, sy = oy + sCover;
    const sw = bw - 2 * sCover, sh = D - 2 * sCover;
    const stir = make("rect");
    stir.setAttribute("x", `${sx}`); stir.setAttribute("y", `${sy}`);
    stir.setAttribute("width", `${sw}`); stir.setAttribute("height", `${sh}`);
    stir.setAttribute("rx", "8");
    stir.setAttribute("fill", "none");
    stir.setAttribute("stroke", colors.stirrup);
    stir.setAttribute("stroke-width", `${Math.max(3, sdia * scale * 0.8)}`);
    svg.appendChild(stir);

    const total = n1 + n2;
    const barInset = sdia * scale * 0.5 + Math.max(d1, d2, 12) * scale * 0.5 + 2;
    const barPos = [
      { x: ox + sCover + barInset, y: oy + sCover + barInset },
      { x: ox + bf - sCover - barInset, y: oy + sCover + barInset },
      { x: ox + bf - sCover - barInset, y: oy + df - sCover - barInset },
      { x: ox + bw + barInset, y: oy + df + barInset },
      { x: ox + bw - sCover - barInset, y: oy + D - sCover - barInset },
      { x: ox + sCover + barInset, y: oy + D - sCover - barInset },
    ];
    const effectiveTotal = Math.max(total, 6);
    barPos.forEach((pt, i) => {
      if (i >= effectiveTotal) return;
      const bc = make("circle");
      bc.setAttribute("cx", `${pt.x}`); bc.setAttribute("cy", `${pt.y}`);
      const dia = Math.max(i < total ? (i < n1 ? d1 : d2) : 12, 12);
      bc.setAttribute("r", `${dia * scale * 0.5}`);
      const inUse = i < total;
      bc.setAttribute("fill", inUse ? (i < n1 ? colors.bar1 : colors.bar2) : "transparent");
      bc.setAttribute("stroke", inUse ? (isDark ? "#08090a" : "#fff") : colors.dim);
      bc.setAttribute("stroke-width", "1.5");
      if (!inUse) bc.setAttribute("stroke-dasharray", "4 2");
      svg.appendChild(bc);
    });

    dLine(ox, oy - 60, ox + bf, oy - 60, `bf=${bfVal} mm`);
    dLine(ox - 70, oy, ox - 70, oy + D, `D=${dVal} mm`);
  }
}
