import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { z } from "zod";
import getProductsWithVariantCountsWorkflow, {
  ProductsSummaryResult,
} from "../../workflows/get-products-with-variant-counts";

/**
 * Query parameter validation schema using Zod
 *
 * - limit: Number of products to return (1-100, default 20)
 * - offset: Number of products to skip (default 0)
 * - order: Sort order by title (asc/desc, default asc)
 */
const ProductsSummaryQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  order: z.enum(["asc", "desc"]).default("asc"),
});

type ProductsSummaryQuery = z.infer<typeof ProductsSummaryQuerySchema>;

/**
 * GET /products-summary
 *
 * Returns a paginated list of products with variant counts.
 *
 * @query {number} limit - Number of products to return (1-100, default: 20)
 * @query {number} offset - Number of products to skip (default: 0)
 * @query {string} order - Sort order by title: "asc" or "desc" (default: "asc")
 *
 * @example Request:
 * GET /products-summary?limit=10&offset=0&order=desc
 *
 * @example Response:
 * {
 *   "count": 50,
 *   "limit": 10,
 *   "offset": 0,
 *   "products": [
 *     {
 *       "id": "prod_xxx",
 *       "title": "Product Name",
 *       "handle": "product-name",
 *       "description": "Product description",
 *       "thumbnail": "https://...",
 *       "variantCount": 3
 *     }
 *   ]
 * }
 */
export async function GET(
  req: MedusaRequest,
  res: MedusaResponse<
    ProductsSummaryResult | { error: string; details?: unknown }
  >,
) {
  // Validate query parameters
  const parseResult = ProductsSummaryQuerySchema.safeParse(req.query);

  if (!parseResult.success) {
    res.status(400).json({
      error: "Invalid query parameters",
      details: parseResult.error.flatten().fieldErrors,
    });
    return;
  }

  const { limit, offset, order } = parseResult.data;

  const { result } = await getProductsWithVariantCountsWorkflow(req.scope).run({
    input: { limit, offset, order },
  });

  res.json(result);
}
