# Ξαναφτιάχνει τον ήρωα με τις υφές του, από το σμίλεμα ως τα αρχεία του παιχνιδιού. R: πρόχειρος φάκελος. Θέλει: npm i meshoptimizer, pip install xatlas scipy pillow
#   bash psisimo.sh            όλα            bash psisimo.sh ψήσιμο     μόνο οι εικόνες (όταν αλλάζει το psisimo_iroas.c)
set -e; T=$(cd "$(dirname "$0")" && pwd); R=${R:-/tmp/iro}; N=${N:-$T}; mkdir -p $R; C="gcc -O3 -march=native -ffast-math -w -fopenmp"
if [ -z "$1" ]; then
  $C $T/sculpt.c -lm -o $R/sculpt; (cd $R && ./sculpt kK)
  cd $N; node $T/aplo.mjs $R k .9; node $T/aplo.mjs $R K .45; MINA=.003 python3 $T/xedipl.py $R kK; node $T/pack.mjs $T/../models.js $R kK
fi
B=${B:-4096}; $C $T/psisimo_iroas.c -lm -o $R/psisimo; $R/psisimo $R kK 1024 ao; $R/psisimo $R kK $B
mkdir -p $T/../yfes; python3 $T/psisimo.py $R $B iroas 2048,512 $T/../yfes
