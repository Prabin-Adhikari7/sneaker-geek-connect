import { React, createContext, useContext } from "../Utils/CustomUtils";
import { useFilterContext } from "./FilterContext";
import { useProductDataContext } from "./ProductListingPageContext";
import { getAllCategories } from "../Services/CategoriesService";
import { useState, useEffect } from "react";

const catagoriesFilterContext = createContext();
export const useCatagoriesFilterContext = () =>
  useContext(catagoriesFilterContext);

function CatagoriesFilter({ children }) {
  const { state } = useFilterContext();
  const { sort, slider, category, rating, stock, search, priceRange } = state;
  const { productdata } = useProductDataContext();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCategories = async () => {
      const categoryData = await getAllCategories(null); // null dispatch since you're not using global state here
      setCategories(categoryData);
    };
    loadCategories();
  }, []);


  const sortFunction = (productdata, sort) => {
    const sortedproductdata = [...productdata];
    if (sort) {
      return sortedproductdata.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    } else {
      return sortedproductdata.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
    }
  };

  // sort by product rating - fixed to handle minimum rating filter
  const ratingFunction = (productdata, rating) => {
    const sortedproductdata = [...productdata];
    if (rating && rating > 0) {
      return sortedproductdata.filter((product) => parseFloat(product.rating) >= rating);
    }
    return sortedproductdata;
  };

  // UPDATED: Dynamic category filtering using categoryId
  const categoryFunction = (productdata, category) => {
    const sortedproductdata = [...productdata];

    // Handle different category filter formats
    let selectedCategoryIds = [];

    if (Array.isArray(category)) {
      // If category is an array of IDs
      selectedCategoryIds = category.filter(id => id !== null && id !== undefined);
    } else if (typeof category === 'object' && category !== null) {
      // If category is an object with boolean values (legacy format)
      selectedCategoryIds = Object.keys(category).filter(key => category[key]);

      // If it's an object with categoryId property
      if (category.categoryId) {
        selectedCategoryIds = [category.categoryId];
      }
    } else if (typeof category === 'string' || typeof category === 'number') {
      // If category is a single ID
      selectedCategoryIds = [category];
    }

    // If no categories selected, return all products
    if (selectedCategoryIds.length === 0) {
      return sortedproductdata;
    }

    // Filter products based on selected category IDs
    return sortedproductdata.filter((product) => {
      // Check if product's categoryId matches any selected category
      const productCategoryId = product.categoryId;

      if (!productCategoryId) return false;

      // Convert to string for comparison (handles both string and number IDs)
      const productCategoryIdStr = productCategoryId.toString();

      return selectedCategoryIds.some(selectedId => {
        if (selectedId === null || selectedId === undefined) return false;
        return selectedId.toString() === productCategoryIdStr;
      });
    });
  };

  // ALTERNATIVE: If you want to support nested category filtering
  // (products in subcategories also appear when parent category is selected)
  const categoryFunctionWithNesting = (productdata, category, allCategories = []) => {
    const sortedproductdata = [...productdata];

    let selectedCategoryIds = [];

    // Handle different category filter formats (same as above)
    if (Array.isArray(category)) {
      selectedCategoryIds = category.filter(id => id !== null && id !== undefined);
    } else if (typeof category === 'object' && category !== null) {
      selectedCategoryIds = Object.keys(category).filter(key => category[key]);
      if (category.categoryId) {
        selectedCategoryIds = [category.categoryId];
      }
    } else if (typeof category === 'string' || typeof category === 'number') {
      selectedCategoryIds = [category];
    }

    if (selectedCategoryIds.length === 0) {
      return sortedproductdata;
    }

    // Build a list of all relevant category IDs (including children)
    const relevantCategoryIds = new Set();

    selectedCategoryIds.forEach(selectedId => {
      relevantCategoryIds.add(selectedId.toString());

      // If allCategories is provided, also include children
      if (allCategories.length > 0) {
        const category = allCategories.find(cat => cat.id.toString() === selectedId.toString());
        if (category && category.children) {
          category.children.forEach(child => {
            relevantCategoryIds.add(child.id.toString());
          });
        }
      }
    });

    return sortedproductdata.filter((product) => {
      const productCategoryId = product.categoryId;
      if (!productCategoryId) return false;
      return relevantCategoryIds.has(productCategoryId.toString());
    });
  };

  // sort by stock availability
  const stockFunction = (productdata, stock) => {
    const sortedproductdata = [...productdata];
    if (stock) {
      return sortedproductdata.filter((product) => product.inStock === true);
    } else {
      return sortedproductdata;
    }
  };

  // slider function range slider - using the new priceRange
  function priceRangeFunction(productdata, priceRange) {
    const sortedproductdata = [...productdata];
    if (priceRange && priceRange.min !== undefined && priceRange.max !== undefined) {
      return sortedproductdata.filter((product) => {
        const price = parseFloat(product.price);
        return price >= priceRange.min && price <= priceRange.max;
      });
    } else {
      return sortedproductdata;
    }
  }

  // Legacy slider function for backward compatibility
  function sliderFunction(productdata, slider) {
    const sortedproductdata = [...productdata];
    if (slider) {
      return sortedproductdata.filter((product) => parseFloat(product.price) <= slider);
    } else {
      return sortedproductdata;
    }
  }

  // searchbar
  function searchData(productdata, search) {
    const sortedproductdata = [...productdata];
    if (search && search.trim() !== "") {
      return sortedproductdata.filter((product) =>
        product.title.toLowerCase().includes(search.toLowerCase()) ||
        product.brand?.toLowerCase().includes(search.toLowerCase()) ||
        product.description?.toLowerCase().includes(search.toLowerCase())
      );
    } else {
      return sortedproductdata;
    }
  }

  // UPDATED: function chaining with dynamic category filtering
  let filteredData = [...productdata];

  // Apply all filters in sequence
  filteredData = searchData(filteredData, search);
  filteredData = categoryFunction(filteredData, category); // Now uses dynamic categoryId filtering
  filteredData = ratingFunction(filteredData, rating);
  filteredData = stockFunction(filteredData, stock);

  // Use priceRange if available, otherwise fallback to slider
  if (priceRange && priceRange.min !== undefined && priceRange.max !== undefined) {
    filteredData = priceRangeFunction(filteredData, priceRange);
  } else if (slider) {
    filteredData = sliderFunction(filteredData, slider);
  }

  // Apply sorting last
  const searchbarData = sortFunction(filteredData, sort);

  return (
    <div>
      <catagoriesFilterContext.Provider
        value={{
          sort,
          rating,
          stock,
          search,
          slider,
          priceRange,
          category,
          searchbarData,
          categories
        }}
      >
        {children}
      </catagoriesFilterContext.Provider>
    </div>
  );
}

export default CatagoriesFilter;