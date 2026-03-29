require("dotenv").config();
const axios = require("axios");

// Configuration / Constants
const MONDAY_API_URL = "https://api.monday.com/v2";
const MONDAY_API_TOKEN = "DUMMY-TOKEN";
const BOARD_ID = "2012772463"; // Hardcoded for assignment compliance

// Sample payload for local testing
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

async function handleHubSpotWebhook(payload) {
  try {
    // Step 1: Validate payload
    if (
      !payload ||
      !payload.eventId ||
      !payload.eventType ||
      payload.eventType !== "deal.propertyChange"
    ) {
      throw new Error("Invalid or missing payload data");
    }

    // Step 2: Parse required fields
    const {
      dealName,
      propertyValue: dealStage,
      dealAmount,
      contactEmail,
    } = payload;
    if (!dealName || !dealStage || !dealAmount || !contactEmail) {
      throw new Error(
        "Missing required fields: dealName, dealStage, dealAmount, or contactEmail"
      );
    }

    // Step 3: JWT Verification (Placeholder)
    // In production: verify HubSpot’s X-HubSpot-Signature header

    // Step 4: Stage mapping
    const stageMapping = {
      closedwon: "Closed Won",
      closedlost: "Closed Lost",
      negotiation: "Negotiation",
    };
    const dealStageLabel = stageMapping[dealStage] || dealStage;

    // Step 5: Build column values (ensure proper escaping for GraphQL)
    const columnValuesObj = {
      status: { label: dealStageLabel },
      numbers: parseFloat(dealAmount),
      email: { email: contactEmail, text: contactEmail },
    };
    const columnValuesEscaped = JSON.stringify(columnValuesObj).replace(
      /"/g,
      '\\"'
    );

    // Step 6: Build GraphQL mutation
    const query = `
      mutation {
        create_item(
          board_id: ${BOARD_ID},
          item_name: "${dealName}",
          column_values: "${columnValuesEscaped}"
        ) {
          id
        }
      }
    `;

    // Step 7: Call monday.com API
    const response = await axios.post(
      MONDAY_API_URL,
      { query },
      {
        headers: {
          Authorization: `Bearer ${MONDAY_API_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Step 8: Handle errors
    if (!response?.data)
      throw new Error("No response data from monday.com API");
    if (response.data.errors)
      throw new Error(
        `monday.com API error: ${JSON.stringify(response.data.errors)}`
      );

    return response.data.data.create_item;
  } catch (error) {
    // Retry logic placeholder for transient errors/ and monday.com rate limit errors (429, 503)
    throw error;
  }
}

// Run local test
if (require.main === module) {
  handleHubSpotWebhook(samplePayload)
    .then((result) => console.log("----Success:", result))
    .catch((err) => console.error("----Error:", err.message));
}

module.exports = { handleHubSpotWebhook };
