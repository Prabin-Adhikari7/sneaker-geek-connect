import { React, toast, axios } from "../Utils/CustomUtils";

// Utility function to transform product data for frontend consistency
const transformProduct = (product) => ({
  ...product,
  _id: product.id, // Transform id to _id for frontend compatibility
  image: product.mainImage, // Transform mainImage to image
});

// Utility function to transform multiple products
const transformProducts = (products) => {
  if (!Array.isArray(products)) return [];
  return products.map(transformProduct);
};

// =====================
// MAIN PRODUCT LISTING
// =====================

// Get all products with pagination and filtering (enhanced version)
export async function getProductsData(dispatch, options = {}) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      category = '',
      brand = '',
      minPrice = '',
      maxPrice = '',
      rating = '',
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = options;

    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      sortBy,
      sortOrder
    });

    if (search) queryParams.append('search', search);
    if (category) queryParams.append('categoryId', category);
    if (brand) queryParams.append('brand', brand);
    if (minPrice) queryParams.append('minPrice', minPrice.toString());
    if (maxPrice) queryParams.append('maxPrice', maxPrice.toString());
    if (rating) queryParams.append('rating', rating.toString());

    const response = await axios({
      method: "GET",
      url: `/api/products?${queryParams.toString()}`,
    });

    const transformedProducts = transformProducts(response.data.data.products);

    dispatch({ type: "APIPRODUCTDATA", payload: transformedProducts });

    // Update pagination info if you have this action
    try {
      dispatch({ type: "PRODUCT_PAGINATION", payload: response.data.data.pagination });
    } catch (dispatchError) {
      console.log("PRODUCT_PAGINATION action not found, skipping dispatch");
    }

    dispatch({ type: "LOADINGSPINNER", payload: false });
    return {
      products: transformedProducts,
      pagination: response.data.data.pagination
    };
  } catch (error) {
    toast.error(`Server is encountering some issues: ${error.message}`);
    console.log(`Server is encountering some issues:`, error);
    dispatch({ type: "LOADINGSPINNER", payload: false });
    return { products: [], pagination: null };
  }
}

// Legacy function name support (keeping existing function)
export async function getProdcutsData(dispatch) {
  return await getProductsData(dispatch);
}

// Advanced search with all filters
export async function searchProducts(searchTerm, filters = {}, dispatch) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const options = {
      search: searchTerm,
      ...filters
    };

    const result = await getProductsData(dispatch, options);

    // Update search results state if you have this action
    try {
      dispatch({ type: "SEARCH_RESULTS", payload: result.products });
    } catch (dispatchError) {
      console.log("SEARCH_RESULTS action not found, skipping dispatch");
    }

    return result;
  } catch (error) {
    dispatch({ type: "LOADINGSPINNER", payload: false });
    throw error;
  }
}

// =====================
// FEATURED PRODUCTS
// =====================

// Get featured products
export async function getFeaturedProducts(dispatch, limit = 10) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const response = await axios({
      method: "GET",
      url: `/api/products/featured?limit=${limit}`,
    });

    const transformedProducts = transformProducts(response.data.data.products);

    // Update featured products state
    try {
      dispatch({ type: "FEATURED_PRODUCTS", payload: transformedProducts });
    } catch (dispatchError) {
      console.log("FEATURED_PRODUCTS action not found, skipping dispatch");
    }

    dispatch({ type: "LOADINGSPINNER", payload: false });
    return transformedProducts;
  } catch (error) {
    toast.error("Failed to load featured products");
    console.log("Get featured products error:", error);
    dispatch({ type: "LOADINGSPINNER", payload: false });
    return [];
  }
}

// Get new arrivals
export async function getNewArrivals(dispatch, limit = 10) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const response = await axios({
      method: "GET",
      url: `/api/products/new-arrivals?limit=${limit}`,
    });

    const transformedProducts = transformProducts(response.data.data.products);

    // Update new arrivals state
    try {
      dispatch({ type: "NEW_ARRIVALS", payload: transformedProducts });
    } catch (dispatchError) {
      console.log("NEW_ARRIVALS action not found, skipping dispatch");
    }

    dispatch({ type: "LOADINGSPINNER", payload: false });
    return transformedProducts;
  } catch (error) {
    toast.error("Failed to load new arrivals");
    console.log("Get new arrivals error:", error);
    dispatch({ type: "LOADINGSPINNER", payload: false });
    return [];
  }
}

