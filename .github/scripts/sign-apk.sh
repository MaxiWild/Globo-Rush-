#!/usr/bin/env bash
# Re-signs an APK with the permanent key, so that a new version installs over the old one and keeps the progress.
# ANDROID_SIGNING_KEY is one line: base64(PKCS#8 private key, DER) "." base64(X.509 certificate, DER)
# Usage: ANDROID_SIGNING_KEY=... sign-apk.sh <apk>
set -euo pipefail

apk=$1
apksigner="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)/apksigner"
summary=${GITHUB_STEP_SUMMARY:-/dev/null}

if [ -z "${ANDROID_SIGNING_KEY:-}" ]; then
  echo "::warning::Секрет ANDROID_SIGNING_KEY не задан: APK подписан временным ключом и не установится поверх другой версии"
  echo "⚠️ APK подписан **временным** ключом: поверх другой версии он не установится." >> "$summary"
  exit 0
fi

umask 077
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT

key=$(printf %s "$ANDROID_SIGNING_KEY" | tr -d '[:space:]')
if ! { printf %s "${key%%.*}" | base64 -d > "$dir/key.der" &&
       printf %s "${key#*.}" | base64 -d > "$dir/cert.der" &&
       openssl pkey -inform DER -in "$dir/key.der" -pubout -out "$dir/key.pub" &&
       openssl x509 -inform DER -in "$dir/cert.der" -noout -pubkey > "$dir/cert.pub" &&
       cmp -s "$dir/key.pub" "$dir/cert.pub"; } 2>/dev/null; then
  echo "::error::Секрет ANDROID_SIGNING_KEY повреждён или вставлен не полностью: скопируйте ключ заново целиком"
  exit 1
fi

"$apksigner" sign --key "$dir/key.der" --cert "$dir/cert.der" "$apk"
rm -f "$apk.idsig"

code=$(openssl x509 -inform DER -in "$dir/cert.der" -noout -fingerprint -sha256 | sed 's/.*=//; s/://g' | cut -c1-8)
sha1=$(openssl x509 -inform DER -in "$dir/cert.der" -noout -fingerprint -sha1 | sed 's/.*=//')
echo "::notice::APK подписан постоянным ключом, код ключа $code. SHA-1 для Firebase (вход через Google): $sha1"
echo "✅ APK подписан **постоянным** ключом, код ключа \`$code\`." >> "$summary"
