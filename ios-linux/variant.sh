# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Rollbrook har bara en variant.
#   . ios-linux/variant.sh [rollbrook]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-rollbrook}
case "$VARIANT" in
  rollbrook) APPNAMN=Rollbrook; BUNDLE=io.eightbitcat.rollbrook; APPID=6849536313; NAMN="Rollbrook"; SCHEMA=rollbrook ;;
  *) echo "okänd variant «$VARIANT» (rollbrook)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
