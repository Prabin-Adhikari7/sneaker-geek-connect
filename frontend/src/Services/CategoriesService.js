// import { React, toast, axios } from "../Utils/CustomUtils";

// // =====================
// // GET CATEGORIES
// // =====================

// // Get all categories (hierarchical structure)
// export async function getAllCategories(dispatch) {
//   dispatch({ type: "LOADINGSPINNER", payload: true });
//   try {
//     const response = await axios({
//       method: "GET",
//       url: `/api/categories`,
//     });

//     const categories = response.data.data.categories;
    
//     // Update categories state
//     try {
//       dispatch({ type: "CATEGORIES", payload: categories });
//     } catch (dispatchError) {
//       console.log("CATEGORIES action not found, skipping dispatch");
//     }

//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     return categories;
//   } catch (error) {
//     toast.error("Failed to load categories");
//     console.log("Get categories error:", error);
//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     return [];
//   }
// }

// // Get all categories in flat structure
// export async function getAllCategoriesFlat(dispatch) {
//   try {
//     const response = await axios({
//       method: "GET",
//       url: `/api/categories/flat`,
//     });

//     const categories = response.data.data.categories;
    
//     // Update flat categories state
//     try {
//       dispatch({ type: "CATEGORIES_FLAT", payload: categories });
//     } catch (dispatchError) {
//       console.log("CATEGORIES_FLAT action not found, skipping dispatch");
//     }

//     return categories;
//   } catch (error) {
//     toast.error("Failed to load categories");
//     console.log("Get flat categories error:", error);
//     return [];
//   }
// }

// // Get only parent categories
// export async function getParentCategories(dispatch) {
//   try {
//     const response = await axios({
//       method: "GET",
//       url: `/api/categories/parents`,
//     });

//     const parentCategories = response.data.data.categories;
    
//     // Update parent categories state
//     try {
//       dispatch({ type: "PARENT_CATEGORIES", payload: parentCategories });
//     } catch (dispatchError) {
//       console.log("PARENT_CATEGORIES action not found, skipping dispatch");
//     }

//     return parentCategories;
//   } catch (error) {
//     toast.error("Failed to load parent categories");
//     console.log("Get parent categories error:", error);
//     return [];
//   }
// }

// // Get subcategories by parent ID
// export async function getSubcategories(parentId, dispatch) {
//   dispatch({ type: "LOADINGSPINNER", payload: true });
//   try {
//     const response = await axios({
//       method: "GET",
//       url: `/api/categories/parent/${parentId}/children`,
//     });

//     const { parent, subcategories } = response.data.data;
    
//     // Update subcategories state
//     try {
//       dispatch({ 
//         type: "SUBCATEGORIES", 
//         payload: {
//           parentId,
//           parent,
//           subcategories
//         }
//       });
//     } catch (dispatchError) {
//       console.log("SUBCATEGORIES action not found, skipping dispatch");
//     }

//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     return { parent, subcategories };
//   } catch (error) {
//     const errorMessage = error.response?.status === 404 
//       ? "Parent category not found"
//       : "Failed to load subcategories";
    
//     toast.error(errorMessage);
//     console.log("Get subcategories error:", error);
//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     return { parent: null, subcategories: [] };
//   }
// }

// // Get single category by ID
// export async function getCategoryById(categoryId, dispatch) {
//   dispatch({ type: "LOADINGSPINNER", payload: true });
//   try {
//     const response = await axios({
//       method: "GET",
//       url: `/api/categories/${categoryId}`,
//     });

//     const category = response.data.data.category;
    
//     // Update current category state
//     try {
//       dispatch({ type: "CURRENT_CATEGORY", payload: category });
//     } catch (dispatchError) {
//       console.log("CURRENT_CATEGORY action not found, skipping dispatch");
//     }

//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     return category;
//   } catch (error) {
//     const errorMessage = error.response?.status === 404 
//       ? "Category not found"
//       : "Failed to load category";
    
//     toast.error(errorMessage);
//     console.log("Get category by ID error:", error);
//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     return null;
//   }
// }

// // =====================
// // CREATE CATEGORY
// // =====================

// // Create new category (Admin only)
// export async function createCategory(categoryData, dispatch) {
//   dispatch({ type: "LOADINGSPINNER", payload: true });
//   try {
//     // Frontend validation
//     if (!categoryData.title || categoryData.title.trim().length === 0) {
//       toast.error("Category title is required");
//       dispatch({ type: "LOADINGSPINNER", payload: false });
//       return null;
//     }

