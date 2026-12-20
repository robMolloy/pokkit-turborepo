package SportMonksApi

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"
)

type FetchMatchDetailsByFixtureIdResp TypedRawGeneric[MatchDetailsResponse]

func FetchMatchDetailsByFixtureId(apiToken string, fixtureId string) (*FetchMatchDetailsByFixtureIdResp, error) {
	base := fmt.Sprintf("https://api.sportmonks.com/v3/football/fixtures/%s", fixtureId)

	params := url.Values{}
	params.Set("api_token", apiToken)
	params.Set("include", "scores;lineups;participants")

	req, err := http.NewRequest(http.MethodGet, base+"?"+params.Encode(), nil)
	if err != nil {
		return nil, fmt.Errorf("error http.NewRequest in FetchMatchDetailsByFixtureId: %w", err)
	}

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("error client.Do in FetchMatchDetailsByFixtureId: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("error io.ReadAll in FetchMatchDetailsByFixtureId: %w", err)
	}

	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		return nil, fmt.Errorf("unexpected status %s in FetchMatchDetailsByFixtureId: %s", resp.Status, string(body))
	}

	var matchDetailsResponse MatchDetailsResponse
	if err := json.Unmarshal(body, &matchDetailsResponse); err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in FetchMatchDetailsByFixtureId: %w", err)
	}

	return &FetchMatchDetailsByFixtureIdResp{
		Raw:   body,
		Typed: matchDetailsResponse,
	}, nil
}
