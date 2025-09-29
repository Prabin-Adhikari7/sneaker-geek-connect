


import { toast, axios } from "../Utils/CustomUtils";

// Helper function to extract error message from API response
const extractErrorMessage = (error, defaultMessage) => {
  return (
    error.response?.data?.error ||
    error.response?.data?.errors?.[0]?.msg ||
    error.response?.data?.message ||
    defaultMessage
  );
};

// Helper function to handle API responses with state updates
const handleApiResponse = (response, successMessage, dispatch, actionType, payload) => {
  if (successMessage) {
    toast.success(successMessage);
  }
  
  if (dispatch && actionType) {
    dispatch({ type: actionType, payload: payload || response.data });
  }
  
  return response.data;
};

/* ------------------------ Product Management ------------------------ */

// Get all products for admin with pagination
export async function getAdminProducts(page = 1, limit = 20, dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/admin/products?page=${page}&limit=${limit}`,
    });
    
    // Update products in global state if dispatch is provided
    if (dispatch) {
      dispatch({ 
        type: "SET_ADMIN_PRODUCTS", 
        payload: {
          products: response.data.data.products,
          pagination: response.data.data.pagination
        }
      });
    }
    
    return response.data;
  } catch (error) {
    console.error("Failed to load admin products:", error);
    const errorMessage = extractErrorMessage(error, "Failed to load products");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Search products for admin with filters
export async function searchAdminProducts(searchParams = {}, dispatch) {
  try {
    const { q, category, inStock, page = 1, limit = 20 } = searchParams;
    const queryParams = new URLSearchParams();
    
    if (q) queryParams.append('q', q);
    if (category && category !== 'all') queryParams.append('category', category);
    if (inStock !== undefined) queryParams.append('inStock', inStock);
    queryParams.append('page', page);
    queryParams.append('limit', limit);

    const response = await axios({
      method: "GET",
      url: `/api/admin/products/search?${queryParams.toString()}`,
    });
    
    // Update search results in global state if dispatch is provided
    if (dispatch) {
      dispatch({ 
        type: "SET_ADMIN_SEARCH_RESULTS", 
        payload: {
          products: response.data.data.products,
          pagination: response.data.data.pagination,
          searchParams
        }
      });
    }
    
    return response.data;
  } catch (error) {
    console.error("Failed to search products:", error);
    const errorMessage = extractErrorMessage(error, "Failed to search products");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Create new product
export async function createProduct(productData, dispatch, isFormData = false) {
  try {
    const response = await axios({
      method: "POST",
      url: `/api/admin/products`,
      data: productData,
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    
    return handleApiResponse(
      response,
      "Product created successfully",
      dispatch,
      "ADD_ADMIN_PRODUCT",
      response.data.data.product
    );
  } catch (error) {
    console.error("Failed to create product:", error);
    const errorMessage = extractErrorMessage(error, "Failed to create product");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Update product
export async function updateProduct(productId, productData, dispatch, isFormData = false) {
  try {
    const response = await axios({
      method: "PUT",
      url: `/api/admin/products/${productId}`,
      data: productData,
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    
    return handleApiResponse(
      response,
      "Product updated successfully",
      dispatch,
      "UPDATE_ADMIN_PRODUCT",
      { id: productId, data: response.data.data.product }
    );
  } catch (error) {
    console.error("Failed to update product:", error);
    const errorMessage = extractErrorMessage(error, "Failed to update product");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Delete product
export async function deleteProduct(productId, dispatch) {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/admin/products/${productId}`,
    });
    
    return handleApiResponse(
      response,
      "Product deleted successfully",
      dispatch,
      "DELETE_ADMIN_PRODUCT",
      { id: productId }
    );
  } catch (error) {
    console.error("Failed to delete product:", error);
    const errorMessage = extractErrorMessage(error, "Failed to delete product");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Update product stock
export async function updateProductStock(productId, stockData, dispatch) {
  try {
    const response = await axios({
      method: "PATCH",
      url: `/api/admin/products/${productId}/stock`,
      data: stockData,
    });
    
    return handleApiResponse(
      response,
      "Stock updated successfully",
      dispatch,
      "UPDATE_PRODUCT_STOCK",
      { id: productId, data: response.data.data.product }
    );
  } catch (error) {
    console.error("Failed to update stock:", error);
    const errorMessage = extractErrorMessage(error, "Failed to update stock");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Get product analytics
export async function getProductAnalytics(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/admin/products/analytics`,
    });
    
    // Update analytics in global state if dispatch is provided
    if (dispatch) {
      dispatch({ 
        type: "SET_PRODUCT_ANALYTICS", 
        payload: response.data.data
      });
    }
    
    return response.data;
  } catch (error) {
    console.error("Failed to load analytics:", error);
    const errorMessage = extractErrorMessage(error, "Failed to load analytics");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

/* ------------------------ Product Utilities ------------------------ */

// Bulk update products
export async function bulkUpdateProducts(productIds, updateData, dispatch) {
  try {
    const updatePromises = productIds.map(id => 
      updateProduct(id, updateData, null) // Don't dispatch individual updates
    );
    
    const results = await Promise.allSettled(updatePromises);
    
    // Check for failures
    const failed = results.filter(result => result.status === 'rejected');
    const succeeded = results.filter(result => result.status === 'fulfilled');
    
    if (failed.length > 0) {
      toast.error(`${failed.length} products failed to update`);
    }
    
    if (succeeded.length > 0) {
      toast.success(`${succeeded.length} products updated successfully`);
      
      // Refresh products list
      if (dispatch) {
        await getAdminProducts(1, 20, dispatch);
      }
    }
    
    return {
      succeeded: succeeded.length,
      failed: failed.length,
      results
    };
  } catch (error) {
    console.error("Bulk update failed:", error);
    const errorMessage = extractErrorMessage(error, "Bulk update failed");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Bulk delete products
export async function bulkDeleteProducts(productIds, dispatch) {
  try {
    const deletePromises = productIds.map(id => 
      deleteProduct(id, null) // Don't dispatch individual deletions
    );
    
    const results = await Promise.allSettled(deletePromises);
    
    // Check for failures
    const failed = results.filter(result => result.status === 'rejected');
    const succeeded = results.filter(result => result.status === 'fulfilled');
    
    if (failed.length > 0) {
      toast.error(`${failed.length} products failed to delete`);
    }
    
    if (succeeded.length > 0) {
      toast.success(`${succeeded.length} products deleted successfully`);
      
      // Refresh products list
      if (dispatch) {
        await getAdminProducts(1, 20, dispatch);
      }
    }
    
    return {
      succeeded: succeeded.length,
      failed: failed.length,
      results
    };
  } catch (error) {
    console.error("Bulk delete failed:", error);
    const errorMessage = extractErrorMessage(error, "Bulk delete failed");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Update product featured status
export async function updateProductFeaturedStatus(productId, isFeatured, dispatch) {
  try {
    return await updateProduct(
      productId, 
      { isFeatured }, 
      dispatch
    );
  } catch (error) {
    console.error("Failed to update featured status:", error);
    throw error;
  }
}

// Update product sale status
export async function updateProductSaleStatus(productId, saleData, dispatch) {
  try {
    const { isOnSale, discount, saleEndDate } = saleData;
    
    return await updateProduct(
      productId, 
      { 
        isOnSale, 
        discount,
        saleEndDate: saleEndDate ? new Date(saleEndDate).toISOString() : null
      }, 
      dispatch
    );
  } catch (error) {
    console.error("Failed to update sale status:", error);
    throw error;
  }
}

// Get low stock products
export async function getLowStockProducts(threshold = 10, dispatch) {
  try {
    const response = await searchAdminProducts({
      inStock: true,
      page: 1,
      limit: 100
    });
    
    // Filter products with stock below threshold
    const lowStockProducts = response.data.products.filter(
      product => product.totalStock <= threshold
    );
    
    if (dispatch) {
      dispatch({
        type: "SET_LOW_STOCK_PRODUCTS",
        payload: lowStockProducts
      });
    }
    
    return {
      success: true,
      data: lowStockProducts,
      count: lowStockProducts.length
    };
  } catch (error) {
    console.error("Failed to get low stock products:", error);
    const errorMessage = extractErrorMessage(error, "Failed to get low stock products");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

/* ------------------------ Admin Utilities ------------------------ */

// Export products data (for CSV/Excel export)
export async function exportProductsData(filters = {}) {
  try {
    // Get all products based on filters
    const allProducts = [];
    let page = 1;
    let hasMore = true;
    
    while (hasMore) {
      const response = await searchAdminProducts({
        ...filters,
        page,
        limit: 100
      });
      
      allProducts.push(...response.data.products);
      
      const { currentPage, totalPages } = response.data.pagination;
      hasMore = currentPage < totalPages;
      page++;
    }
    
    return {
      success: true,
      data: allProducts,
      count: allProducts.length
    };
  } catch (error) {
    console.error("Failed to export products:", error);
    const errorMessage = extractErrorMessage(error, "Failed to export products");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Validate product data before submission
export function validateProductData(productData) {
  const errors = [];
  
  if (!productData.title || productData.title.trim().length === 0) {
    errors.push("Product title is required");
  }
  
  if (!productData.description || productData.description.trim().length === 0) {
    errors.push("Product description is required");
  }
  
  if (!productData.price || productData.price <= 0) {
    errors.push("Valid price is required");
  }
  
  if (!productData.categoryId) {
    errors.push("Category is required");
  }
  
  if (!productData.brand || productData.brand.trim().length === 0) {
    errors.push("Brand is required");
  }
  
  if (!productData.mainImage) {
    errors.push("Main image is required");
  }
  
  if (productData.totalStock === undefined || productData.totalStock < 0) {
    errors.push("Valid stock quantity is required");
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}


export default {
  // Core product management
  getAdminProducts,
  searchAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStock,
  getProductAnalytics,
  
  // Bulk operations
  bulkUpdateProducts,
  bulkDeleteProducts,
  
  // Specific updates
  updateProductFeaturedStatus,
  updateProductSaleStatus,
  
  // Utilities
  getLowStockProducts,
  exportProductsData,
  validateProductData
};