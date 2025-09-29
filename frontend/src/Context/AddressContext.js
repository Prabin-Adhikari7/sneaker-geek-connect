import {
  React,
  createContext,
  useContext,
  useReducer,
  useEffect
} from "../Utils/CustomUtils";
import { loadUserAddresses } from "../Services/AddressServices";

const addressContext = createContext();
export const useAddressContext = () => useContext(addressContext);

function AddressContextReducer({ children }) {
  function reducerFn(state, action) {
    switch (action.type) {
      case "SET_ADDRESSES":
        return { ...state, addresses: action.payload };
      case "ADD_ADDRESS":
        return { ...state, addresses: [...state.addresses, action.payload] };
      case "UPDATE_ADDRESS":
        return {
          ...state,
          addresses: state.addresses.map((addr) =>
            addr.id === action.payload.id ? action.payload : addr
          ),
        };
      case "SET_USER_PROFILE":
        return { ...state, userProfile: action.payload };
      case "SET_FULLNAME":
        return { ...state, fullName: action.payload };
      case "SET_PHONE":
        return { ...state, phone: action.payload };
      case "SET_EMAIL":
        return { ...state, email: action.payload };
      case "SET_PINCODE":
        return { ...state, pincode: action.payload };
      case "SET_ADDRESS":
        return { ...state, address: action.payload };
      default:
        return state;
    }
  }

  const [state, dispatch] = useReducer(reducerFn, {
    addresses: [],
    userProfile: null,
    fullName: "",
    phone: "",
    email: "",
    pincode: "",
    address: "",
  });

  const { addresses, userProfile, fullName, phone, email, pincode, address } = state;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadUserAddresses(dispatch);
    }
  }, []);

  useEffect(() => {
    if (state.addresses.length > 0) {
      localStorage.setItem('userAddresses', JSON.stringify(state.addresses));
    }
  }, [state.addresses]);

  return (
    <addressContext.Provider
      value={{
        state,
        dispatch,
        addresses,
        userProfile,
        fullName,
        phone,
        email,
        pincode,
        address,
      }}
    >
      {children}
    </addressContext.Provider>
  );
}

export default AddressContextReducer;