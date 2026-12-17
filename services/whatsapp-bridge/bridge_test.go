package main

import (
	"testing"

	"go.mau.fi/whatsmeow/proto/waE2E"
	"google.golang.org/protobuf/proto"
)

func TestNormalizeDigits(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"9701942835", "919701942835"},
		{"+91 9701942835", "919701942835"},
		{"09701942835", "919701942835"},
		{"919701942835", "919701942835"},
		{"", ""},
	}
	for _, tc := range cases {
		got := normalizeDigits(tc.in)
		if got != tc.want {
			t.Errorf("normalizeDigits(%q) = %q, want %q", tc.in, got, tc.want)
		}
	}
}

func TestExtractMessageText(t *testing.T) {
	if got := extractMessageText(nil); got != "" {
		t.Fatalf("expected empty for nil, got %q", got)
	}
	msg1 := &waE2E.Message{Conversation: proto.String("  Hello GenClinic  ")}
	if got := extractMessageText(msg1); got != "Hello GenClinic" {
		t.Fatalf("expected 'Hello GenClinic', got %q", got)
	}
	msg2 := &waE2E.Message{
		ExtendedTextMessage: &waE2E.ExtendedTextMessage{
			Text: proto.String("Book appointment"),
		},
	}
	if got := extractMessageText(msg2); got != "Book appointment" {
		t.Fatalf("expected 'Book appointment', got %q", got)
	}
}
