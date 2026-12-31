// Παλιοί κάτοικοι και κοινοί εχθροί: b χανιτζής, w βαρκάρης, t δάσκαλος, m πραματευτού, e γριά, h ανύπαντρη, r αρουραίος, q Ποντικομάνα
// gcc -O2 anthropoifn.c -lm -o /tmp/kh/oi && (cd /tmp/kh && ./oi) && node pack.mjs ../models.js /tmp/kh bwtmehrqBWTME 1.0
#define KHANI
#define B1 {-.80f,-.04f,-.48f}
#define B2 {.80f,1.545f,.44f}
#define H1 {-.24f,1.487f,-.26f}
#define H2 {.24f,1.98f,.22f}
#define SET const int NM=13;const char*nm="bwtmeBWTMEhrq";void(*fs[])(V)={fk0,fk1,fk2,fk3,fk5,fk0,fk1,fk2,fk3,fk5,fk6,rt0,rt1};float st[]={.0170f,.0170f,.0170f,.0170f,.0170f,.0075f,.0075f,.0075f,.0075f,.0075f,.0170f,.0110f,.0130f};V lo[]={B1,B1,B1,B1,B1,H1,H1,H1,H1,H1,{-.95f,-.04f,-.48f},{-.26f,-.03f,-1.46f},{-.30f,-.03f,-1.46f}},hi[]={B2,B2,B2,B2,B2,H2,H2,H2,H2,H2,{.95f,1.90f,.46f},{.26f,.50f,.66f},{.30f,.62f,.66f}};
#include "sculpt.c"
