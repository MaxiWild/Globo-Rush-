#!/bin/bash
# old2 old1 new = GloboRush.apk of three builds
P=com.ddr14k.globorush; BT=$(ls -d $ANDROID_HOME/build-tools/*|sort -V|tail -1)
say(){ echo "$*" | tee -a out.txt; }
trap 'echo "::notice title=T::$(sed ":a;N;\$!ba;s/\n/%0A/g" out.txt)"' EXIT
cert(){ $BT/apksigner verify --print-certs $1 2>/dev/null | grep -m1 'SHA-256' | sed 's/.*: //' | cut -c1-16; }
ver(){ $BT/aapt2 dump badging $1 | head -1 | cut -d' ' -f3-4; }
for d in old2 old1 new; do say "$d cert=$(cert $d/GloboRush.apk) $(ver $d/GloboRush.apk)"; done
inst(){ adb install "$@" 2>&1 | grep -E 'Success|INSTALL|rror' | head -1 | cut -c1-220; }
adb root; sleep 3; adb wait-for-device
say "1 fresh old2: $(inst old2/GloboRush.apk)"
say "1 old1 over old2: $(inst -r old1/GloboRush.apk)"
exit 0
