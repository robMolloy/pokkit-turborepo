package SportMonksApi

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"
)

// FetchFixturesBySeasonId loads fixtures for a season with participants from Sport Monks
// (GET /v3/football/fixtures/seasons/{id}?include=participants).
func FetchFixturesBySeasonId(apiToken string, seasonID int) (any, error) {
	base := fmt.Sprintf("https://api.sportmonks.com/v3/football/fixtures/seasons/%d", seasonID)

	params := url.Values{}
	params.Set("api_token", apiToken)
	params.Set("include", "participants")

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

	var result any
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("decode json: %w", err)
	}

	return result, nil
}