//     if (categoryData.title.length > 100) {
//       toast.error("Category title must be under 100 characters");
//       dispatch({ type: "LOADINGSPINNER", payload: false });
//       return null;
//     }

//     const response = await axios({
//       method: "POST",
//       url: `/api/categories`,
//       data: {
//         title: categoryData.title.trim(),
//         description: categoryData.description?.trim() || null,
//         parentId: categoryData.parentId || null
//       },
//     });

//     const newCategory = response.data.data.category;

//     // Refresh categories list
//     await getAllCategories(dispatch);

//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     toast.success("Category created successfully!");
//     return newCategory;
//   } catch (error) {
//     dispatch({ type: "LOADINGSPINNER", payload: false });
    
//     const errorMessage = error.response?.status === 403 
//       ? "Access denied. Admin privileges required."
//       : error.response?.status === 400
//       ? error.response.data.error || "Invalid category data"
//       : error.response?.data?.errors?.[0]?.msg || 
//         error.response?.data?.error || 
//         "Failed to create category";
    
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// }

// // =====================
// // UPDATE CATEGORY
// // =====================

// // Update category (Admin only)
// export async function updateCategory(categoryId, updateData, dispatch) {
//   dispatch({ type: "LOADINGSPINNER", payload: true });
//   try {
//     // Frontend validation
//     if (updateData.title && updateData.title.trim().length === 0) {
//       toast.error("Category title cannot be empty");
//       dispatch({ type: "LOADINGSPINNER", payload: false });
//       return null;
//     }

//     if (updateData.title && updateData.title.length > 100) {
//       toast.error("Category title must be under 100 characters");
//       dispatch({ type: "LOADINGSPINNER", payload: false });
//       return null;
//     }

//     const requestData = {};
//     if (updateData.title !== undefined) requestData.title = updateData.title.trim();
//     if (updateData.description !== undefined) requestData.description = updateData.description?.trim() || null;
//     if (updateData.parentId !== undefined) requestData.parentId = updateData.parentId || null;

//     const response = await axios({
//       method: "PUT",
//       url: `/api/categories/${categoryId}`,
//       data: requestData,
//     });

//     const updatedCategory = response.data.data.category;

//     // Refresh categories list
//     await getAllCategories(dispatch);

//     // Update current category if it was being viewed
//     try {
//       dispatch({ type: "CURRENT_CATEGORY", payload: updatedCategory });
//     } catch (dispatchError) {
//       console.log("CURRENT_CATEGORY action not found, skipping dispatch");
//     }

//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     toast.success("Category updated successfully!");
//     return updatedCategory;
//   } catch (error) {
//     dispatch({ type: "LOADINGSPINNER", payload: false });
    
//     const errorMessage = error.response?.status === 403 
//       ? "Access denied. Admin privileges required."
//       : error.response?.status === 404
//       ? "Category not found"
//       : error.response?.status === 400
//       ? error.response.data.error || "Invalid category data"
//       : error.response?.data?.error || "Failed to update category";
    
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// }

// // =====================
// // DELETE CATEGORY
// // =====================

// // Delete category (Admin only)
// export async function deleteCategory(categoryId, dispatch) {
//   dispatch({ type: "LOADINGSPINNER", payload: true });
//   try {
//     const response = await axios({
//       method: "DELETE",
//       url: `/api/categories/${categoryId}`,
//     });

//     // Refresh categories list
//     await getAllCategories(dispatch);

//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     toast.success("Category deleted successfully!");
//     return true;
//   } catch (error) {
//     dispatch({ type: "LOADINGSPINNER", payload: false });
    
//     const errorMessage = error.response?.status === 403 
//       ? "Access denied. Admin privileges required."
//       : error.response?.status === 404
//       ? "Category not found"
//       : error.response?.status === 400
//       ? error.response.data.error || "Cannot delete category"
//       : error.response?.data?.error || "Failed to delete category";
    
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// }

// // =====================
// // UTILITY FUNCTIONS
// // =====================

// // Transform categories for dropdown/select options
// export function transformCategoriesForSelect(categories, includeChildren = true) {
//   if (!Array.isArray(categories)) return [];
  
//   const options = [];
  
//   categories.forEach(category => {
//     // Add parent category
//     options.push({
//       value: category.id,
//       label: category.title,
//       isParent: true,
//       productCount: category._count?.products || 0
//     });
    
//     // Add children if requested and available
//     if (includeChildren && category.children && category.children.length > 0) {
//       category.children.forEach(child => {
//         options.push({
//           value: child.id,
//           label: `— ${child.title}`, // Indent subcategories
//           isParent: false,
//           parentId: category.id,
//           parentTitle: category.title,
//           productCount: child._count?.products || 0
//         });
//       });
//     }
//   });
  
