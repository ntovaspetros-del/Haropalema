# Ξαναχτίζει τα πλέγματα όλων των χαρακτήρων στον φάκελο $R. Μετά: node pack.mjs ../models.js $R <γράμματα> 1.1 για σώματα, 0.6 για κεφάλια (κεφαλαία)
set -e; T=$(cd "$(dirname "$0")" && pwd); R=${R:-/tmp/kh2}; mkdir -p $R; cd $T
C="gcc -O3 -march=native -ffast-math -w"
b(){ $C ${3:-} $1.c -lm -o $R/$1 && mkdir -p $R/d_$1 && (cd $R/d_$1 && ../$1 $2); }
b sculpt "kvclK" & b anthropoifn "" & wait
b khanifn "" & b dyofn "" & wait
b mathfn "" & b zygosfn "" & wait
b mparoutifn ""
cp $R/d_sculpt/*.raw $R/d_anthropoifn/*.raw $R/d_khanifn/*.raw $R/d_dyofn/*.raw $R/d_mathfn/*.raw $R
for n in β:1 σ:2 ν:3 τ:4 υ:5 γ:6 Β:7 Σ:8 Ν:9 Τ:0; do cp $R/d_zygosfn/${n#*:}.raw $R/${n%:*}.raw; done
for n in κ:1 λ:2 Κ:3 Λ:4; do cp $R/d_mparoutifn/${n#*:}.raw $R/${n%:*}.raw; done
b zoafn "" -DFINE=.6f
for n in π:1 ε:2 η:3 ω:4; do cp $R/d_zoafn/${n#*:}.raw $R/${n%:*}.raw; done
b zygos2fn "" # αντικαθιστά τα σ τ β του zygosfn
for n in σ:1 τ:2 ρ:3 ψ:4 β:5 φ:6 δ:7 Σ:a Τ:b Ρ:c Ψ:d Β:e Φ:f Δ:g; do cp $R/d_zygos2fn/${n#*:}.raw $R/${n%:*}.raw; done
