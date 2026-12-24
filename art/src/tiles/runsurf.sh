#!/bin/bash
# runsurf.sh RES MODULE NAME... : bakes each square in its own process so one failure does not stop the rest
R=$1; M=$2; shift 2
for n in "$@"; do timeout 900 nice -n 10 python3 g_bake.py $n $R $M > /home/claude/work/tiles/$n.log 2>&1 || echo "FAIL $n" >> /home/claude/work/tiles/fail.txt; done
echo done >> /home/claude/work/tiles/batch.txt
