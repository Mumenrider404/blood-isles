import json,sys,glob,statistics as st
G=[json.loads(l) for f in sys.argv[1:] for l in open(f) if l.startswith('{')]
print('games',len(G),'errors',sum(1 for g in G if g['err']),'stalls(r60)',sum(1 for g in G if g['end']>=60),'no winner',sum(1 for g in G if g['win'] is None))
ends=[g['end'] for g in G]; print('length median',st.median(ends),'max',max(ends))
def tab(key):
  A={};W={}
  for g in G:
    for i,rc in enumerate(g['rc']):
      k=key(g,i); A[k]=A.get(k,0)+1; W[k]=W.get(k,0)+(g['win']==i)
  for k in sorted(A,key=str): print(f'  {k!s:12} n={A[k]:3} win={W[k]/A[k]*100:5.1f}%')
print('by race'); tab(lambda g,i:g['rc'][i])
print('by path'); tab(lambda g,i:g['cls'][i] or ('-'+g['rc'][i]))
U={}
for g in G:
  for k,v in g['ults'].items(): U[k]=U.get(k,0)+v
print('path ults',U)
for g in G:
  if g['err']: print('ERR',g['seed'],g['err'])
