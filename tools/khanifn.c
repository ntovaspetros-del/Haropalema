// Οι τρεις του χανιού: a Ασήμω, f Τάσος, j Μακρής. Κεφάλι σε πιο πυκνό πλέγμα (κεφαλαίο γράμμα).
// mkdir -p /tmp/kh && gcc -O2 khanifn.c -lm -o /tmp/kh/khani && (cd /tmp/kh && ./khani) && (cd /tmp/kh && python3 "$OLDPWD/khani_pack.py" "$OLDPWD/../models.js")
#define KHANI
#define SET const int NM=6;const char*nm="afjAFJ";void(*fs[])(V)={fa,ff,makris,fa,ff,makris};float st[]={.0185f,.0165f,.0165f,.0072f,.0072f,.0068f};V lo[]={{-.76f,-.04f,-.42f},{-.78f,-.04f,-.32f},{-.80f,-.04f,-.56f},{-.24f,1.487f,-.26f},{-.24f,1.487f,-.26f},{-.24f,1.487f,-.26f}},hi[]={{.76f,1.545f,.42f},{.78f,1.545f,.32f},{.80f,1.545f,.56f},{.24f,1.98f,.22f},{.24f,1.98f,.22f},{.24f,1.98f,.22f}};
#include "sculpt.c"
