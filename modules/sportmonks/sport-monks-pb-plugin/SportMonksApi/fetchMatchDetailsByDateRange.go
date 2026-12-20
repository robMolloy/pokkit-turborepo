package SportMonksApi

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"
)

type FetchMatchDetailsByDateRangeResp TypedRawGeneric[MatchDetailsByDateRangeResponse]

// FetchMatchDetailsByDateRange loads fixtures (with scores and lineups) for an inclusive date range
// (GET /v3/football/fixtures/between/{start_date}/{end_date}?include=scores;lineups;participants).
// Dates must be YYYY-MM-DD per Sport Monks.
func FetchMatchDetailsByDateRange(apiToken string, startDate string, endDate string) (*FetchMatchDetailsByDateRangeResp, error) {
	base := fmt.Sprintf(
		"https://api.sportmonks.com/v3/football/fixtures/between/%s/%s",
		url.PathEscape(startDate),
		url.PathEscape(endDate),
	)

	params := url.Values{}
	params.Set("api_token", apiToken)
	params.Set("include", "scores;lineups;participants")
	params.Set("per_page", "50")

	req, err := http.NewRequest(http.MethodGet, base+"?"+params.Encode(), nil)
	if err != nil {
		return nil, fmt.Errorf("error http.NewRequest in FetchMatchDetailsByDateRange: %w", err)
	}

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("error client.Do in FetchMatchDetailsByDateRange: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("error io.ReadAll in FetchMatchDetailsByDateRange: %w", err)
	}

	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		return nil, fmt.Errorf("unexpected status %s in FetchMatchDetailsByDateRange: %s", resp.Status, string(body))
	}

	var matchDetailsByDateRangeResponse MatchDetailsByDateRangeResponse
	if err := json.Unmarshal(body, &matchDetailsByDateRangeResponse); err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in FetchMatchDetailsByDateRange: %w", err)
	}

	return &FetchMatchDetailsByDateRangeResp{
		Raw:   body,
		Typed: matchDetailsByDateRangeResponse,
	}, nil
}
