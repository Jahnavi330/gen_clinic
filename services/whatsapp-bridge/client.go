package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

type APIClient struct {
	baseURL string
	secret  string
	http    *http.Client
}

func NewAPIClient(baseURL, secret string) *APIClient {
	return &APIClient{
		baseURL: baseURL,
		secret:  secret,
		http: &http.Client{
			Timeout: 15 * time.Second,
		},
	}
}

type BridgeJob struct {
	ID             string `json:"id"`
	EventID        string `json:"event_id"`
	EventType      string `json:"event_type"`
	RecipientPhone string `json:"recipient_phone"`
	RecipientName  string `json:"recipient_name"`
	MessageBody    string `json:"message_body"`
	BookingID      string `json:"booking_id"`
}

type PollResponse struct {
	Success bool        `json:"success"`
	Jobs    []BridgeJob `json:"jobs"`
	Command string      `json:"command"`
}

type InboundResponse struct {
	Success   bool   `json:"success"`
	ReplyText string `json:"reply_text"`
	MessageID string `json:"message_id"`
}

func (c *APIClient) doJSON(ctx context.Context, method, path string, payload any, out any) error {
	var body io.Reader
	if payload != nil {
		raw, err := json.Marshal(payload)
		if err != nil {
			return err
		}
		body = bytes.NewReader(raw)
	}

	req, err := http.NewRequestWithContext(ctx, method, c.baseURL+path, body)
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	if c.secret != "" {
		req.Header.Set("X-Bridge-Secret", c.secret)
	}

	resp, err := c.http.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	respBytes, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return err
	}

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("API %s %s returned %d: %s", method, path, resp.StatusCode, string(respBytes))
	}

	if out != nil && len(respBytes) > 0 {
		if err := json.Unmarshal(respBytes, out); err != nil {
			return err
		}
	}
	return nil
}

func (c *APIClient) SendHeartbeat(ctx context.Context, state BridgeStatusSnapshot) error {
	return c.doJSON(ctx, http.MethodPost, "/api/whatsapp/bridge/heartbeat", state, nil)
}

func (c *APIClient) PollJobs(ctx context.Context) (*PollResponse, error) {
	var res PollResponse
	if err := c.doJSON(ctx, http.MethodPost, "/api/whatsapp/bridge/poll", map[string]any{"limit": 10}, &res); err != nil {
		return nil, err
	}
	return &res, nil
}

func (c *APIClient) AckJob(ctx context.Context, jobID, status, waMsgID, errMsg string) error {
	return c.doJSON(ctx, http.MethodPost, "/api/whatsapp/bridge/ack", map[string]any{
		"job_id":              jobID,
		"status":              status,
		"whatsapp_message_id": waMsgID,
		"error_message":       errMsg,
	}, nil)
}

func (c *APIClient) ForwardInbound(ctx context.Context, fromPhone, pushName, waMsgID, text string, timestamp time.Time) (*InboundResponse, error) {
	var res InboundResponse
	err := c.doJSON(ctx, http.MethodPost, "/api/whatsapp/bridge/inbound", map[string]any{
		"from_phone":          fromPhone,
		"push_name":           pushName,
		"whatsapp_message_id": waMsgID,
		"text":                text,
		"timestamp":           timestamp.UTC().Format(time.RFC3339),
	}, &res)
	if err != nil {
		return nil, err
	}
	return &res, nil
}

func (c *APIClient) ForwardReceipt(ctx context.Context, waMsgIDs []string, receiptType string, timestamp time.Time) error {
	return c.doJSON(ctx, http.MethodPost, "/api/whatsapp/bridge/receipt", map[string]any{
		"whatsapp_message_ids": waMsgIDs,
		"receipt_type":         receiptType,
		"timestamp":            timestamp.UTC().Format(time.RFC3339),
	}, nil)
}
