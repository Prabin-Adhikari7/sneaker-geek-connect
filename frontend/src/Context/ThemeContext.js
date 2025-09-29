import {
  React,
  createContext,
  useContext,
  useReducer,
  useEffect,
} from "../Utils/CustomUtils";

const themeContext = createContext();
export const useThemeContext = () => useContext(themeContext);

function ThemeContext({ children }) {
  function reducerFn(state, action) {
    switch (action.type) {
      case "TOGGLE_THEME":
        return { ...state, isDarkMode: !state.isDarkMode };
      case "SET_THEME":
        return { ...state, isDarkMode: action.payload };
      default:
        return state;
    }
  }

  const [state, dispatch] = useReducer(reducerFn, {
    isDarkMode: localStorage.getItem("theme") === "dark" || 
                (!localStorage.getItem("theme") && window.matchMedia("(prefers-color-scheme: dark)").matches)
  });

  const { isDarkMode } = state;

  const toggleTheme = () => {
    dispatch({ type: "TOGGLE_THEME" });
  };

  const setTheme = (isDark) => {
    dispatch({ type: "SET_THEME", payload: isDark });
  };

  useEffect(() => {
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
    
    // Apply theme to document
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  return (
    <themeContext.Provider
      value={{
        isDarkMode,
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </themeContext.Provider>
  );
}

export default ThemeContext; 