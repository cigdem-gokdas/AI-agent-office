// Command mobile-check runs the read-only mobilecheck rules over one folder
// and prints a JSON report. Exit code 1 means a medium or high finding.
//
//	go run ./cmd/mobile-check path/to/app
package main

import (
	"encoding/json"
	"fmt"
	"os"

	"example.com/local-owner-controls/mobilecheck"
)

func main() {
	if len(os.Args) != 2 {
		fmt.Fprintln(os.Stderr, "usage: mobile-check <project-folder>")
		os.Exit(2)
	}
	report, err := mobilecheck.Scan(os.Args[1])
	if err != nil {
		fmt.Fprintln(os.Stderr, "mobile-check:", err)
		os.Exit(2)
	}
	out := json.NewEncoder(os.Stdout)
	out.SetIndent("", "  ")
	_ = out.Encode(report)
	if report.Blocked() {
		os.Exit(1)
	}
}
