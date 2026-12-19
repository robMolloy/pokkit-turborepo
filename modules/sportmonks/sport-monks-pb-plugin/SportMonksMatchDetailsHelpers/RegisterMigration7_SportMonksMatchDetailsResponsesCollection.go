package SportMonksMatchDetailsHelpers

import (
	"ganigeorgiev.com/pocketbase/pocketbase/core"
	m "ganigeorgiev.com/pocketbase/pocketbase/migrations"
)

const sportMonksMatchDetailsByFixtureIdResponsesCollectionNameLegacy = "sportmonks_match_details_by_fixture_id_responses"

func renameSportMonksMatchDetailsResponsesCollection(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsResponsesCollectionId)
	if err != nil {
		return err
	}

	if collection.Name == SportMonksMatchDetailsResponsesCollectionName {
		return nil
	}

	collection.Name = SportMonksMatchDetailsResponsesCollectionName
	return app.Save(collection)
}

func revertSportMonksMatchDetailsResponsesCollectionName(app core.App) error {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsResponsesCollectionId)
	if err != nil {
		return err
	}

	if collection.Name == sportMonksMatchDetailsByFixtureIdResponsesCollectionNameLegacy {
		return nil
	}

	collection.Name = sportMonksMatchDetailsByFixtureIdResponsesCollectionNameLegacy
	return app.Save(collection)
}

func RegisterSportMonksMatchDetailsResponsesCollectionRenameMigration() {
	m.Register(renameSportMonksMatchDetailsResponsesCollection, revertSportMonksMatchDetailsResponsesCollectionName)
}