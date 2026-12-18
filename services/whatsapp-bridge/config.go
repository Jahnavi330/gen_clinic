package main

import (
	"bufio"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	GenClinicAPIURL              string
	BridgeSecret                 string
	VercelAutomationBypassSecret string
	WhatsAppRecipientMode        string
	WhatsAppTestAllowlist        string
	ListenAddr                   string
	SessionDBPath                string
	PollIntervalSeconds          int
	PrintQRTerminal              bool
}

func parseRecipientMode(raw string) string {
	if strings.EqualFold(strings.TrimSpace(raw), "production") {
		return "production"
	}
	return "test"
}

func loadDotEnv(path string) {
	f, err := os.Open(path)
	if err != nil {
		return
	}
	defer f.Close()

	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		idx := strings.IndexByte(line, '=')
		if idx <= 0 {
			continue
		}
		key := strings.TrimSpace(line[:idx])
		val := strings.TrimSpace(line[idx+1:])
		val = strings.Trim(val, `"'`)
		if os.Getenv(key) == "" {
			_ = os.Setenv(key, val)
		}
	}
}

func LoadConfig() Config {
	loadDotEnv(".env")

	apiURL := strings.TrimRight(strings.TrimSpace(os.Getenv("GENCLINIC_API_URL")), "/")
	if apiURL == "" {
		apiURL = "http://localhost:3000"
	}

	secret := strings.TrimSpace(os.Getenv("WHATSAPP_BRIDGE_SECRET"))
	vercelBypassSecret := strings.TrimSpace(os.Getenv("VERCEL_AUTOMATION_BYPASS_SECRET"))
	recipientMode := parseRecipientMode(os.Getenv("WHATSAPP_RECIPIENT_MODE"))
	testAllowlist := strings.TrimSpace(os.Getenv("WHATSAPP_TEST_ALLOWLIST"))

	listenAddr := strings.TrimSpace(os.Getenv("BRIDGE_LISTEN_ADDR"))
	if listenAddr == "" {
		listenAddr = "127.0.0.1:8085"
	}

	dbPath := strings.TrimSpace(os.Getenv("WHATSAPP_SESSION_DB_PATH"))
	if dbPath == "" {
		dbPath = "./data/whatsapp-session.db"
	}

	pollSec := 5
	if raw := strings.TrimSpace(os.Getenv("POLL_INTERVAL_SECONDS")); raw != "" {
		if n, err := strconv.Atoi(raw); err == nil && n >= 2 && n <= 60 {
			pollSec = n
		}
	}

	printQR := true
	if raw := strings.TrimSpace(os.Getenv("PRINT_QR_TERMINAL")); strings.EqualFold(raw, "false") {
		printQR = false
	}

	return Config{
		GenClinicAPIURL:              apiURL,
		BridgeSecret:                 secret,
		VercelAutomationBypassSecret: vercelBypassSecret,
		WhatsAppRecipientMode:        recipientMode,
		WhatsAppTestAllowlist:        testAllowlist,
		ListenAddr:                   listenAddr,
		SessionDBPath:                dbPath,
		PollIntervalSeconds:          pollSec,
		PrintQRTerminal:              printQR,
	}
}
