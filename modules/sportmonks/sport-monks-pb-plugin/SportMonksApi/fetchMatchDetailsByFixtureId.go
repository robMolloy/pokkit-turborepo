package SportMonksApi

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"
)

type FetchMatchDetailsByFixtureIdResp apiResponse[MatchDetailsResponse]

func FetchMatchDetailsByFixtureId(apiToken string, fixtureId string) (*FetchMatchDetailsByFixtureIdResp, error) {
	base := fmt.Sprintf("https://api.sportmonks.com/v3/football/fixtures/%s", fixtureId)

	params := url.Values{}
	params.Set("api_token", apiToken)
	params.Set("include", "scores;lineups")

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

	var matchDetailsResponse MatchDetailsResponse
	if err := json.Unmarshal(body, &matchDetailsResponse); err != nil {
		return nil, fmt.Errorf("decode json: %w", err)
	}

	return &FetchMatchDetailsByFixtureIdResp{
		Json:  string(body),
		Raw:   body,
		Typed: matchDetailsResponse,
	}, nil
}
