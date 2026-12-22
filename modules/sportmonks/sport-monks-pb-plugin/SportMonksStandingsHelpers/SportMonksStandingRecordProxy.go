package SportMonksStandingsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksStandingRecordProxy)(nil)

type SportMonksStandingRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksStandingRecordProxy) LeagueId() int {
	return a.GetInt("sportmonks_league_id")
}

func (a *SportMonksStandingRecordProxy) SetLeagueId(leagueId int) {
	a.Set("sportmonks_league_id", leagueId)
}

func (a *SportMonksStandingRecordProxy) SeasonId() int {
	return a.GetInt("sportmonks_season_id")
}

func (a *SportMonksStandingRecordProxy) SetSeasonId(seasonId int) {
	a.Set("sportmonks_season_id", seasonId)
}

func (a *SportMonksStandingRecordProxy) ParticipantId() int {
	return a.GetInt("sportmonks_participant_id")
}

func (a *SportMonksStandingRecordProxy) SetParticipantId(participantId int) {
	a.Set("sportmonks_participant_id", participantId)
}

func (a *SportMonksStandingRecordProxy) Position() int {
	return a.GetInt("position")
}

func (a *SportMonksStandingRecordProxy) SetPosition(position int) {
	a.Set("position", position)
}

func (a *SportMonksStandingRecordProxy) Points() int {
	return a.GetInt("points")
}

func (a *SportMonksStandingRecordProxy) SetPoints(points int) {
	a.Set("points", points)
}

func CreateSportMonksStandingRecordProxy(app pbCore.App) (*SportMonksStandingRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksStandingsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksStandingsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksStandingRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksStandingRecordProxy(unproxiedRecord *pbCore.Record) SportMonksStandingRecordProxy {
	proxy := &SportMonksStandingRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}