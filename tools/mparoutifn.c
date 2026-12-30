// Μπαρουταποθήκη: 1 Καψάλης, 2 Λαγουμιτζής, 3 4 τα κεφάλια τους σε πυκνό πλέγμα. Στο παιχνίδι λέγονται κ λ Κ Λ.
// gcc -O2 mparoutifn.c -lm -o /tmp/kh/mpar && (cd /tmp/kh && ./mpar && mv 1.raw κ.raw && mv 2.raw λ.raw && mv 3.raw Κ.raw && mv 4.raw Λ.raw) && node pack.mjs ../models.js /tmp/kh κλΚΛ
#define DYO
#define MPAR
#define B1 {-.76f,-.04f,-.42f}
#define B2 {.76f,1.545f,.42f}
#define H1 {-.20f,1.487f,-.22f}
#define H2 {.20f,1.95f,.17f}
#define SET const int NM=4;const char*nm="1234";void(*fs[])(V)={kapsalis,lagoum,kapsalis,lagoum};float st[]={.0165f,.0165f,.0072f,.0072f};V lo[]={B1,B1,H1,H1},hi[]={B2,B2,H2,H2};
#include "sculpt.c"
