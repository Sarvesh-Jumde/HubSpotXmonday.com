# HubSpot → monday.com Mini Integration

## Overview

This project is a small Node.js backend function that simulates the integration between HubSpot and monday.com.  
It accepts a HubSpot webhook payload, extracts key deal details, and creates a new item in monday.com via GraphQL.

## Files Included

- **index.js** → Core webhook handler and monday.com API call.
- **test.js** → Unit test using Jest to validate parsing and mapping.
- **README.md** → Setup guide and answers to design reflection questions.

---

## Setup & Running Locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up environment variables**  
   Create a `.env` file in the root directory and add:

   ```env
   MONDAY_API_TOKEN=DUMMY-TOKEN
   ```

   If not set, the script defaults to `"DUMMY-TOKEN"`.

3. **Run locally with the sample payload**

   ```bash
   node index.js
   ```

4. **Run unit tests**
   ```bash
   npx jest
   ```

---

## Design Reflection

### 1. Webhook authenticity in production

Verify using HubSpot’s `X-HubSpot-Signature` header.  
Compute an HMAC-SHA256 signature of the request body with the HubSpot client secret and compare it to the header value.

### 2. Idempotency for repeated webhooks

Use the `eventId` from the webhook as a unique key in storage (database/Redis).  
Skip processing if the ID already exists.

### 3. Handling API rate limits

Check for `429 Too Many Requests` responses.  
Implement exponential backoff retries or queue requests for controlled processing.

---

## Sample HubSpot Webhook Payload

```json
{
  "eventId": "123456",
  "eventType": "deal.propertyChange",
  "propertyName": "dealstage",
  "objectId": "56789",
  "objectType": "DEAL",
  "propertyValue": "closedwon",
  "dealName": "Acme Corp Implementation",
  "dealAmount": "25000",
  "contactEmail": "john.doe@acme.com"
}
```

---

## Sample monday.com GraphQL Mutation

```graphql
mutation {
  create_item(
    board_id: 2012772463
    item_name: "Acme Corp Implementation"
    column_values: "{\"status\": {\"label\": \"Closed Won\"}, \"numbers\": 25000, \"email\": {\"email\":\"john.doe@acme.com\",\"text\":\"john.doe@acme.com\"}}"
  ) {
    id
  }
}
```

**POST Endpoint:**  
`https://api.monday.com/v2`

**Headers:**

```
Authorization: Bearer DUMMY-TOKEN
Content-Type: application/json
```
