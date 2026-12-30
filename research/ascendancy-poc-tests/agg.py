import json, glob, sys, statistics as st, collections as C, math
tag = sys.argv[1]
def load(a): return [json.loads(l) for f in sorted(glob.glob(f'out/{tag}.a{a}.*')) for l in open(f) if l.startswith('{')]
A0, A1 = load(0), load(1)
RC = ['human','demon','fairy','beast','mage','dino','fish']
def wr(G, r):
    pl = sum(r in g['rc'] for g in G); w = sum(g['win'] == r for g in G); return w, pl
print(f'{tag}: games without paths {len(A0)}, with paths {len(A1)} (paired by seed: {len(set(g["seed"] for g in A0) & set(g["seed"] for g in A1))})')
print(f'{"race":8} {"off":>14} {"on":>14} {"delta":>7} {"95% CI of delta":>18}')
for r in RC:
    w0, n0 = wr(A0, r); w1, n1 = wr(A1, r)
    if not n0: continue
    p0, p1 = w0 / n0, w1 / n1; se = math.sqrt(p0 * (1 - p0) / n0 + p1 * (1 - p1) / n1)
    print(f'{r:8} {100*p0:5.1f}% ({w0:3}/{n0:3}) {100*p1:5.1f}% ({w1:3}/{n1:3}) {100*(p1-p0):+6.1f}  [{100*(p1-p0-1.96*se):+5.1f}, {100*(p1-p0+1.96*se):+5.1f}]')
e0 = [g['end'] for g in A0]; e1 = [g['end'] for g in A1]
d = [b['end'] - a['end'] for a, b in zip(sorted(A0, key=lambda g: g['seed']), sorted(A1, key=lambda g: g['seed']))]
sd = st.stdev(d) if len(d) > 1 else 0
print(f'mean length off {st.mean(e0):.2f} (median {st.median(e0)}) on {st.mean(e1):.2f} (median {st.median(e1)}) | paired delta {st.mean(d):+.2f} rounds, 95% CI [{st.mean(d)-1.96*sd/math.sqrt(len(d)):+.2f}, {st.mean(d)+1.96*sd/math.sqrt(len(d)):+.2f}]')
print(f'reach round 16: off {100*sum(x>=16 for x in e0)/len(e0):.0f}% on {100*sum(x>=16 for x in e1)/len(e1):.0f}% | hit 60 cap: off {sum(x>=60 for x in e0)} on {sum(x>=60 for x in e1)}')
for nm, G in [('off', A0), ('on', A1)]:
    el = [e for g in G for e in g['elim']]; nb = C.Counter((n['by'], n['cls']) for g in G for n in g['nexBy'])
    print(f'  {nm}: eliminations Lord {sum(e[1]=="lord" for e in el)} Nexus {sum(e[1]=="core" for e in el)} | Nexus kills by (race, path): {dict(nb)}')
U = C.Counter(); [U.update(g['ults']) for g in A1]
n = len(A1); print('  ults per game (on):', {k: round(v / n, 2) for k, v in sorted(U.items())})
print(f'  Ram Line casts/game {sum(g["ramN"] for g in A1)/n:.2f}, structure damage per Ram Line {sum(g["ramStruct"] for g in A1)/max(1,sum(g["ramN"] for g in A1)):.0f}')
rc = sum(g['ults'].get('dlord:reap', 0) for g in A1); print(f'  Reap Chain jumps {sum(g["reapChain"] for g in A1)} over {rc} Reap casts; games with any Soul {sum(1 for g in A1 if g["souls"].get("max"))}, max Souls dist {C.Counter(g["souls"].get("max", 0) for g in A1)}')
print(f'  Sanctuary casts {sum(g["sanct"] for g in A1)} (on warriors {sum(g["sanctW"] for g in A1)})')
pc = C.Counter(c for g in A1 for c in g['cls'] if c); print('  picks:', dict(pc))
if 'stdLord' in A1[0]: print(f'  Siege Standard: Lord hits on structures at 16+ {sum(g["stdLord"] for g in A1)}, warrior hits boosted {sum(g["stdWar"] for g in A1)}, Bastion Lord hits on structures (any round) {sum(g["lordAtkB"] for g in A1)} over {len(A1)} games')
