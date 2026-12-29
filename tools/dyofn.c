// d Πνιγμένος Διβαράς, g Γραφιάς. D G: κεφάλι σε πυκνό πλέγμα.
// mkdir -p /tmp/kh && gcc -O2 dyofn.c -lm -o /tmp/kh/dyo && (cd /tmp/kh && ./dyo && python3 "$OLDPWD/khani_pack.py" "$OLDPWD/../models.js" dgDG)
#define DYO
#define SET const int NM=4;const char*nm="dgDG";void(*fs[])(V)={divar,graf,divar,graf};float st[]={.0150f,.0142f,.0072f,.0068f};V lo[]={{-.80f,-.04f,-.34f},{-.80f,-.04f,-.42f},{-.24f,1.487f,-.26f},{-.24f,1.487f,-.26f}},hi[]={{.80f,1.545f,.34f},{.80f,1.545f,.42f},{.24f,1.98f,.22f},{.24f,1.98f,.22f}};
#include "sculpt.c"
