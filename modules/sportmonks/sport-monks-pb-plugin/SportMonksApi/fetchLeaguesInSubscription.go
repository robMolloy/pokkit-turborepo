package SportMonksApi

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"
)

type LeaguesResponse struct {
	Data []League `json:"data"`
}
type League struct {
	Active       bool   `json:"active"`
	Category     int    `json:"category"`
	CountryID    int    `json:"country_id"`
	HasJerseys   bool   `json:"has_jerseys"`
	ID           int    `json:"id"`
	ImagePath    string `json:"image_path"`
	LastPlayedAt string `json:"last_played_at"`
	Name         string `json:"name"`
	ShortCode    string `json:"short_code"`
	SportID      int    `json:"sport_id"`
	SubType      string `json:"sub_type"`
	Type         string `json:"type"`
}

func FetchLeaguesInSubscription(apiToken string) (*LeaguesResponse, error) {
	base := "https://api.sportmonks.com/v3/football/leagues"

	params := url.Values{}
	params.Set("api_token", apiToken)
	params.Set("include", "seasons")

	req, err := http.NewRequest(http.MethodGet, base+"?"+params.Encode(), nil)
	if err != nil {
		return nil, fmt.Errorf("build request: %w", err)
	}

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("do request: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("read body: %w", err)
	}

	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		return nil, fmt.Errorf("unexpected status %s: %s", resp.Status, string(body))
	}

	var result *LeaguesResponse
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("decode json: %w", err)
	}

	return result, nil
}

func ConvertJsonToLeaguesResponse(jsonStr string) (*LeaguesResponse, error) {
	var result *LeaguesResponse
	err := json.Unmarshal([]byte(jsonStr), &result)
	if err != nil {
		return nil, fmt.Errorf("decode json: %w", err)
	}
	return result, nil
}
