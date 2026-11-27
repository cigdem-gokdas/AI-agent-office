package mobilecheck

import (
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

// Finding is one match. It carries the file and line, never the matched text.
type Finding struct {
	Path      string `json:"path"`
	Line      int    `json:"line"`
	Code      string `json:"code"`
	Severity  string `json:"severity"`
	Rationale string `json:"rationale"`
}

// Report is the result of scanning one folder.
type Report struct {
	ProjectTypes []string  `json:"project_types"`
	FilesRead    int       `json:"files_read"`
	Skipped      []string  `json:"skipped,omitempty"`
	Findings     []Finding `json:"findings"`
}

// Blocked reports whether any finding is medium or high.
func (r Report) Blocked() bool {
	for _, f := range r.Findings {
		if f.Severity == High || f.Severity == Medium {
			return true
		}
	}
	return false
}

const maxFileBytes = 1 << 20

var skipDirs = map[string]bool{".git": true, "node_modules": true, "build": true, ".dart_tool": true, "Pods": true, ".gradle": true, "dist": true}

// CheckFile applies every rule to one file's bytes.
func CheckFile(name string, b []byte) []Finding {
	text := string(b)
	var out []Finding
	line := func(at int) int { return 1 + strings.Count(text[:at], "\n") }
	for _, group := range [][]Rule{ConfigRules, SecretRules} {
		for _, rule := range group {
			for _, m := range rule.Pattern.FindAllStringIndex(text, 8) {
				out = append(out, Finding{name, line(m[0]), rule.Code, rule.Severity, rule.Rationale})
			}
		}
	}
	if filepath.Base(name) == "AndroidManifest.xml" {
		for _, p := range SensitiveAndroidPermissions {
			if at := strings.Index(text, p); at >= 0 {
				out = append(out, Finding{name, line(at), "sensitive_declared_permission_requires_context", Review, permissionRationale})
			}
		}
	}
	return out
}

// Scan walks root read-only. Symlinks, special files, files over 1 MiB and
// dependency/build folders are skipped.
func Scan(root string) (Report, error) {
	info, err := os.Stat(root)
	if err != nil {
		return Report{}, err
	}
	if !info.IsDir() {
		return Report{}, errors.New("scan root must be a folder")
	}
	report, types := Report{ProjectTypes: []string{}, Findings: []Finding{}}, map[string]bool{}
	err = filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, _ := filepath.Rel(root, p)
		rel = filepath.ToSlash(rel)
		if d.IsDir() {
			if p != root && skipDirs[d.Name()] {
				return filepath.SkipDir
			}
			return nil
		}
		if !d.Type().IsRegular() {
			report.Skipped = append(report.Skipped, rel)
			return nil
		}
		if fi, err := d.Info(); err != nil || fi.Size() > maxFileBytes {
			report.Skipped = append(report.Skipped, rel)
			return nil
		}
		b, err := os.ReadFile(p)
		if err != nil {
			return err
		}
		report.FilesRead++
		if t := ProjectType(rel); t != "" {
			types[t] = true
		}
		report.Findings = append(report.Findings, CheckFile(rel, b)...)
		return nil
	})
	for t := range types {
		report.ProjectTypes = append(report.ProjectTypes, t)
	}
	sort.Strings(report.ProjectTypes)
	return report, err
}
