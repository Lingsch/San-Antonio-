#!/bin/sh
# sh review.sh OUT KINDS N [seed] [cols]: looks at N random buildings of these kinds, each from its front -> $ART_WORK/shots/OUT.jpg
W=${ART_WORK:-/home/claude/work}; cd "$(dirname "$0")" && node pick.mjs "$2" "$3" "${4:-1}" > $W/rv_$1.txt 2> $W/rs_$1.txt && node street.mjs rv_$1 $(cat $W/rs_$1.txt) | tail -1 | cut -c1-90 && python3 street.py rv_$1 $(cat $W/rv_$1.txt) --cols ${5:-4} --size 480 330 --out $W/shots/$1.jpg; rm -f $W/streets/rv_$1.*
