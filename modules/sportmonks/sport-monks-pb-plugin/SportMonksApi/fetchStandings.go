package SportMonksApi

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"
)

type FetchStandingsBySeasonIdResp TypedRawGeneric[StandingsResponse]

func FetchStandingsBySeasonId(apiToken string, seasonId int) (*FetchStandingsBySeasonIdResp, error) {
	base := fmt.Sprintf("https://api.sportmonks.com/v3/football/standings/seasons/%d", seasonId)

	params := url.Values{}
	params.Set("api_token", apiToken)
	params.Set("filter", "populate")

	req, err := http.NewRequest(http.MethodGet, base+"?"+params.Encode(), nil)
	if err != nil {
		return nil, fmt.Errorf("error http.NewRequest in FetchStandingsBySeasonId: %w", err)
	}

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("error client.Do in FetchStandingsBySeasonId: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("error io.ReadAll in FetchStandingsBySeasonId: %w", err)
	}

	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		return nil, fmt.Errorf("unexpected status %s in FetchStandingsBySeasonId: %s", resp.Status, string(body))
	}

	var standingsResponse StandingsResponse
	if err := json.Unmarshal(body, &standingsResponse); err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in FetchStandingsBySeasonId: %w", err)
	}

	return &FetchStandingsBySeasonIdResp{
		Raw:   body,
		Typed: standingsResponse,
	}, nil
}