// Get sale products
export async function getSaleProducts(dispatch, limit = 10) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const response = await axios({
      method: "GET",
      url: `/api/products/sale?limit=${limit}`,
    });

    const transformedProducts = transformProducts(response.data.data.products);

    // Update sale products state
    try {
      dispatch({ type: "SALE_PRODUCTS", payload: transformedProducts });
    } catch (dispatchError) {
      console.log("SALE_PRODUCTS action not found, skipping dispatch");
    }

    dispatch({ type: "LOADINGSPINNER", payload: false });
    return transformedProducts;
  } catch (error) {
    toast.error("Failed to load sale products");
    console.log("Get sale products error:", error);
    dispatch({ type: "LOADINGSPINNER", payload: false });
    return [];
  }
}

// =====================
// PRODUCT DETAILS
// =====================

// Get single product by ID
export async function getProductById(productId, dispatch) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const response = await axios({
      method: "GET",
      url: `/api/products/${productId}`,
    });

    const transformedProduct = transformProduct(response.data.data.product);

    // Update current product state
    try {
      dispatch({ type: "CURRENT_PRODUCT", payload: transformedProduct });
    } catch (dispatchError) {
      console.log("CURRENT_PRODUCT action not found, skipping dispatch");
    }

    dispatch({ type: "LOADINGSPINNER", payload: false });
    return transformedProduct;
  } catch (error) {
    const errorMessage = error.response?.status === 404
      ? "Product not found"
      : "Failed to load product details";
    toast.error(errorMessage);
    console.log("Get product by ID error:", error);
    dispatch({ type: "LOADINGSPINNER", payload: false });
    return null;
  }
}

// =====================
// CATEGORY & BRAND
// =====================

// Get products by category
export async function getProductsByCategory(categoryId, dispatch, options = {}) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const { page = 1, limit = 12 } = options;

    const response = await axios({
      method: "GET",
      url: `/api/products?categoryId=${categoryId}&page=${page}&limit=${limit}`, // Changed to use categoryId filter
    });

    const transformedProducts = transformProducts(response.data.data.products);

    // Update category products state
    try {
      dispatch({
        type: "CATEGORY_PRODUCTS",
        payload: {
          categoryId, // Changed from category
          products: transformedProducts,
          pagination: response.data.data.pagination
        }
      });
    } catch (dispatchError) {
      console.log("CATEGORY_PRODUCTS action not found, skipping dispatch");
    }

    dispatch({ type: "LOADINGSPINNER", payload: false });
    return {
      products: transformedProducts,
      categoryId, // Changed from category
      pagination: response.data.data.pagination
    };
  } catch (error) {
    toast.error(`Failed to load products for category ID: ${categoryId}`);
    console.log("Get products by category error:", error);
    dispatch({ type: "LOADINGSPINNER", payload: false });
    return { products: [], categoryId, pagination: null };
  }
}

// Get products by brand
export async function getProductsByBrand(brand, dispatch, options = {}) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const { page = 1, limit = 12 } = options;

    const response = await axios({
      method: "GET",
      url: `/api/products/brand/${encodeURIComponent(brand)}?page=${page}&limit=${limit}`,
    });

    const transformedProducts = transformProducts(response.data.data.products);

    // Update brand products state
    try {
      dispatch({
        type: "BRAND_PRODUCTS",
        payload: {
          brand,
          products: transformedProducts,
          pagination: response.data.data.pagination
        }
      });
    } catch (dispatchError) {
      console.log("BRAND_PRODUCTS action not found, skipping dispatch");
    }

    dispatch({ type: "LOADINGSPINNER", payload: false });
    return {
      products: transformedProducts,
      brand,
      pagination: response.data.data.pagination
    };
  } catch (error) {
    toast.error(`Failed to load products for brand: ${brand}`);
    console.log("Get products by brand error:", error);
    dispatch({ type: "LOADINGSPINNER", payload: false });
    return { products: [], brand, pagination: null };
  }
}

