#!/bin/zsh
# usage: run.sh TAG firstSeed perProc procs
cd /private/tmp/claude-501/s/563406897893/scratchpad/poc
J=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
T=$1; S0=$2; N=$3; P=$4; mkdir -p out; rm -f out/$T.*
for a in 0 1; do for i in $(seq 0 $((P-1))); do $J core_sim.js sim.js -- $((S0 + i*N)) $N $a > out/$T.a$a.$i & done; done
wait; echo done $T
