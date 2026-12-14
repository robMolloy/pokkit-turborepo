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
func FetchFixturesBySeasonId(apiToken string, seasonID string) (any, error) {
	// https://docs.sportmonks.com/v3/tutorials-and-guides/tutorials/leagues-and-seasons/seasons#adding-useful-information
	base := "https://api.sportmonks.com/v3/football/fixtures"

	params := url.Values{}
	params.Set("api_token", apiToken)
	// params.Set("filter", "populate")
	parma := fmt.Sprintf("populate;fixtureSeasons:%s", seasonID)
	fmt.Println("parma", parma)
	params.Set("filter", parma)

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
		fmt.Println("error requesting fixtures by season: %w", err)
		return nil, fmt.Errorf("read body: %w", err)
	}

	fmt.Println("error requesting fixtures by season: %w", resp)

	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		return nil, fmt.Errorf("unexpected status %s: %s", resp.Status, string(body))
	}

	var result any
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("decode json: %w", err)
	}

	return result, nil
}
