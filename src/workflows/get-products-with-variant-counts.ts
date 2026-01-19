import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { Modules } from "@medusajs/framework/utils";

export type ProductWithVariantCount = {
  id: string;
  title: string;
  handle: string | null;
  description: string | null;
  thumbnail: string | null;
  variantCount: number;
};

export type ProductsSummaryInput = {
  limit?: number;
  offset?: number;
  order?: "asc" | "desc";
};

export type ProductsSummaryResult = {
  count: number;
  limit: number;
  offset: number;
  products: ProductWithVariantCount[];
};

/**
 * Step: Fetch products with their variants and calculate variant counts
 *
 * Supports pagination via limit/offset and sorting by title
 */
const fetchProductsWithVariantCountsStep = createStep(
  "fetch-products-with-variant-counts",
  async (input: ProductsSummaryInput, { container }) => {
    const productModuleService = container.resolve(Modules.PRODUCT);

    const limit = input.limit ?? 20;
    const offset = input.offset ?? 0;
    const order = input.order ?? "asc";

    // Fetch products with pagination
    const [products, count] = await productModuleService.listAndCountProducts(
      {},
      {
        relations: ["variants"],
        take: limit,
        skip: offset,
        order: { title: order === "asc" ? "ASC" : "DESC" },
      },
    );

    // Transform to include variant count
    const productsWithVariantCount: ProductWithVariantCount[] = products.map(
      (product) => ({
        id: product.id,
        title: product.title,
        handle: product.handle,
        description: product.description,
        thumbnail: product.thumbnail,
        variantCount: product.variants?.length ?? 0,
      }),
    );

    return new StepResponse<ProductsSummaryResult>({
      count,
      limit,
      offset,
      products: productsWithVariantCount,
    });
  },
);

/**
 * Workflow: Get products summary with variant counts
 *
 * Returns a paginated list of products with variant counts.
 * Supports limit, offset, and sort order.
 */
const getProductsWithVariantCountsWorkflow = createWorkflow(
  "get-products-with-variant-counts",
  (input: ProductsSummaryInput) => {
    const result = fetchProductsWithVariantCountsStep(input);
    return new WorkflowResponse(result);
  },
);

export default getProductsWithVariantCountsWorkflow;