//   return options;
// }

// // Get category breadcrumb path
// export function getCategoryBreadcrumb(categoryId, allCategories) {
//   if (!categoryId || !Array.isArray(allCategories)) return [];
  
//   // Find the category (could be in flat structure or hierarchical)
//   let category = null;
//   let parent = null;
  
//   // Try hierarchical structure first
//   for (const cat of allCategories) {
//     if (cat.id === categoryId) {
//       category = cat;
//       break;
//     }
//     if (cat.children) {
//       const child = cat.children.find(c => c.id === categoryId);
//       if (child) {
//         category = child;
//         parent = cat;
//         break;
//       }
//     }
//   }
  
//   if (!category) return [];
  
//   const breadcrumb = [];
//   if (parent) {
//     breadcrumb.push({
//       id: parent.id,
//       title: parent.title,
//       isParent: true
//     });
//   }
  
//   breadcrumb.push({
//     id: category.id,
//     title: category.title,
//     isParent: !category.parentId
//   });
  
//   return breadcrumb;
// }

// // Filter categories by search term
// export function filterCategories(categories, searchTerm) {
//   if (!searchTerm || !Array.isArray(categories)) return categories;
  
//   const term = searchTerm.toLowerCase();
  
//   return categories.filter(category => {
//     // Check parent category
//     const parentMatch = category.title.toLowerCase().includes(term) ||
//                        (category.description && category.description.toLowerCase().includes(term));
    
//     // Check children
//     const childMatch = category.children && category.children.some(child =>
//       child.title.toLowerCase().includes(term) ||
//       (child.description && child.description.toLowerCase().includes(term))
//     );
    
//     return parentMatch || childMatch;
//   }).map(category => {
//     // If parent doesn't match but children do, filter children
//     if (!category.title.toLowerCase().includes(term) && 
//         !(category.description && category.description.toLowerCase().includes(term))) {
//       return {
//         ...category,
//         children: category.children.filter(child =>
//           child.title.toLowerCase().includes(term) ||
//           (child.description && child.description.toLowerCase().includes(term))
//         )
//       };
//     }
//     return category;
//   });
// }

// // Load all category data at once
// export async function loadAllCategoryData(dispatch) {
//   dispatch({ type: "LOADINGSPINNER", payload: true });
//   try {
//     const [hierarchical, flat, parents] = await Promise.all([
//       getAllCategories(dispatch),
//       getAllCategoriesFlat(dispatch),
//       getParentCategories(dispatch)
//     ]);
    
//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     return {
//       hierarchical,
//       flat,
//       parents
//     };
//   } catch (error) {
//     dispatch({ type: "LOADINGSPINNER", payload: false });
//     console.log("Failed to load all category data:", error);
//     return {
//       hierarchical: [],
//       flat: [],
//       parents: []
//     };
//   }
// }

import { React, toast, axios } from "../Utils/CustomUtils";

// =====================
// GET CATEGORIES
// =====================

// Get all categories (hierarchical structure)
export async function getAllCategories(dispatch = null) {
  if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: true });
  
  try {
    const response = await axios({
      method: "GET",
      url: `/api/categories`,
    });

    const categories = response.data.data.categories;
    
    // Update categories state only if dispatch is provided
    if (dispatch) {
      try {
        dispatch({ type: "CATEGORIES", payload: categories });
      } catch (dispatchError) {
        console.log("CATEGORIES action not found, skipping dispatch");
      }
    }

    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    return categories;
  } catch (error) {
    toast.error("Failed to load categories");
    console.log("Get categories error:", error);
    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    return [];
  }
}

// Get all categories in flat structure
export async function getAllCategoriesFlat(dispatch = null) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/categories/flat`,
    });

    const categories = response.data.data.categories;
    
    // Update flat categories state only if dispatch is provided
    if (dispatch) {
      try {
        dispatch({ type: "CATEGORIES_FLAT", payload: categories });
      } catch (dispatchError) {
        console.log("CATEGORIES_FLAT action not found, skipping dispatch");
      }
    }

    return categories;
  } catch (error) {
    toast.error("Failed to load categories");
    console.log("Get flat categories error:", error);
    return [];
  }
}

// Get only parent categories
export async function getParentCategories(dispatch = null) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/categories/parents`,
    });

    const parentCategories = response.data.data.categories;
    
    // Update parent categories state only if dispatch is provided
    if (dispatch) {
      try {
        dispatch({ type: "PARENT_CATEGORIES", payload: parentCategories });
      } catch (dispatchError) {
        console.log("PARENT_CATEGORIES action not found, skipping dispatch");
      }
    }

    return parentCategories;
  } catch (error) {
    toast.error("Failed to load parent categories");
    console.log("Get parent categories error:", error);
    return [];
  }
}

