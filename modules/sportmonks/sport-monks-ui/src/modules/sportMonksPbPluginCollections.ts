import { sportMonksStandingsCollectionName } from "@/modules/sportMonksStandings/sportMonksStandingsCollection";
import { sportMonksStandingsRequestsCollectionName } from "@/modules/sportMonksStandingsRequests/sportMonksStandingsRequestsCollection";
import { sportMonksStandingsResponsesCollectionName } from "@/modules/sportMonksStandingsResponses/sportMonksStandingsResponsesCollection";

/** PB plugin standings collections and their UI collection module file names. */
export const sportMonksStandingsPbPluginCollections = [
  {
    collectionName: sportMonksStandingsCollectionName,
    collectionFileName: "sportMonksStandingsCollection.tsx",
  },
  {
    collectionName: sportMonksStandingsRequestsCollectionName,
    collectionFileName: "sportMonksStandingsRequestsCollection.tsx",
  },
  {
    collectionName: sportMonksStandingsResponsesCollectionName,
    collectionFileName: "sportMonksStandingsResponsesCollection.tsx",
  },
] as const;