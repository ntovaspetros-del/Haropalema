// Ζυγός: 1 β, 2 σ, 3 ν, 4 τ, 5 υ, 6 γ, 7 Β, 8 Σ, 9 Ν, 0 Τ (κεφαλαία: κεφάλια σε πυκνό πλέγμα).
// gcc -O2 zygosfn.c -lm -o /tmp/kh/zyg && (cd /tmp/kh && ./zyg && mv 1.raw β.raw && mv 2.raw σ.raw && mv 3.raw ν.raw && mv 4.raw τ.raw && mv 5.raw υ.raw && mv 6.raw γ.raw && mv 7.raw Β.raw && mv 8.raw Σ.raw && mv 9.raw Ν.raw && mv 0.raw Τ.raw) && node pack.mjs ../models.js /tmp/kh βσντυγΒΣΝΤ 1.4
#define DYO
#define ZYG
#define B1 {-.78f,-.04f,-.46f}
#define B2 {.78f,1.545f,.44f}
#define H1 {-.20f,1.487f,-.22f}
#define H2 {.20f,1.93f,.17f}
#define SET const int NM=10;const char*nm="1234567890";void(*fs[])(V)={z0,z1,z2,z3,vounov,skylos,z0,z1,z2,z3};float st[]={.0170f,.0170f,.0170f,.0170f,.0190f,.0110f,.0076f,.0072f,.0076f,.0076f};V lo[]={B1,B1,B1,B1,{-.95f,-.04f,-.42f},{-.20f,-.03f,-.78f},H1,H1,H1,H1},hi[]={B2,B2,B2,B2,{.95f,1.86f,.44f},{.20f,.96f,.74f},H2,H2,H2,H2};
#include "sculpt.c"
