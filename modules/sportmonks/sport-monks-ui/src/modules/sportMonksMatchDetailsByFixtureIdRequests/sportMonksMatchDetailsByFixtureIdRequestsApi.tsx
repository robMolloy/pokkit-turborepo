import { BatchService, PocketBase } from "@/config/pocketbaseConfig";
import { buildSportMonksApiRequestErrorMessages } from "@/lib/sportMonksApiRequestErrorMessages";
import {
  sportMonksMatchDetailsByFixtureIdRequestSchema,
  sportMonksMatchDetailsByFixtureIdRequestsCollectionName,
  TSportMonksMatchDetailsByFixtureIdRequest,
} from "./sportMonksMatchDetailsByFixtureIdRequestsCollection";

export const createSportMonksMatchDetailsByFixtureIdRequest = async (p: {
  pb: PocketBase | BatchService;
  data: Pick<TSportMonksMatchDetailsByFixtureIdRequest, "sportmonks_fixtureId">;
}) => {
  try {
    const response = await p.pb
      .collection(sportMonksMatchDetailsByFixtureIdRequestsCollectionName)
      .create({ sportmonks_fixtureId: p.data.sportmonks_fixtureId });
    const parsedResponse = sportMonksMatchDetailsByFixtureIdRequestSchema.safeParse(response);
    if (!parsedResponse.success)
      return {
        success: false,
        error: parsedResponse.error,
        messages: [
          "Failed to parse sport monks match details by fixture id request in createSportMonksMatchDetailsByFixtureIdRequest",
        ] as string[],
      };

    return {
      success: true,
      response,
      messages: [
        "Successfully created sport monks match details by fixture id request in createSportMonksMatchDetailsByFixtureIdRequest",
      ] as string[],
    };
  } catch (error) {
    return {
      success: false,
      error,
      messages: buildSportMonksApiRequestErrorMessages({
        error,
        messages: [
          "Failed to create sport monks match details by fixture id request in createSportMonksMatchDetailsByFixtureIdRequest",
        ],
      }),
    };
  }
};

export const bulkCreateSportMonksMatchDetailsByFixtureIdRequest = async (p: {
  pb: PocketBase;
  fixtureIds: number[];
}) => {
  const promises = p.fixtureIds.map(async (fixtureId) => {
    return createSportMonksMatchDetailsByFixtureIdRequest({
      pb: p.pb,
      data: { sportmonks_fixtureId: fixtureId },
    });
  });

  const resps = await Promise.all(promises);

  const successCount = resps.filter((resp) => resp.success).length;
  const failureCount = resps.filter((resp) => !resp.success).length;
  const failedResponseMessages = [
    ...new Set(
      resps.filter((resp) => !resp.success).flatMap((resp) => resp.messages),
    ),
  ];
  const status = (() => {
    if (failureCount > 0 && successCount > 0) return "some_failed" as const;
    if (failureCount > 0) return "all_failed" as const;
    return "all_succeeded" as const;
  })();

  return (() => {
    if (status === "all_succeeded")
      return {
        success: true,
        status,
        messages: [
          "All match details created successfully",
          `${successCount} match details created successfully`,
        ] as string[],
      } as const;
    if (status === "some_failed")
      return {
        success: false,
        status,
        messages: [
          "Some match details failed to create",
          `${failureCount} match details failed to create, ${successCount} match details created successfully`,
          ...failedResponseMessages,
        ] as string[],
      } as const;
    return {
      success: false,
      status,
      messages: [
        "All match details failed to create",
        `${failureCount} match details failed to create`,
        ...failedResponseMessages,
      ] as string[],
    } as const;
  })();
};
