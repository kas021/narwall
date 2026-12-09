"""Adds slide transitions and entrance motion to a pptxgenjs deck.

Shapes named a<order>_<label>_<n> enter in order, each group 320 ms after the one before, starting
by themselves when the slide appears. The label picks the motion:
  mark / logo  the narwhal dives in from the upper right along its tusk
  wm           the big background narwhal drifts up into place
  num          zooms in        rule / chart   wipes in
  anything else rises into place while fading in
Usage: add_animations2.py in.pptx out.pptx
"""
import re
import sys
import zipfile

src, dst = sys.argv[1], sys.argv[2]
STEP_MS = 240


class Ids:
    def __init__(self):
        self.n = 4

    def next(self):
        self.n += 1
        return self.n


def tgt(spid):
    return f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'


def show(ids, spid):
    return (f'<p:set><p:cBhvr><p:cTn id="{ids.next()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
            f'{tgt(spid)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:to><p:strVal val="visible"/></p:to></p:set>')


def fx(ids, spid, filt, dur):
    return (f'<p:animEffect transition="in" filter="{filt}"><p:cBhvr><p:cTn id="{ids.next()}" dur="{dur}"/>'
            f'{tgt(spid)}</p:cBhvr></p:animEffect>')


def move(ids, spid, attr, start, dur):
    return (f'<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="{ids.next()}" dur="{dur}" accel="20000" decel="80000" fill="hold"/>'
            f'{tgt(spid)}<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:tavLst><p:tav tm="0"><p:val><p:strVal val="{start}"/></p:val></p:tav>'
            f'<p:tav tm="100000"><p:val><p:strVal val="#{attr}"/></p:val></p:tav></p:tavLst></p:anim>')


def body(ids, spid, label):
    if label in ("mark", "logo"):  # dive in along the tusk
        d = 1500
        return show(ids, spid) + move(ids, spid, "ppt_x", "#ppt_x+0.22", d) + move(ids, spid, "ppt_y", "#ppt_y-0.46", d) + fx(ids, spid, "fade", 900)
    if label == "wm":
        d = 2600
        return show(ids, spid) + move(ids, spid, "ppt_y", "#ppt_y+0.16", d) + move(ids, spid, "ppt_x", "#ppt_x-0.07", d) + fx(ids, spid, "fade", 1800)
    if label == "num":
        d = 800
        return show(ids, spid) + move(ids, spid, "ppt_w", "#ppt_w*0.82", d) + move(ids, spid, "ppt_h", "#ppt_h*0.82", d) + fx(ids, spid, "fade", 700)
    if label == "rule":
        return show(ids, spid) + fx(ids, spid, "wipe(left)", 900)
    if label == "chart":
        return show(ids, spid) + fx(ids, spid, "wipe(down)", 1200)
    d = 900
    return show(ids, spid) + move(ids, spid, "ppt_y", "#ppt_y+0.045", d) + fx(ids, spid, "fade", 800)


def timing(groups):
    ids, parts, first = Ids(), [], True
    for index, members in enumerate(groups):
        for spid, label in members:
            node = "afterEffect" if first else "withEffect"
            first = False
            parts.append(
                f'<p:par><p:cTn id="{ids.next()}" presetID="2" presetClass="entr" presetSubtype="4" fill="hold" nodeType="{node}">'
                f'<p:stCondLst><p:cond delay="{index * STEP_MS}"/></p:stCondLst><p:childTnLst>'
                + body(ids, spid, label) + "</p:childTnLst></p:cTn></p:par>")
    return (
        '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
        '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
        '<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/>'
        '<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
        '<p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
        + "".join(parts)
        + "</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>"
        "</p:childTnLst></p:cTn>"
        '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
        '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>'
        "</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>"
    )


with zipfile.ZipFile(src) as zin, zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        if item.filename.endswith("/"):
            continue
        data = zin.read(item.filename)
        m = re.fullmatch(r"ppt/slides/slide(\d+)\.xml", item.filename)
        if m:
            xml = data.decode("utf-8")
            found = re.findall(r'<p:cNvPr id="(\d+)" name="a(\d+)_([A-Za-z]+)_[^"]*"', xml)
            orders = sorted({int(order) for _, order, _ in found})
            groups = [[(spid, label) for spid, order, label in found if int(order) == wanted] for wanted in orders]
            first_or_last = "<p:fade/>"
            extra = f'<p:transition spd="slow">{first_or_last}</p:transition>' + (timing(groups) if groups else "")
            assert "<p:timing" not in xml and "<p:transition" not in xml
            xml = xml.replace("</p:sld>", extra + "</p:sld>")
            data = xml.encode("utf-8")
            print(item.filename, "animated:", sum(len(g) for g in groups), "groups:", len(groups))
        zout.writestr(item, data)
