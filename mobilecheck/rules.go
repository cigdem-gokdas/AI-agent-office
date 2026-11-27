// Package mobilecheck is a small, read-only static checker for app projects
// (Flutter, Android, iOS, web, Go). It looks for a fixed list of risky
// configuration and secret patterns. It does not run the app, scan
// dependencies for CVEs or prove that a project is secure.
package mobilecheck

import (
	"path"
	"regexp"
)

// Severity of a finding. "review" means "a human should look at why this is
// needed"; it is not a vulnerability by itself.
const (
	High   = "high"
	Medium = "medium"
	Review = "review"
)

// Rule is one deterministic text pattern.
type Rule struct {
	Code      string
	Severity  string
	Rationale string
	Pattern   *regexp.Regexp
}

// ConfigRules catch insecure platform and transport settings.
var ConfigRules = []Rule{
	{"android_debug_enabled", Medium, "Debuggable application configuration needs release-build review; development use may be intentional.", regexp.MustCompile(`android:debuggable\s*=\s*["']true["']`)},
	{"android_cleartext_enabled", Medium, "Cleartext transport is permitted by configuration; review production network policy.", regexp.MustCompile(`android:usesCleartextTraffic\s*=\s*["']true["']`)},
	{"ios_arbitrary_network_loads", Medium, "App transport security allows arbitrary loads; verify release exceptions.", regexp.MustCompile(`(?s)<key>NSAllowsArbitraryLoads</key>\s*<true\s*/>`)},
	{"tls_certificate_verification_disabled", Medium, "Certificate validation appears disabled; a manual code/context review is required.", regexp.MustCompile(`InsecureSkipVerify\s*:\s*true|(?s)badCertificateCallback.{0,200}=>\s*true`)},
	{"dynamic_eval_candidate", Medium, "Dynamic evaluation can execute untrusted text if inputs are uncontrolled; pattern alone does not establish exploitability.", regexp.MustCompile(`\beval\s*\(`)},
	{"cors_wildcard_candidate", Medium, "Wildcard origin configuration requires review of environment and credential handling.", regexp.MustCompile(`(?i)Access-Control-Allow-Origin["']?\s*[:=]\s*["']\*["']`)},
	{"debug_configuration_candidate", Medium, "Debug mode appears enabled; check whether this is a production or intentional development configuration.", regexp.MustCompile(`(?i)["']debug["']\s*:\s*true`)},
}

// SecretRules catch credentials committed into source. Matched values are
// never printed.
var SecretRules = []Rule{
	{"private_key_marker", High, "A private key block is present in the source tree.", regexp.MustCompile(`-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----`)},
	{"provider_token_pattern", High, "A well-known provider token format (Anthropic, OpenAI, GitHub, AWS) appears in the source.", regexp.MustCompile(`\b(?:sk-ant-[A-Za-z0-9_-]{20,}|sk-proj-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[A-Z0-9]{16})\b`)},
	{"literal_secret_assignment", High, "A key, token, client secret or password appears to be hard-coded.", regexp.MustCompile(`(?i)(?:api[_-]?key|access[_-]?token|client[_-]?secret|password)\s*["']?\s*[:=]\s*["'][^"'\r\n]{12,}["']`)},
}

// SensitiveAndroidPermissions are flagged for review when declared in
// AndroidManifest.xml: the app should need them and ask for consent.
var SensitiveAndroidPermissions = []string{
	"android.permission.RECORD_AUDIO",
	"android.permission.ACCESS_FINE_LOCATION",
	"android.permission.READ_CONTACTS",
	"android.permission.QUERY_ALL_PACKAGES",
	"android.permission.REQUEST_INSTALL_PACKAGES",
}

const permissionRationale = "A sensitive permission is declared; necessity, runtime consent and release scope require review. Declaration alone is not a vulnerability."

// ProjectType recognises a project from a marker file name.
func ProjectType(name string) string {
	switch path.Base(name) {
	case "pubspec.yaml":
		return "Flutter/Dart"
	case "AndroidManifest.xml":
		return "Android"
	case "Info.plist":
		return "iOS"
	case "package.json":
		return "Web/JavaScript (manifest only)"
	case "go.mod":
		return "Go/backend"
	case "project.godot":
		return "Godot game"
	case "ProjectSettings.asset":
		return "Unity game"
	}
	if path.Ext(name) == ".html" {
		return "Web/HTML"
	}
	return ""
}
