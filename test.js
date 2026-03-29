const { handleHubSpotWebhook } = require("./index");
const axios = require("axios");

jest.mock("axios");

describe("HubSpot to monday.com Webhook Handler", () => {
  const samplePayload = {
    eventId: "123456",
    eventType: "deal.propertyChange",
    propertyName: "dealstage",
    objectId: "56789",
    objectType: "DEAL",
    propertyValue: "closedwon",
    dealName: "Acme Corp Implementation",
    dealAmount: "25000",
    contactEmail: "john.doe@acme.com",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should parse payload and create item in monday.com", async () => {
    axios.post.mockResolvedValue({
      data: { data: { create_item: { id: "987654" } } },
    });

    const result = await handleHubSpotWebhook(samplePayload);

    expect(axios.post).toHaveBeenCalledTimes(1);

    const mutationString = axios.post.mock.calls[0][1].query;
    expect(mutationString).toContain("create_item");
    expect(mutationString).toContain("Acme Corp Implementation");
    expect(mutationString).toContain("Closed Won");
    expect(mutationString).toContain("john.doe@acme.com");

    expect(result).toEqual({ id: "987654" });
  });

  test("should throw error for invalid payload", async () => {
    const invalidPayload = {
      eventId: "123456",
      eventType: "deal.propertyChange",
    };
    await expect(handleHubSpotWebhook(invalidPayload)).rejects.toThrow(
      "Missing required fields: dealName, dealStage, dealAmount, or contactEmail"
    );
  });
});