// Get subcategories by parent ID
export async function getSubcategories(parentId, dispatch = null) {
  if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: true });
  
  try {
    const response = await axios({
      method: "GET",
      url: `/api/categories/parent/${parentId}/children`,
    });

    const { parent, subcategories } = response.data.data;
    
    // Update subcategories state only if dispatch is provided
    if (dispatch) {
      try {
        dispatch({ 
          type: "SUBCATEGORIES", 
          payload: {
            parentId,
            parent,
            subcategories
          }
        });
      } catch (dispatchError) {
        console.log("SUBCATEGORIES action not found, skipping dispatch");
      }
    }

    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    return { parent, subcategories };
  } catch (error) {
    const errorMessage = error.response?.status === 404 
      ? "Parent category not found"
      : "Failed to load subcategories";
    
    toast.error(errorMessage);
    console.log("Get subcategories error:", error);
    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    return { parent: null, subcategories: [] };
  }
}

// Get single category by ID
export async function getCategoryById(categoryId, dispatch = null) {
  if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: true });
  
  try {
    const response = await axios({
      method: "GET",
      url: `/api/categories/${categoryId}`,
    });

    const category = response.data.data.category;
    
    // Update current category state only if dispatch is provided
    if (dispatch) {
      try {
        dispatch({ type: "CURRENT_CATEGORY", payload: category });
      } catch (dispatchError) {
        console.log("CURRENT_CATEGORY action not found, skipping dispatch");
      }
    }

    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    return category;
  } catch (error) {
    const errorMessage = error.response?.status === 404 
      ? "Category not found"
      : "Failed to load category";
    
    toast.error(errorMessage);
    console.log("Get category by ID error:", error);
    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    return null;
  }
}

// =====================
// CREATE CATEGORY
// =====================

