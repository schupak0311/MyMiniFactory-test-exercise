import { createMedusaContainer } from "@medusajs/framework/utils";
import getProductsWithVariantCountsWorkflow from "../../../src/workflows/get-products-with-variant-counts";

jest.setTimeout(30 * 1000);

describe("getProductsWithVariantCountsWorkflow", () => {
  const mockProducts = [
    {
      id: "prod_1",
      title: "Product A",
      handle: "product-a",
      description: "Description A",
      thumbnail: "https://example.com/a.jpg",
      variants: [{ id: "var_1" }, { id: "var_2" }, { id: "var_3" }],
    },
    {
      id: "prod_2",
      title: "Product B",
      handle: "product-b",
      description: null,
      thumbnail: null,
      variants: [{ id: "var_4" }],
    },
    {
      id: "prod_3",
      title: "Product C",
      handle: "product-c",
      description: "Description C",
      thumbnail: "https://example.com/c.jpg",
      variants: [],
    },
  ];

  const mockListAndCountProducts = jest.fn();

  let container: ReturnType<typeof createMedusaContainer>;

  beforeEach(() => {
    jest.clearAllMocks();

    container = createMedusaContainer();
    container.register({
      product: {
        resolve: () => ({
          listAndCountProducts: mockListAndCountProducts,
        }),
      },
    });
  });

  it("should return products with correct variant counts", async () => {
    mockListAndCountProducts.mockResolvedValue([mockProducts, 3]);

    const { result } = await getProductsWithVariantCountsWorkflow(
      container,
    ).run({
      input: {},
    });

    expect(result.count).toBe(3);
    expect(result.products).toHaveLength(3);
    expect(result.products[0].variantCount).toBe(3);
    expect(result.products[1].variantCount).toBe(1);
    expect(result.products[2].variantCount).toBe(0);
  });

  it("should use default pagination values", async () => {
    mockListAndCountProducts.mockResolvedValue([[], 0]);

    await getProductsWithVariantCountsWorkflow(container).run({
      input: {},
    });

    expect(mockListAndCountProducts).toHaveBeenCalledWith(
      {},
      expect.objectContaining({
        take: 20,
        skip: 0,
        order: { title: "ASC" },
      }),
    );
  });

  it("should apply custom pagination parameters", async () => {
    mockListAndCountProducts.mockResolvedValue([[], 0]);

    await getProductsWithVariantCountsWorkflow(container).run({
      input: { limit: 10, offset: 5, order: "desc" },
    });

    expect(mockListAndCountProducts).toHaveBeenCalledWith(
      {},
      expect.objectContaining({
        take: 10,
        skip: 5,
        order: { title: "DESC" },
      }),
    );
  });

  it("should return pagination metadata in response", async () => {
    mockListAndCountProducts.mockResolvedValue([mockProducts.slice(0, 2), 3]);

    const { result } = await getProductsWithVariantCountsWorkflow(
      container,
    ).run({
      input: { limit: 2, offset: 0 },
    });

    expect(result.count).toBe(3);
    expect(result.limit).toBe(2);
    expect(result.offset).toBe(0);
    expect(result.products).toHaveLength(2);
  });

  it("should handle products with undefined variants", async () => {
    const productsWithUndefinedVariants = [
      { id: "prod_1", title: "Test", handle: "test", variants: undefined },
    ];
    mockListAndCountProducts.mockResolvedValue([
      productsWithUndefinedVariants,
      1,
    ]);

    const { result } = await getProductsWithVariantCountsWorkflow(
      container,
    ).run({
      input: {},
    });

    expect(result.products[0].variantCount).toBe(0);
  });

  it("should return empty array when no products exist", async () => {
    mockListAndCountProducts.mockResolvedValue([[], 0]);

    const { result } = await getProductsWithVariantCountsWorkflow(
      container,
    ).run({
      input: {},
    });

    expect(result.count).toBe(0);
    expect(result.products).toEqual([]);
  });
});