// =====================
// METADATA
// =====================

// Get all brands
export async function getBrands(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/products/brands`,
    });

    const brands = response.data.data.brands;

    // Update brands state
    try {
      dispatch({ type: "PRODUCT_BRANDS", payload: brands });
    } catch (dispatchError) {
      console.log("PRODUCT_BRANDS action not found, skipping dispatch");
    }

    return brands;
  } catch (error) {
    console.log("Get brands error:", error);
    toast.error("Failed to load brands");
    return [];
  }
}

// Get all categories
export async function getCategories(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/categories`, // Changed endpoint
    });

    const categories = response.data.data.categories; // This will now be hierarchical

    // Update categories state
    try {
      dispatch({ type: "PRODUCT_CATEGORIES", payload: categories });
    } catch (dispatchError) {
      console.log("PRODUCT_CATEGORIES action not found, skipping dispatch");
    }

    return categories;
  } catch (error) {
    console.log("Get categories error:", error);
    toast.error("Failed to load categories");
    return [];
  }
}
// =====================
// REVIEWS
// =====================

// Add product review
export async function addProductReview(productId, reviewData, dispatch) {
  try {
    // Frontend validation
    if (!reviewData.rating || reviewData.rating < 1 || reviewData.rating > 5) {
      toast.error("Rating must be between 1 and 5");
      return null;
    }

    const response = await axios({
      method: "POST",
      url: `/api/products/${productId}/reviews`,
      data: {
        rating: parseInt(reviewData.rating),
        comment: reviewData.comment || ''
      },
    });

    // Refresh product details to get updated reviews and rating
    await getProductById(productId, dispatch);

    toast.success("Review added successfully!");
    return response.data.data.review;
  } catch (error) {
    const errorMessage = error.response?.status === 401
      ? "Please login to add a review"
      : error.response?.status === 400 && error.response?.data?.error?.includes('already reviewed')
        ? "You have already reviewed this product"
        : error.response?.data?.error || "Failed to add review";

    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Get product reviews
export async function getProductReviews(productId, options = {}) {
  try {
    const { page = 1, limit = 10 } = options;

    const response = await axios({
      method: "GET",
      url: `/api/products/${productId}/reviews?page=${page}&limit=${limit}`,
    });

    return {
      reviews: response.data.data.reviews,
      pagination: response.data.data.pagination
    };
  } catch (error) {
    console.log("Get product reviews error:", error);
    toast.error("Failed to load reviews");
    return { reviews: [], pagination: null };
  }
}

// =====================
// ADMIN FUNCTIONS
// =====================

// Create product (Admin only)
export async function createProduct(productData, dispatch) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    // Create FormData for file upload
    const formData = new FormData();

    // Add all product fields to formData
    Object.keys(productData).forEach(key => {
      if (productData[key] !== null && productData[key] !== undefined) {
        if (key === 'mainImage' && productData[key] instanceof File) {
          formData.append('mainImage', productData[key]);
        } else if (typeof productData[key] === 'object') {
          formData.append(key, JSON.stringify(productData[key]));
        } else {
          formData.append(key, productData[key]);
        }
      }
    });

    const response = await axios({
      method: "POST",
      url: `/api/products`,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    // Refresh products list
    await getProductsData(dispatch);

    dispatch({ type: "LOADINGSPINNER", payload: false });
    toast.success("Product created successfully!");
    return transformProduct(response.data.data.product);
  } catch (error) {
    dispatch({ type: "LOADINGSPINNER", payload: false });
    const errorMessage = error.response?.status === 403
      ? "Access denied. Admin privileges required."
      : error.response?.data?.error ||
      error.response?.data?.errors?.[0]?.msg ||
      "Failed to create product";

    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Update product (Admin only)
export async function updateProduct(productId, updateData, dispatch) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    // Create FormData for file upload
    const formData = new FormData();

    // Add all update fields to formData
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== null && updateData[key] !== undefined) {
        if (key === 'mainImage' && updateData[key] instanceof File) {
          formData.append('mainImage', updateData[key]);
        } else if (typeof updateData[key] === 'object') {
          formData.append(key, JSON.stringify(updateData[key]));
        } else {
          formData.append(key, updateData[key]);
        }
      }
    });

    const response = await axios({
      method: "PUT",
      url: `/api/products/${productId}`,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    // Refresh products list and current product
    await getProductsData(dispatch);
    await getProductById(productId, dispatch);

    dispatch({ type: "LOADINGSPINNER", payload: false });
    toast.success("Product updated successfully!");
    return transformProduct(response.data.data.product);
  } catch (error) {
    dispatch({ type: "LOADINGSPINNER", payload: false });
    const errorMessage = error.response?.status === 403
      ? "Access denied. Admin privileges required."
      : error.response?.status === 404
        ? "Product not found"
        : error.response?.data?.error || "Failed to update product";

    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Delete product (Admin only)
export async function deleteProduct(productId, dispatch) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/products/${productId}`,
    });

    // Refresh products list
    await getProductsData(dispatch);

    dispatch({ type: "LOADINGSPINNER", payload: false });
    toast.success("Product deleted successfully!");
    return true;
  } catch (error) {
    dispatch({ type: "LOADINGSPINNER", payload: false });
    const errorMessage = error.response?.status === 403
      ? "Access denied. Admin privileges required."
      : error.response?.status === 404
        ? "Product not found"
        : error.response?.data?.error || "Failed to delete product";

    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// =====================
// UTILITY FUNCTIONS
// =====================

// Load all product metadata at once
export async function loadProductMetadata(dispatch) {
  try {
    const [brands, categories] = await Promise.all([
      getBrands(dispatch),
      getCategories(dispatch)
    ]);

    return { brands, categories };
  } catch (error) {
    console.log("Failed to load product metadata:", error);
    return { brands: [], categories: [] };
  }
}

// Refresh all product data
export async function refreshAllProductData(dispatch) {
  dispatch({ type: "LOADINGSPINNER", payload: true });
  try {
    const [products, featured, newArrivals, saleProducts, brands, categories] = await Promise.all([
      getProductsData(dispatch, { page: 1 }),
      getFeaturedProducts(dispatch, 8),
      getNewArrivals(dispatch, 8),
      getSaleProducts(dispatch, 8),
      getBrands(dispatch),
      getCategories(dispatch)
    ]);

    dispatch({ type: "LOADINGSPINNER", payload: false });
    return {
      products: products.products,
      featured,
      newArrivals,
      saleProducts,
      brands,
      categories
    };
  } catch (error) {
    dispatch({ type: "LOADINGSPINNER", payload: false });
    console.log("Failed to refresh all product data:", error);
    return null;
  }
}

// Search suggestions (for autocomplete)
export async function getSearchSuggestions(searchTerm) {
  try {
    if (!searchTerm || searchTerm.length < 2) return [];

    const response = await axios({
      method: "GET",
      url: `/api/products?search=${encodeURIComponent(searchTerm)}&limit=5`,
    });

    return transformProducts(response.data.data.products).map(product => ({
      id: product._id,
      title: product.title,
      image: product.image,
      price: product.price,
      brand: product.brand
    }));
  } catch (error) {
    console.log("Get search suggestions error:", error);
    return [];
  }
}

// Filter products locally (utility function)
export function filterProducts(products, filters) {
  if (!products || !Array.isArray(products)) return [];

  return products.filter(product => {
    // Price filter
    if (filters.minPrice && product.price < filters.minPrice) return false;
    if (filters.maxPrice && product.price > filters.maxPrice) return false;

    // Rating filter
    if (filters.rating && product.rating < filters.rating) return false;

    // Brand filter
    if (filters.brand && product.brand !== filters.brand) return false;

    // Category filter

    if (filters.categoryId && product.categoryId !== filters.categoryId) return false;

    // In stock filter
    if (filters.inStockOnly && !product.inStock) return false;

    return true;
  });
}

// Sort products locally (utility function)
export function sortProducts(products, sortBy, sortOrder = 'DESC') {
  if (!products || !Array.isArray(products)) return [];

  const sorted = [...products].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];

    // Handle string sorting
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    // Handle date sorting
    if (sortBy === 'createdAt') {
      aValue = new Date(aValue);
      bValue = new Date(bValue);
    }

    if (sortOrder.toLowerCase() === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  return sorted;
}