// 1 σ, 2 τ, 3 ρ, 4 ψ, 5 β, 6 φ, 7 δ σώματα. a..g τα κεφάλια τους (Σ Τ Ρ Ψ Β Φ Δ). Χτίζεται από το ola.sh
#define ZYG
#define ZYG2
#define DYO
#define B1 {-.84f,-.04f,-.50f}
#define B2 {.84f,1.560f,.50f}
#define H1 {-.24f,1.487f,-.24f}
#define H2 {.24f,1.93f,.20f}
#define SET const int NM=14;const char*nm="1234567abcdefg";void(*fs[])(V)={lias,mitros2,antreas,despo,kl0,kl1,kl2,lias,mitros2,antreas,despo,kl0,kl1,kl2};float st[]={.0165f,.0165f,.0155f,.0160f,.0165f,.0165f,.0165f,.0078f,.0076f,.0072f,.0074f,.0076f,.0076f,.0076f};V lo[]={B1,B1,B1,B1,B1,B1,B1,{-.36f,1.487f,-.24f},H1,H1,H1,H1,H1,H1},hi[]={B2,B2,B2,B2,B2,B2,B2,H2,H2,H2,H2,H2,H2,H2};
#include "sculpt.c"
