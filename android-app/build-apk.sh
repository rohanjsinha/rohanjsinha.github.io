#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT/android-app"
BUILD="$APP/build"
SDK="${ANDROID_HOME:-/opt/android-sdk}"
PLATFORM="$SDK/platforms/android-35/android.jar"
BT="$SDK/build-tools/35.0.0"
KEYSTORE="${TRAINNOW_KEYSTORE:-$APP/.trainnow-release.jks}"
OUT_APK="$ROOT/public/downloads/TrainNow.apk"

rm -rf "$BUILD"
mkdir -p "$BUILD/gen" "$BUILD/obj" "$BUILD/dex" \
         "$APP/res/mipmap-xxhdpi" "$APP/res/mipmap-xxxhdpi" \
         "$ROOT/public/downloads"

cp "$ROOT/public/radar-192.png" "$APP/res/mipmap-xxhdpi/ic_launcher.png"
cp "$ROOT/public/radar-512.png" "$APP/res/mipmap-xxxhdpi/ic_launcher.png"

echo "[1/6] Compiling resources with aapt2..."
"$BT/aapt2" compile --dir "$APP/res" -o "$BUILD/res.zip"

echo "[2/6] Linking APK resources & generating R.java..."
"$BT/aapt2" link \
  -o "$BUILD/unsigned.apk" \
  -I "$PLATFORM" \
  --manifest "$APP/AndroidManifest.xml" \
  --java "$BUILD/gen" \
  --auto-add-overlay \
  "$BUILD/res.zip"

echo "[3/6] Compiling Java sources..."
javac --release 11 \
  -cp "$PLATFORM" \
  -d "$BUILD/obj" \
  "$BUILD/gen/io/github/rohanjsinha/trainnow/R.java" \
  "$APP/src/io/github/rohanjsinha/trainnow/MainActivity.java"

echo "[4/6] Dexing bytecode with d8..."
"$BT/d8" --lib "$PLATFORM" --output "$BUILD/dex" \
  $(find "$BUILD/obj" -name '*.class')

echo "[5/6] Packaging & zipaligning APK..."
cp "$BUILD/unsigned.apk" "$BUILD/withdex.apk"
(cd "$BUILD/dex" && zip -q -u "$BUILD/withdex.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$BUILD/withdex.apk" "$BUILD/aligned.apk"

echo "[6/6] Signing TrainNow.apk..."
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass trainnow123 \
    -keypass trainnow123 \
    -alias trainnow \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=TrainNow, O=ROHAN, C=IN" >/dev/null 2>&1
fi

"$BT/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias trainnow \
  --ks-pass pass:trainnow123 \
  --key-pass pass:trainnow123 \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$OUT_APK" \
  "$BUILD/aligned.apk"

"$BT/apksigner" verify --print-certs "$OUT_APK" | head -n 5
ls -lh "$OUT_APK"
echo "DONE: $OUT_APK"
