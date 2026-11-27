package mobilecheck

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func codes(fs []Finding) map[string]int {
	m := map[string]int{}
	for _, f := range fs {
		m[f.Code]++
	}
	return m
}

func write(t *testing.T, root, rel, body string) {
	t.Helper()
	p := filepath.Join(root, rel)
	if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(p, []byte(body), 0o644); err != nil {
		t.Fatal(err)
	}
}

func TestPlatformRules(t *testing.T) {
	manifest := `<manifest>
  <uses-permission android:name="android.permission.RECORD_AUDIO"/>
  <application android:debuggable="true" android:usesCleartextTraffic="true"/>
</manifest>`
	got := codes(CheckFile("android/app/src/main/AndroidManifest.xml", []byte(manifest)))
	for _, want := range []string{"android_debug_enabled", "android_cleartext_enabled", "sensitive_declared_permission_requires_context"} {
		if got[want] != 1 {
			t.Errorf("%s: got %d", want, got[want])
		}
	}
	plist := "<dict>\n<key>NSAllowsArbitraryLoads</key>\n<true/>\n</dict>"
	if codes(CheckFile("ios/Runner/Info.plist", []byte(plist)))["ios_arbitrary_network_loads"] != 1 {
		t.Error("ATS arbitrary loads not found")
	}
	dart := "client.badCertificateCallback = (cert, host, port) => true;"
	if codes(CheckFile("lib/api.dart", []byte(dart)))["tls_certificate_verification_disabled"] != 1 {
		t.Error("disabled TLS check not found")
	}
}

func TestSecretsAreReportedWithoutValues(t *testing.T) {
	// Fake values are assembled at runtime so this file holds no token-shaped literal.
	fake := "gh" + "p_" + strings.Repeat("a1", 18)
	f := CheckFile("lib/config.dart", []byte("const t = '"+fake+"';\nconst apiKey = \"not-a-real-key-123\";"))
	got := codes(f)
	if got["provider_token_pattern"] != 1 || got["literal_secret_assignment"] != 1 {
		t.Fatalf("unexpected findings: %v", got)
	}
	for _, x := range f {
		if strings.Contains(x.Rationale, fake) {
			t.Fatal("matched value leaked into the finding")
		}
	}
}

func TestCleanProjectAndScan(t *testing.T) {
	root := t.TempDir()
	write(t, root, "pubspec.yaml", "name: demo\n")
	write(t, root, "lib/main.dart", "void main() {}\n")
	write(t, root, "node_modules/x/index.js", "eval(input)")
	r, err := Scan(root)
	if err != nil {
		t.Fatal(err)
	}
	if r.Blocked() || len(r.Findings) != 0 || r.FilesRead != 2 {
		t.Fatalf("clean project: %+v", r)
	}
	if len(r.ProjectTypes) != 1 || r.ProjectTypes[0] != "Flutter/Dart" {
		t.Fatalf("types: %v", r.ProjectTypes)
	}
	write(t, root, "web/app.js", "res.setHeader('Access-Control-Allow-Origin', '*'); // ok\nconst cfg = {\"debug\": true};")
	if r, _ = Scan(root); !r.Blocked() {
		t.Fatal("expected a blocking finding")
	}
}
