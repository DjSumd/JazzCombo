# Engraving normaliser per Dijon's rules:
#  - beam by BEAT (so a beat-1 or beat-3 rest is followed by a lone flagged
#    quaver then a beamed pair, never a rest + three beamed quavers)
#  - stems: notes on the middle line and above = down, below = up, UNLESS the
#    note is beamed to a majority on the other side (then follow the majority).
from music21 import converter, clef, stream, meter, beam, pitch, harmony, note as m21note

def middle_dia(part):
    cl = part.recurse().getElementsByClass(clef.Clef).first()
    if isinstance(cl, clef.BassClef):
        return pitch.Pitch('D3').diatonicNoteNum
    return pitch.Pitch('B4').diatonicNoteNum  # treble

def note_pos(n, mid):
    # distance of the note (or the furthest pitch of a chord) from the middle line
    ps = list(n.pitches)
    far = max(ps, key=lambda p: abs(p.diatonicNoteNum - mid))
    return far.diatonicNoteNum - mid

def _is_quaver(e):
    return (not e.isRest) and (not e.duration.tuplets) and abs(float(e.quarterLength) - 0.5) < 1e-6

def _is_quaver_rest(e):
    return e.isRest and abs(float(e.quarterLength) - 0.5) < 1e-6

def rebeam_straight_quavers(s):
    """Beam straight quavers in groups of four across each half-bar (beats 1+2,
       beats 3+4). A beam group may only START on a downbeat, so a quaver rest on
       the beat isolates the following offbeat quaver and the beam restarts on the
       next downbeat (e.g. rest, lone quaver, beamed pair). Half-bars that contain
       triplets, semiquavers or longer notes keep their original beaming, which is
       already correct for that material."""
    for part in s.parts:
        for m in part.getElementsByClass(stream.Measure):
            # The half-bar grid below assumes 4/4. Other meters (3/4, 6/8,
            # 6/4) keep the beaming the file came with, which is correct
            # for that material; re-gridding it would cut compound beats.
            ts = m.timeSignature or m.getContextByClass(meter.TimeSignature)
            if ts is not None and ts.ratioString != "4/4":
                continue
            # Chord symbols live in notesAndRests too; they carry no time and
            # must not shadow the real note at their offset or join beam runs.
            byoff = {round(float(e.offset), 3): e for e in m.notesAndRests
                     if not isinstance(e, harmony.Harmony)}
            for h in (0.0, 2.0):
                slots = [byoff.get(round(h + 0.5 * k, 3)) for k in range(4)]
                win = [byoff[o] for o in byoff if h - 1e-6 <= o < h + 2 - 1e-6]
                # Only act on a pure eighth-grid half-bar (four quavers/quaver-rests).
                if len(win) != 4 or any(x is None for x in slots):
                    continue
                if not all(_is_quaver(x) or _is_quaver_rest(x) for x in slots):
                    continue
                for x in slots:
                    if not x.isRest:
                        x.beams = beam.Beams()
                k = 0
                while k < 4:
                    x = slots[k]
                    if x.isRest or k in (1, 3):
                        # rests and offbeats that were not swept into a run stay unbeamed
                        k += 1
                        continue
                    run = [x]
                    j = k + 1
                    while j < 4 and _is_quaver(slots[j]):
                        run.append(slots[j]); j += 1
                    if len(run) >= 2:
                        run[0].beams.append('start')
                        for mid in run[1:-1]:
                            mid.beams.append('continue')
                        run[-1].beams.append('stop')
                    k = j if j > k else k + 1

def set_stems(s):
    for part in s.parts:
        mid = middle_dia(part)
        for m in part.getElementsByClass(stream.Measure):
            seq = [n for n in m.notes if not isinstance(n, harmony.Harmony)]
            i = 0
            while i < len(seq):
                n = seq[i]
                bl = n.beams.beamsList if n.beams else []
                if bl and bl[0].type == 'start':
                    grp = [n]; j = i + 1
                    while j < len(seq):
                        grp.append(seq[j])
                        bj = seq[j].beams.beamsList
                        if bj and bj[0].type == 'stop':
                            break
                        j += 1
                    high = sum(1 for g in grp if note_pos(g, mid) >= 0)
                    low = len(grp) - high
                    d = 'down' if high >= low else 'up'
                    for g in grp:
                        g.stemDirection = d
                    i = j + 1
                else:
                    if n.duration.type != 'whole':
                        n.stemDirection = 'down' if note_pos(n, mid) >= 0 else 'up'
                    i += 1

def normalise(s):
    # Group straight quavers in fours (with the rest exception); leave tuplet and
    # mixed bars as the transcription has them. Then set stems by the position rule.
    rebeam_straight_quavers(s)
    set_stems(s)
    return s

if __name__ == "__main__":
    import os
    SRC = r"C:\Users\dijon\Desktop\COmbo\Autumn Leaves- Cannonball Adderley Alto Saxo Solo.musicxml"
    s = converter.parse(SRC)
    from music21 import interval
    s = s.transpose(interval.Interval('M6'))  # eb
    normalise(s)
    # diagnostic: measure 2 beam + stem pattern
    part = s.parts[0]
    meas = list(part.getElementsByClass(stream.Measure))
    mid = middle_dia(part)
    for mi in (1, 2, 3):
        m = meas[mi]
        desc = []
        for n in m.notes:
            bt = n.beams.beamsList[0].type if (n.beams and n.beams.beamsList) else '-'
            desc.append("%s/%s/%s" % (n.pitches[0].nameWithOctave, n.stemDirection, bt))
        print("m%d:" % (mi + 1), "  ".join(desc))
