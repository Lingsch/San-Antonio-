#!/bin/sh
# sh spots.sh OUT x z R N [seed] [cols] [--night]: looks at N random sidewalks round a point -> $ART_WORK/shots/OUT.jpg
W=${ART_WORK:-/home/claude/work}; cd "$(dirname "$0")" && node spots.mjs "$2" "$3" "$4" "$5" "${6:-1}" > $W/sv_$1.txt 2> $W/ss_$1.txt && node street.mjs sp_$1 $(cat $W/ss_$1.txt) | tail -1 | cut -c1-90 && python3 street.py sp_$1 $(cat $W/sv_$1.txt) --cols ${7:-3} --size ${SZ:-640 400} $8 --out $W/shots/$1.jpg; rm -f $W/streets/sp_$1.*
