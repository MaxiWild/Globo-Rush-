#!/bin/bash
# old2 old1 new = GloboRush.apk of three builds
P=com.ddr14k.globorush; BT=$(ls -d $ANDROID_HOME/build-tools/*|sort -V|tail -1)
say(){ echo "$*" | tee -a out.txt; }
trap 'echo "::notice title=T::$(sed ":a;N;\$!ba;s/\n/%0A/g" out.txt)"' EXIT
cert(){ $BT/apksigner verify --print-certs $1 2>/dev/null | grep -m1 'SHA-256' | sed 's/.*: //' | cut -c1-16; }
ver(){ $BT/aapt2 dump badging $1 | head -1 | cut -d' ' -f3-4; }
for d in old2 old1 new; do say "$d cert=$(cert $d/GloboRush.apk) $(ver $d/GloboRush.apk)"; done
inst(){ adb install "$@" 2>&1 | tail -1 | cut -c1-160; }
adb root; sleep 3; adb wait-for-device
say "1 fresh old2: $(inst old2/GloboRush.apk)"
say "1 old1 over old2: $(inst -r old1/GloboRush.apk)"
adb uninstall $P
export ANDROID_SIGNING_KEY=$(node .github/tmp/gen.js)
export ANDROID_SIGNING_KEY; cp -r old1 a; cp -r new b
.github/scripts/sign-apk.sh a/GloboRush.apk; .github/scripts/sign-apk.sh b/GloboRush.apk
say "2 a cert=$(cert a/GloboRush.apk) b cert=$(cert b/GloboRush.apk)"
save(){ adb shell "cat /data/data/$P/app_webview/Default/'Local Storage'/leveldb/*.log /data/data/$P/app_webview/Default/'Local Storage'/leveldb/*.ldb 2>/dev/null" | tr -d '\0' | grep -a -o 'globo_rush_save_v2' | wc -l; }
info(){ adb shell dumpsys package $P | grep -E 'versionCode|firstInstall|lastUpdate' | tr -s ' \n' ' '; }
say "2 install a: $(inst a/GloboRush.apk)"
start(){ adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null; sleep 25; }
start
for i in $(seq 1 60); do adb shell input tap $((RANDOM%2000+100)) $((RANDOM%900+50)); sleep 0.4; [ $((i%20)) = 0 ] && adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null; done
sleep 5; adb exec-out screencap -p > s1.png
adb shell am force-stop $P; sleep 2
say "2 before: save=$(save) $(info)"
adb shell "cd /data/data/$P/app_webview/Default/'Local Storage'/leveldb && md5sum * " > m1
say "2 install b over a: $(inst -r b/GloboRush.apk)"
adb shell "cd /data/data/$P/app_webview/Default/'Local Storage'/leveldb && md5sum * " > m2
cmp m1 m2 && say "2 storage files identical after update ($(wc -l < m1))"
start; adb exec-out screencap -p > s2.png
say "2 after start: save=$(save) $(info) running=$(adb shell pidof $P)"
say "3 downgrade a over b: $(inst -r a/GloboRush.apk)"
unset ANDROID_SIGNING_KEY
.github/scripts/sign-apk.sh new/GloboRush.apk; say "4 no key exit=$?"
ANDROID_SIGNING_KEY=abc.def .github/scripts/sign-apk.sh new/GloboRush.apk; say "4 broken key exit=$?"
exit 0