// Create new category (Admin only)
export async function createCategory(categoryData, dispatch = null) {
  if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: true });
  
  try {
    // Frontend validation
    if (!categoryData.title || categoryData.title.trim().length === 0) {
      toast.error("Category title is required");
      if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
      return null;
    }

    if (categoryData.title.length > 100) {
      toast.error("Category title must be under 100 characters");
      if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
      return null;
    }

    const response = await axios({
      method: "POST",
      url: `/api/categories`,
      data: {
        title: categoryData.title.trim(),
        description: categoryData.description?.trim() || null,
        parentId: categoryData.parentId || null
      },
    });

    const newCategory = response.data.data.category;

    // Refresh categories list only if dispatch is provided
    if (dispatch) {
      await getAllCategories(dispatch);
    }

    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    toast.success("Category created successfully!");
    return newCategory;
  } catch (error) {
    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    
    const errorMessage = error.response?.status === 403 
      ? "Access denied. Admin privileges required."
      : error.response?.status === 400
      ? error.response.data.error || "Invalid category data"
      : error.response?.data?.errors?.[0]?.msg || 
        error.response?.data?.error || 
        "Failed to create category";
    
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// =====================
// UPDATE CATEGORY
// =====================

// Update category (Admin only)
export async function updateCategory(categoryId, updateData, dispatch = null) {
  if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: true });
  
  try {
    // Frontend validation
    if (updateData.title && updateData.title.trim().length === 0) {
      toast.error("Category title cannot be empty");
      if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
      return null;
    }

    if (updateData.title && updateData.title.length > 100) {
      toast.error("Category title must be under 100 characters");
      if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
      return null;
    }

    const requestData = {};
    if (updateData.title !== undefined) requestData.title = updateData.title.trim();
    if (updateData.description !== undefined) requestData.description = updateData.description?.trim() || null;
    if (updateData.parentId !== undefined) requestData.parentId = updateData.parentId || null;

    const response = await axios({
      method: "PUT",
      url: `/api/categories/${categoryId}`,
      data: requestData,
    });

    const updatedCategory = response.data.data.category;

    // Refresh categories list only if dispatch is provided
    if (dispatch) {
      await getAllCategories(dispatch);
      
      // Update current category if it was being viewed
      try {
        dispatch({ type: "CURRENT_CATEGORY", payload: updatedCategory });
      } catch (dispatchError) {
        console.log("CURRENT_CATEGORY action not found, skipping dispatch");
      }
    }

    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    toast.success("Category updated successfully!");
    return updatedCategory;
  } catch (error) {
    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    
    const errorMessage = error.response?.status === 403 
      ? "Access denied. Admin privileges required."
      : error.response?.status === 404
      ? "Category not found"
      : error.response?.status === 400
      ? error.response.data.error || "Invalid category data"
      : error.response?.data?.error || "Failed to update category";
    
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// =====================
// DELETE CATEGORY
// =====================

// Delete category (Admin only)
export async function deleteCategory(categoryId, dispatch = null) {
  if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: true });
  
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/categories/${categoryId}`,
    });

    // Refresh categories list only if dispatch is provided
    if (dispatch) {
      await getAllCategories(dispatch);
    }

    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    toast.success("Category deleted successfully!");
    return true;
  } catch (error) {
    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    
    const errorMessage = error.response?.status === 403 
      ? "Access denied. Admin privileges required."
      : error.response?.status === 404
      ? "Category not found"
      : error.response?.status === 400
      ? error.response.data.error || "Cannot delete category"
      : error.response?.data?.error || "Failed to delete category";
    
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// =====================
// UTILITY FUNCTIONS
// =====================

// Transform categories for dropdown/select options
export function transformCategoriesForSelect(categories, includeChildren = true) {
  if (!Array.isArray(categories)) return [];
  
  const options = [];
  
  categories.forEach(category => {
    // Add parent category
    options.push({
      value: category.id,
      label: category.title,
      isParent: true,
      productCount: category._count?.products || 0
    });
    
    // Add children if requested and available
    if (includeChildren && category.children && category.children.length > 0) {
      category.children.forEach(child => {
        options.push({
          value: child.id,
          label: `— ${child.title}`, // Indent subcategories
          isParent: false,
          parentId: category.id,
          parentTitle: category.title,
          productCount: child._count?.products || 0
        });
      });
    }
  });
  
  return options;
}

// Get category breadcrumb path
export function getCategoryBreadcrumb(categoryId, allCategories) {
  if (!categoryId || !Array.isArray(allCategories)) return [];
  
  // Find the category (could be in flat structure or hierarchical)
  let category = null;
  let parent = null;
  
  // Try hierarchical structure first
  for (const cat of allCategories) {
    if (cat.id === categoryId) {
      category = cat;
      break;
    }
    if (cat.children) {
      const child = cat.children.find(c => c.id === categoryId);
      if (child) {
        category = child;
        parent = cat;
        break;
      }
    }
  }
  
  if (!category) return [];
  
  const breadcrumb = [];
  if (parent) {
    breadcrumb.push({
      id: parent.id,
      title: parent.title,
      isParent: true
    });
  }
  
  breadcrumb.push({
    id: category.id,
    title: category.title,
    isParent: !category.parentId
  });
  
  return breadcrumb;
}

// Filter categories by search term
export function filterCategories(categories, searchTerm) {
  if (!searchTerm || !Array.isArray(categories)) return categories;
  
  const term = searchTerm.toLowerCase();
  
  return categories.filter(category => {
    // Check parent category
    const parentMatch = category.title.toLowerCase().includes(term) ||
                       (category.description && category.description.toLowerCase().includes(term));
    
    // Check children
    const childMatch = category.children && category.children.some(child =>
      child.title.toLowerCase().includes(term) ||
      (child.description && child.description.toLowerCase().includes(term))
    );
    
    return parentMatch || childMatch;
  }).map(category => {
    // If parent doesn't match but children do, filter children
    if (!category.title.toLowerCase().includes(term) && 
        !(category.description && category.description.toLowerCase().includes(term))) {
      return {
        ...category,
        children: category.children.filter(child =>
          child.title.toLowerCase().includes(term) ||
          (child.description && child.description.toLowerCase().includes(term))
        )
      };
    }
    return category;
  });
}

// Load all category data at once
export async function loadAllCategoryData(dispatch = null) {
  if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: true });
  
  try {
    const [hierarchical, flat, parents] = await Promise.all([
      getAllCategories(dispatch),
      getAllCategoriesFlat(dispatch),
      getParentCategories(dispatch)
    ]);
    
    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    return {
      hierarchical,
      flat,
      parents
    };
  } catch (error) {
    if (dispatch) dispatch({ type: "LOADINGSPINNER", payload: false });
    console.log("Failed to load all category data:", error);
    return {
      hierarchical: [],
      flat: [],
      parents: []
    };
  }
}