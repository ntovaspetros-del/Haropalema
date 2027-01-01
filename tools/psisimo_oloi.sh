# Υφές για όλους εκτός από τον ήρωα (εκείνος: psisimo.sh). Λίστα και χαρακτηριστικά του καθενός: yfes_lista.txt
#   R2=<φάκελος με τα d_* του ola.sh> bash psisimo_oloi.sh [όνομα ...]      χωρίς όνομα: όλοι.   ΜΟΝΟ_ΨΗΣΙΜΟ=1: κρατά το ξεδίπλωμα που υπάρχει
set -e; T=$(cd "$(dirname "$0")" && pwd); R=${R:-/tmp/ol}; R2=${R2:-/tmp/kh2}; N=${N:-$T}; B=${B:-2048}; mkdir -p $R $T/../yfes
[ $# = 0 ] && set -- $(awk '!/^#/&&$2!="iroas"{print $2}' $T/yfes_lista.txt)
for n in "$@"; do
  read L NM TL BD HD W < <(awk -v n=$n '$2==n' $T/yfes_lista.txt); D=$R/$n; mkdir -p $D; K=b; [ $HD = - ] || K=bB
  if [ -z "$ΜΟΝΟ_ΨΗΣΙΜΟ$ONLY" ]; then cp $R2/d_$TL/$BD.raw $D/b.raw; cd $N; if [ $HD = - ]; then node $T/aplo.mjs $D b .8; else cp $R2/d_$TL/$HD.raw $D/B.raw; node $T/aplo.mjs $D b .9; node $T/aplo.mjs $D B .5; fi; MINA=.003 python3 $T/xedipl.py $D $K; fi
  X=$R/ps_$TL; [ $X -nt $T/psisimo_oloi.c ] && [ $X -nt $T/psisimo.h ] && [ $X -nt $T/psisimo_main.h ] || (cd $T && gcc -O3 -march=native -ffast-math -w -fopenmp -DFNF="\"$TL.c\"" psisimo_oloi.c -lm -o $X)
  export WHO7="$W"; $X $D $K 512 ao $BD $HD; $X $D $K $B tex $BD $HD; python3 $T/psisimo.py $D $B $n 1024,512 ${O:-$T/../yfes}; echo "$n έτοιμο"
done
