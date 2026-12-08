# Render each design (P2, P1, V1-1..3) from its geometry: 3/4 isometric + top view, dark-on-white.
import json, sys, math, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle, Polygon
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
import numpy as np
D = json.load(open("/home/claude/site/r2/site_r2.json"))["design"]
OUT = "/home/claude/site/export/out/"
INK, MID, LIGHT, ACC, BOX = "#1d2126", "#5b6470", "#c9ced6", "#2f8f6b", "#d9a75b"

def cuboid(c, s):
    x, y, z = c; a, b, h = [v / 2 for v in s]
    V = np.array([[x+i*a, y+j*b, z+k*h] for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)])
    F = [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]
    return [[V[i] for i in f] for f in F]

def render(d):
    g = d["geometry"]; mm = 1 / 1000
    M = [(x, y) for x, y in g["motor_positions_m"]]
    R = g["prop_diameter_mm"] * mm / 2
    # landing gear: box-straddling T-skids (same rule as r2.js gearOf); V1 without a gear spec gets a safe placeholder layout
    gg = g.get("gear") or {}; bx_ = g["box_mm"]; gap = gg.get("box_gap_mm", 30)
    gh = max(gg.get("height_mm", 0), gap + bx_[2] + gg.get("box_ground_clearance_mm", 65)) * mm
    track = max(gg.get("track_mm", 0), bx_[1] + 180) * mm; skid = max(gg.get("skid_length_mm", 0), track / mm) * mm
    zt = gh + 0.025; arm_z = zt                       # body (50 mm tall) sits on top of the gear: plate bottom at gh
    bp = [v * mm for v in g["body_plate_mm"]]; bat = [v * mm for v in g["battery_cassette_mm"]]; box = [v * mm for v in g["box_mm"]]
    fig = plt.figure(figsize=(10, 4.6), dpi=110)
    # --- isometric
    ax = fig.add_axes([-0.06, -0.06, 0.7, 1.12], projection="3d", computed_zorder=False); ax.set_proj_type("ortho")
    body_h = 0.05
    bz = arm_z - body_h/2 - 0.03 - box[2]/2
    c = Poly3DCollection(cuboid((0, 0, bz), box), facecolor=BOX, edgecolor="#7a5a26", lw=0.6, alpha=0.9); c.set_zorder(1); ax.add_collection3d(c)
    if g.get("body_shape") == "hexagon":
        r = bp[0]/2; ring = [(r*math.cos(k*math.pi/3), r*math.sin(k*math.pi/3)) for k in range(6)]
        faces = [[(x, y, arm_z - body_h/2) for x, y in ring], [(x, y, arm_z + body_h/2) for x, y in ring]] + [[(*ring[k], arm_z - body_h/2), (*ring[(k+1)%6], arm_z - body_h/2), (*ring[(k+1)%6], arm_z + body_h/2), (*ring[k], arm_z + body_h/2)] for k in range(6)]
    else: faces = cuboid((0, 0, arm_z), (bp[0], bp[1], body_h))
    c = Poly3DCollection(faces, facecolor="#3a4049", edgecolor=INK, lw=0.6); c.set_zorder(4); ax.add_collection3d(c)
    c = Poly3DCollection(cuboid((0, 0, arm_z + body_h/2 + bat[2]/2), bat), facecolor=ACC, edgecolor=INK, lw=0.6); c.set_zorder(5); ax.add_collection3d(c)
    for (x, y) in M:
        ax.plot([0, x], [0, y], [arm_z, arm_z], color=INK, lw=3.2, solid_capstyle="round", zorder=3)
        ax.plot([x, x], [y, y], [arm_z, arm_z + 0.045], color=INK, lw=6, zorder=6)
        t = np.linspace(0, 2*np.pi, 60)
        ax.plot(x + R*np.cos(t), y + R*np.sin(t), arm_z + 0.05, color=MID, lw=0.9, zorder=8)
        ax.add_collection3d(Poly3DCollection([list(zip(x + R*np.cos(t), y + R*np.sin(t), [arm_z + 0.05]*60))], facecolor=LIGHT, alpha=0.35, edgecolor="none", zorder=7))
        a = math.atan2(y, x) + 0.6
        ax.plot([x - R*0.95*math.cos(a), x + R*0.95*math.cos(a)], [y - R*0.95*math.sin(a), y + R*0.95*math.sin(a)], [arm_z + 0.05]*2, color=INK, lw=1.6, zorder=8)
    for sy in (-1, 1):   # downtube outside the box (y = +/- track/2), skid along x on the ground
        y = sy * track / 2
        ax.plot([0, 0], [sy * bp[1] / 2 * 0.8, y], [arm_z - body_h/2 + 0.01] * 2, color="#3a4049", lw=4, solid_capstyle="butt", zorder=4)   # gear tab
        ax.plot([0, 0], [y, y], [arm_z - body_h/2 + 0.01, 0.008], color=MID, lw=2.4, zorder=2 if sy < 0 else 6)
        ax.plot([-skid/2, skid/2], [y, y], [0.008, 0.008], color=MID, lw=2.6, solid_capstyle="round", zorder=0 if sy > 0 else 0)
    # 8 Dec 2026 (drop2): POC delivery hardware (same dimensions as r2.js deliveryHw). On the drone: servo release recessed through the
    # bottom plate on 2 aluminium angles, PETG guides on the skids. On the box (leaves with it): 2 black PP straps crossed under the box
    # and over the lid with plastic buckles, and a white cable-tie loop from the crossing up to the release pin. Visible faces only (+x, -y, top).
    DH = any("box release" in b["part"].lower() for b in d["bom"]) and bool(g.get("gear"))
    if DH:
        PP, BK, TIE, ALU, PETG = "#16181c", "#5b6470", "#f2f2ee", "#9aa3ad", "#3f9e78"
        lid = gh - gap * mm; bot = lid - box[2]; hl, hw = box[0] / 2, box[1] / 2; so, st, sw = 0.001, 0.0006, 0.012
        y0 = lid + 0.010; pinz = y0 + 0.006
        c = Poly3DCollection(cuboid((0, 0, y0 + 0.012 + 0.0105), (0.054, 0.040, 0.021)), facecolor="#2a2e34", edgecolor=INK, lw=0.5); c.set_zorder(3.5); ax.add_collection3d(c)
        for k in (-1, 1):
            c = Poly3DCollection(cuboid((0, k * 0.0125, y0 + 0.006), (0.054, 0.015, 0.012)), facecolor="#b9c0c8", edgecolor=INK, lw=0.4); c.set_zorder(3.6 if k < 0 else 3.4); ax.add_collection3d(c)
            c = Poly3DCollection(cuboid((0, k * 0.027, gh + 0.003), (0.054, 0.014, 0.002)), facecolor=ALU, edgecolor=INK, lw=0.3); c.set_zorder(3.45); ax.add_collection3d(c)   # bracket flange
        # straps: strap A along x (over the lid, down the +x end), strap B along y (over the lid, down the -y side); black band with a thin light edge
        xa, zb = hl + so + st, hw + so + 2 * st
        for xs, ys, zs in (([-xa, xa, xa], [0, 0, 0], [lid + so, lid + so, bot - so]), ([0, 0, 0], [zb, -zb, -zb], [lid + so + st, lid + so + st, bot - so])):
            ax.plot(xs, ys, zs, color=LIGHT, lw=4.2, zorder=1.55, solid_capstyle="butt"); ax.plot(xs, ys, zs, color=PP, lw=3.0, zorder=1.6, solid_capstyle="butt")
        c = Poly3DCollection(cuboid((xa + 0.0015, 0, (lid + bot) / 2), (0.003, 0.016, 0.018)), facecolor=BK, edgecolor=INK, lw=0.3); c.set_zorder(1.7); ax.add_collection3d(c)        # buckle A
        c = Poly3DCollection(cuboid((0, -zb - 0.0015, (lid + bot) / 2), (0.016, 0.003, 0.018)), facecolor=BK, edgecolor=INK, lw=0.3); c.set_zorder(1.7); ax.add_collection3d(c)       # buckle B
        # cable-tie loop: two legs from the crossing up to the pin, half-round over it
        t_ = np.linspace(0, np.pi, 20); ltop = lid + so + 2 * st
        ax.plot(np.r_[-0.0045, -0.0045 * np.cos(t_), 0.0045], [0] * 22, np.r_[ltop, pinz + 0.0045 * np.sin(t_), ltop], color=TIE, lw=1.6, zorder=3.55)
        ax.plot(np.r_[-0.0045, -0.0045 * np.cos(t_), 0.0045], [0] * 22, np.r_[ltop, pinz + 0.0045 * np.sin(t_), ltop], color=INK, lw=0.4, zorder=3.56)
        for x in (-0.15, 0.15):
            for k in (-1, 1):
                zo = 6 if k < 0 else 0.5; yi = k * (hw + 0.005)
                for cc, dd in (((x, k * track / 2, 0.019), (0.03, 0.02, 0.006)), ((x, k * (hw + 0.010 + track / 2 - 0.010) / 2, 0.019), (0.03, track / 2 - 0.010 - hw - 0.010, 0.006)),
                               ((x, yi + k * 0.0025, 0.068), (0.03, 0.005, 0.104))):
                    c = Poly3DCollection(cuboid(cc, dd), facecolor=PETG, edgecolor=INK, lw=0.3); c.set_zorder(zo); ax.add_collection3d(c)
    ext = max(max(abs(v) for p in M for v in p) + R, 0.5)
    ax.set_xlim(-ext, ext); ax.set_ylim(-ext, ext); ax.set_zlim(0, 2*ext * 0.5)
    ax.set_box_aspect((1, 1, 0.5), zoom=1.08); ax.view_init(elev=24, azim=-58); ax.set_axis_off()
    fig.text(0.03, 0.93, "3/4 view", fontsize=10, color=MID, family="DejaVu Sans")
    # --- top view
    a2 = fig.add_axes([0.6, 0.1, 0.38, 0.8]); a2.set_aspect("equal"); a2.axis("off")
    for (x, y) in M:
        a2.plot([0, x], [0, y], color=INK, lw=3, solid_capstyle="round", zorder=2)
        a2.add_patch(Circle((x, y), R, facecolor=LIGHT, alpha=0.45, edgecolor=MID, lw=0.8, zorder=1))
        a2.add_patch(Circle((x, y), 0.03, color=INK, zorder=3))
    a2.add_patch(Rectangle((-box[0]/2, -box[1]/2), box[0], box[1], fill=False, ls="--", edgecolor="#a07a36", lw=1, zorder=2))
    for sy in (-1, 1):
        a2.plot([-skid/2, skid/2], [sy*track/2]*2, color=MID, lw=2.2, solid_capstyle="round", zorder=2)
        a2.add_patch(Circle((0, sy*track/2), 0.014, color=MID, zorder=3))
    if g.get("body_shape") == "hexagon":
        r = bp[0] / 2; a2.add_patch(Polygon([(r*math.cos(k*math.pi/3), r*math.sin(k*math.pi/3)) for k in range(6)], facecolor="#3a4049", edgecolor=INK, zorder=3))
    else:
        a2.add_patch(Rectangle((-bp[0]/2, -bp[1]/2), bp[0], bp[1], facecolor="#3a4049", edgecolor=INK, zorder=3))
    if DH:
        a2.add_patch(Rectangle((-hl - 0.002, -sw / 2), 2 * hl + 0.004, sw, facecolor=PP, edgecolor=LIGHT, lw=0.4, zorder=2.5))
        a2.add_patch(Rectangle((-sw / 2, -hw - 0.002), sw, 2 * hw + 0.004, facecolor=PP, edgecolor=LIGHT, lw=0.4, zorder=2.5))
        a2.add_patch(Rectangle((hl + 0.002, -0.008), 0.003, 0.016, facecolor=BK, edgecolor=INK, lw=0.3, zorder=2.55))
        a2.add_patch(Rectangle((-0.008, -hw - 0.005), 0.016, 0.003, facecolor=BK, edgecolor=INK, lw=0.3, zorder=2.55))
        for x in (-0.15, 0.15):
            for k in (-1, 1):
                z0, z1 = hw + 0.005, track / 2 + 0.010
                a2.add_patch(Rectangle((x - 0.015, z0 if k > 0 else -z1), 0.03, z1 - z0, facecolor=PETG, edgecolor=INK, lw=0.3, zorder=2.6))
    a2.add_patch(Rectangle((-bat[0]/2, -bat[1]/2), bat[0], bat[1], facecolor=ACC, edgecolor=INK, zorder=4))
    if DH: a2.add_patch(Rectangle((-0.027, -0.020), 0.054, 0.040, fill=False, ls=":", edgecolor="#ffffff", lw=0.8, zorder=5))
    a2.set_xlim(-ext, ext); a2.set_ylim(-ext - 0.12, ext)
    y0 = -ext - 0.06; a2.plot([-ext, -ext + 0.5], [y0, y0], color=INK, lw=2); [a2.plot([v, v], [y0 - 0.015, y0 + 0.015], color=INK, lw=1.5) for v in (-ext, -ext + 0.5)]
    a2.text(-ext + 0.25, y0 + 0.03, "0.5 m", ha="center", fontsize=9, color=INK)
    fw = g["footprint_m"]; a2.text(ext, y0 + 0.03, f"{fw[0]:.2f} × {fw[1]:.2f} m incl. props", ha="right", fontsize=9, color=MID)
    fig.text(0.6, 0.93, "Top view", fontsize=10, color=MID)
    # legend
    items = [(INK, "arms + motors"), (LIGHT, f'{g["prop_diameter_in"]}" props'), ("#3a4049", "centre body"), (ACC, "battery"), (BOX, "40×30×25 cm box"), (MID, "skid gear")]
    if DH: items += [(PP, "PP box straps"), (PETG, "PETG guides")]
    dx = 0.162 if len(items) <= 6 else 0.121
    for i, (c, t) in enumerate(items):
        fig.patches.append(Rectangle((0.02 + i*dx, 0.035), 0.012, 0.03, transform=fig.transFigure, facecolor=c, edgecolor=INK, lw=0.4))
        fig.text(0.036 + i*dx, 0.04, t, fontsize=8 if len(items) <= 6 else 7.2, color=INK)
    p = OUT + d["id"] + ".png"; fig.savefig(p, dpi=110, facecolor="white"); plt.close(fig)
    return p

if __name__ == "__main__":
    for d in D["poc_top3"] + D["v1_top3"]: print(render(d))
