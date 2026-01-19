# MyMiniFactory test exercise

## Compatibility

This starter is compatible with versions >= 2 of `@medusajs/medusa`. 

## Getting Started

Visit the [Quickstart Guide](https://docs.medusajs.com/learn/installation) to set up a server.

Visit the [Docs](https://docs.medusajs.com/learn/installation#get-started) to learn more about system requirements.

## Custom API: Products Summary

A custom endpoint that returns the total number of products and a list of all products with variant counts.

### Files Created

| File | Description |
|------|-------------|
| `src/workflows/get-products-with-variant-counts.ts` | Workflow with pagination logic |
| `src/api/products-summary/route.ts` | API route with Zod validation |
| `unit-tests/workflows/__tests__/get-products-with-variant-counts.unit.spec.ts` | Unit tests |
| `integration-tests/http/products-summary.spec.ts` | Integration tests |

### Starting the Project

```bash
# Start with Docker Compose (recommended)
npm run docker:up

# View logs
docker compose logs -f

# Create admin user (optional)
docker compose run --rm medusa npx medusa user -e admin@example.com -p supersecret
```

The server will be available at `http://localhost:9000` once you see:
```
✔ Server is ready on port: 9000
```

To stop: `npm run docker:down`

### Endpoint

**GET** `/products-summary`

| Query Param | Type | Default | Description |
|-------------|------|---------|-------------|
| `limit` | number | 20 | Products per page (1-100) |
| `offset` | number | 0 | Products to skip |
| `order` | string | "asc" | Sort by title: "asc" or "desc" |

**Examples:**

```bash
# Get first 2 products
curl "http://localhost:9000/products-summary?limit=2" | jq

# Get page 2 (products 2-4)
curl "http://localhost:9000/products-summary?limit=2&offset=2" | jq

# Sort by title descending
curl "http://localhost:9000/products-summary?order=desc" | jq
```

**Response:**

```json
{
  "count": 50,
  "limit": 10,
  "offset": 0,
  "products": [
    {
      "id": "prod_01ABC123",
      "title": "Medusa T-Shirt",
      "handle": "medusa-t-shirt",
      "description": "A comfortable cotton t-shirt",
      "thumbnail": "https://example.com/tshirt.jpg",
      "variantCount": 3
    }
  ]
}
```

### Design Rationale

The endpoint uses a **Medusa workflow** to encapsulate the business logic:

1. **Separates concerns** – Business logic in workflow, HTTP handling in route
2. **Enables reusability** – Workflow can be invoked from jobs, subscribers, etc.
3. **Provides testability** – Each step can be tested independently

### Testing

```bash
# Unit tests (workflow logic)
npm run test:unit

# Integration tests (HTTP endpoints)
npm run test:integration:http
```

| Type | Count | Coverage |
|------|-------|----------|
| Unit | 6 | Workflow step, pagination, edge cases |
| Integration | 11 | Endpoint, validation, pagination, sorting |

