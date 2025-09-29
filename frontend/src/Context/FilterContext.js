

import {
  React,
  createContext,
  useContext,
  useReducer,
} from "../Utils/CustomUtils";
const filterContext1 = createContext();
export const useFilterContext = () => useContext(filterContext1);

function FilterContextReducer({ children }) {
  function reducerFn(state, action) {
    switch (action.type) {
      case "SORT":
        return { ...state, sort: action.payload };
      case "SLIDER":
        return { ...state, slider: action.payload };
      case "PRICE_RANGE":
        return {
          ...state,
          priceRange: {
            min: action.payload.min,
            max: action.payload.max
          }
        };
      case "STOCK":
        return { ...state, stock: action.payload };
      case "RATING":
        return { ...state, rating: action.payload };
      case "SEARCHBAR":
        return { ...state, search: action.payload };
      case "CATEGORY":
        return { ...state, category: action.payload };
      case "CATEGORY_TOGGLE":
        return {
          ...state,
          category: {
            ...state.category,
            [action.payload.categoryId]: !state.category[action.payload.categoryId]
          }
        };
      case "CLEAR_ALL":
        return {
          ...state,
          sort: true,
          slider: 20000,
          priceRange: { min: 1000, max: 20000 },
          stock: false,
          rating: 0,
          search: "",
          category: {},
        };


      default:
        return state;
    }
  }

  const [state, dispatch] = useReducer(reducerFn, {
    sort: true,
    slider: 20000,
    priceRange: { min: 1000, max: 20000 },
    stock: false,
    rating: 0,
    search: "",
    category: {},
  });

  return (
    <div>
      <filterContext1.Provider value={{ state, dispatch }}>
        {children}
      </filterContext1.Provider>
    </div>
  );
}

export default FilterContextReducer;