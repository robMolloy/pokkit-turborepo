package SportMonksApi

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"
)

func FetchLeagueFixtures(apiToken string) (any, error) {
	// GET https://api.sportmonks.com/v3/football/fixtures?api_token=YOUR_API_TOKEN&filters=fixtureSeasons:19735&include=participants&per_page=50&page=1
	base := "https://api.sportmonks.com/v3/football/fixtures"

	params := url.Values{}
	params.Set("api_token", apiToken)
	params.Set("filter", "populate")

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
