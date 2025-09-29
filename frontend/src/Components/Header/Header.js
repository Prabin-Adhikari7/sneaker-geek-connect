// import { React, Link, useState } from "../../Utils/CustomUtils";
// import {
//   useCartContext,
//   useFilterContext,
//   useWishlistContext,
//   useThemeContext,
//   useNotificationContext
// } from "../../Context/AllContextIndex";
// import {
//   Box,
//   Flex,
//   HStack,
//   IconButton,
//   Button,
//   Input,
//   InputGroup,
//   InputRightElement,
//   useDisclosure,
//   Icon,
//   Text,
//   Badge,
//   VStack,
//   InputLeftElement,
//   useToast,
//   Tooltip,
//   Popover,
//   PopoverTrigger,
//   PopoverContent,
//   PopoverBody,
//   List,
//   ListItem,
//   Menu,
//   MenuButton,
//   MenuList,
//   MenuItem,
//   MenuDivider,
// } from "@chakra-ui/react";
// import {
//   FiSearch,
//   FiShoppingCart,
//   FiHeart,
//   FiUser,
//   FiLogIn,
//   FiMenu,
//   FiX,
//   FiTrendingUp,
//   FiMapPin,
//   FiSettings,
//   FiLogOut,
//   FiBell,
//   FiSun,
//   FiMoon,
//   FiCompass,
//   FiGift,
// } from "react-icons/fi";
// import Notifications from "../Others/Notifications";
// import { AiFillSchedule } from "react-icons/ai";
// import { Link as RouterLink } from 'react-router-dom';
// import SecondHandProductListingPage from "../../Pages/secondhandPage";
// import { useLoginContext } from "../../Context/AllContextIndex";

// function Header() {
//   const { isOpen, onOpen, onClose } = useDisclosure();
//   const { cart } = useCartContext();
//   const { wish } = useWishlistContext();
//   const { dispatch } = useFilterContext();
//   const { isDarkMode, toggleTheme } = useThemeContext();
//   const token = window.localStorage.getItem("token");
//   const toast = useToast();
//   const [searchValue, setSearchValue] = useState("");
//   const [isSearchFocused, setIsSearchFocused] = useState(false);
//   const { loginData } = useLoginContext();

//   const { notificationState } = useNotificationContext();
//   const { unreadCount, notifications } = notificationState;



//   const isAdmin = loginData?.role === "admin";


//   // Popular search suggestions
//   const searchSuggestions = [
//     "Nike Air Max",
//     "Adidas Ultraboost",
//     "Running Shoes",
//     "Basketball Shoes",
//     "Formal Shoes",
//     "Sneakers",
//     "Sports Shoes"
//   ];

//   const handleSearchChange = (e) => {
//     const value = e.target.value;
//     setSearchValue(value);
//     dispatch({ type: "SEARCHBAR", payload: value });

//     // Show toast for search feedback
//     if (value.length > 2) {
//       toast({
//         title: "Searching...",
//         description: `Found products matching "${value}"`,
//         status: "info",
//         duration: 2000,
//         isClosable: true,
//         position: "top-right",
//       });
//     }
//   };

//   const handleSearchSuggestion = (suggestion) => {
//     setSearchValue(suggestion);
//     dispatch({ type: "SEARCHBAR", payload: suggestion });
//     setIsSearchFocused(false);

//     toast({
//       title: "Search Applied",
//       description: `Searching for "${suggestion}"`,
//       status: "success",
//       duration: 2000,
//       isClosable: true,
//       position: "top-right",
//     });
//   };

//   const clearSearch = () => {
//     setSearchValue("");
//     dispatch({ type: "SEARCHBAR", payload: "" });
//     setIsSearchFocused(false);
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     localStorage.removeItem("user");
//     toast({
//       title: "Logged out successfully",
//       status: "success",
//       duration: 2000,
//       isClosable: true,
//     });
//     window.location.reload();
//   };

//   return (
//     <Box
//       bg={isDarkMode ? "gray.800" : "white"}
//       px={4}
//       shadow="lg"
//       position="fixed"
//       top="0"
//       w="100%"
//       zIndex="10"
//       borderBottom="2px solid"
//       borderColor={isDarkMode ? "gray.600" : "gray.200"}
//       transition="all 0.3s ease"
//     >
//       <Flex h={16} alignItems="center" justifyContent="space-between">
//         <IconButton
//           size="md"
//           icon={isOpen ? <FiX /> : <FiMenu />}
//           aria-label="Open Menu"
//           display={{ md: "none" }}
//           onClick={isOpen ? onClose : onOpen}
//           colorScheme="gray"
//           variant="ghost"
//         />
//         <HStack spacing={8} alignItems="center">
//           <Link to="/">
//             <Text
//               fontSize="lg"
//               fontWeight="bold"
//               color={isDarkMode ? "white" : "gray.800"}
//               _hover={{ color: isDarkMode ? "blue.300" : "blue.600" }}
//               transition="color 0.3s ease"
//             >
//               Sneaker-Connect
//             </Text>
//           </Link>
//           <HStack as="nav" spacing={4} display={{ base: "none", md: "flex" }}>
//             <Box position="relative" w="400px">
//               <InputGroup>
//                 <InputLeftElement pointerEvents="none">
//                   <Icon as={FiSearch} color="gray.400" />
//                 </InputLeftElement>
//                 <Input
//                   placeholder="Search for sneakers, brands, categories..."
//                   bg="white"
//                   value={searchValue}
//                   onChange={handleSearchChange}
//                   onFocus={() => setIsSearchFocused(true)}
//                   onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
//                   borderRadius="full"
//                   _focus={{
//                     boxShadow: "0 0 0 1px #3182ce",
//                     borderColor: "blue.500",
//                   }}
//                   _hover={{
//                     bg: "gray.50",
//                   }}
//                 />
//                 <InputRightElement>
//                   {searchValue && (
//                     <Tooltip label="Clear search">
//                       <IconButton
//                         size="sm"
//                         icon={<FiX />}
//                         variant="ghost"
//                         onClick={clearSearch}
//                         aria-label="Clear search"
//                       />
//                     </Tooltip>
//                   )}
//                 </InputRightElement>
//               </InputGroup>

//               {/* Search Suggestions */}
//               {isSearchFocused && searchValue.length > 0 && (
//                 <Box
//                   position="absolute"
//                   top="100%"
//                   left="0"
//                   right="0"
//                   bg="white"
//                   borderRadius="md"
//                   boxShadow="lg"
//                   border="1px solid"
//                   borderColor="gray.200"
//                   zIndex="20"
//                   mt={1}
//                 >
//                   <List spacing={0}>
//                     {searchSuggestions
//                       .filter(suggestion =>
//                         suggestion.toLowerCase().includes(searchValue.toLowerCase())
//                       )
//                       .slice(0, 5)
//                       .map((suggestion, index) => (
//                         <ListItem
//                           key={index}
//                           px={4}
//                           py={2}
//                           cursor="pointer"
//                           _hover={{ bg: "gray.100" }}
//                           onClick={() => handleSearchSuggestion(suggestion)}
//                           borderBottom="1px solid"
//                           borderColor="gray.100"
//                         >
//                           <Flex align="center">
//                             <Icon as={FiTrendingUp} color="blue.500" mr={2} />
//                             <Text fontSize="sm">{suggestion}</Text>
//                           </Flex>
//                         </ListItem>
//                       ))}
//                   </List>
//                 </Box>
//               )}
//             </Box>
//             <Button as={RouterLink} to="/forum" colorScheme="blue" variant="ghost">
//               Sneaker Forum
//             </Button>
//           </HStack>
//         </HStack>
//         <Flex alignItems="center">
//           <HStack spacing={4}>
//             {/* Explore/Products Icon */}


//             <Box as={RouterLink} to="/ProductListingPage">
//               <Tooltip label="Explore Products">
//                 <Icon
//                   as={FiCompass}
//                   color={isDarkMode ? "white" : "gray.700"}
//                   boxSize={6}
//                   _hover={{ color: "blue.500" }}
//                   transition="color 0.3s ease"
//                   cursor="pointer"
//                 />
//               </Tooltip>
//             </Box>

//             {/* Wishlist Icon */}



//             <Box as={RouterLink} to="/WishlistPage">
//               <Tooltip label="Wishlist">
//                 <Flex position="relative">
//                   <Icon
//                     as={FiHeart}
//                     color={isDarkMode ? "white" : "gray.700"}
//                     boxSize={6}
//                     _hover={{ color: "pink.500" }}
//                     transition="color 0.3s ease"
//                     cursor="pointer"
//                   />
//                   {wish.length > 0 && (
//                     <Badge
//                       position="absolute"
//                       top="-1"
//                       right="-2"
//                       bg="red.500"
//                       rounded="full"
//                       px={2}
//                       fontSize="xs"
//                       color="white"
//                       animation="pulse 2s infinite"
//                     >
//                       {wish.length}
//                     </Badge>
//                   )}
//                 </Flex>
//               </Tooltip>
//             </Box>

//             {/* Cart Icon */}

//             <Box as={RouterLink} to="/CartPage">
//               <Tooltip label="Shopping Cart">
//                 <Flex position="relative">
//                   <Icon
//                     as={FiShoppingCart}
//                     color={isDarkMode ? "white" : "gray.700"}
//                     boxSize={6}
//                     _hover={{ color: "green.500" }}
//                     transition="color 0.3s ease"
//                     cursor="pointer"
//                   />
//                   {cart.length > 0 && (
//                     <Badge
//                       position="absolute"
//                       top="-1"
//                       right="-2"
//                       bg="red.500"
//                       rounded="full"
//                       px={2}
//                       fontSize="xs"
//                       color="white"
//                       animation="pulse 2s infinite"
//                     >
//                       {cart.length}
//                     </Badge>
//                   )}
//                 </Flex>
//               </Tooltip>
//             </Box>
//             {/* // News and Notifications Icon */}


//             <Box as={RouterLink} to="/forum">
//               <Tooltip label="Explore Products">
//                 <Icon
//                   as={FiTrendingUp}
//                   color={isDarkMode ? "white" : "gray.700"}
//                   boxSize={6}
//                   _hover={{ color: "blue.500" }}
//                   transition="color 0.3s ease"
//                   cursor="pointer"
//                 />
//               </Tooltip>
//             </Box>

//             {/* Notifications Icon */}
//             <Popover placement="bottom-end">
//               <PopoverTrigger>
//                 <Box position="relative">
//                   <Tooltip label="Notifications & News">
//                     <Icon
//                       as={FiBell}
//                       color={isDarkMode ? "white" : "gray.700"}
//                       boxSize={6}
//                       _hover={{ color: "orange.500" }}
//                       transition="color 0.3s ease"
//                       cursor="pointer"
//                     />
//                   </Tooltip>
                  

//                   {notifications && notifications.length > 0 && (
//                     <Badge
//                       position="absolute"
//                       top="-1"
//                       right="-2"
//                       bg={unreadCount > 0 ? "orange.500" : "gray.500"}
//                       rounded="full"
//                       px={1.5}
//                       fontSize="xs"
//                       color="white"
//                       animation={unreadCount > 0 ? "pulse 2s infinite" : "none"}
//                     >
//                       {unreadCount > 0 ? `${unreadCount}/${notifications.length}` : notifications.length}
//                     </Badge>
//                   )}
//                 </Box>
//               </PopoverTrigger>
//               <PopoverContent w="350px" p={0}>
//                 <PopoverBody p={0}>
//                   <Notifications />
//                 </PopoverBody>
//               </PopoverContent>
//             </Popover>

//             {/* Theme Toggle Icon */}
//             <Tooltip label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}>
//               <Icon
//                 as={isDarkMode ? FiSun : FiMoon}
//                 color={isDarkMode ? "white" : "gray.700"}
//                 boxSize={6}
//                 _hover={{ color: isDarkMode ? "yellow.400" : "purple.500" }}
//                 transition="color 0.3s ease"
//                 cursor="pointer"
//                 onClick={toggleTheme}
//               />
//             </Tooltip>


//             {/* Login/User Icon */}
//             {!token ? (
//               <Menu>
//                 <MenuButton
//                   as={IconButton}
//                   icon={<Icon as={FiUser} color={isDarkMode ? "white" : "gray.700"} boxSize={6} />}
//                   variant="ghost"
//                   _hover={{ color: "blue.500" }}
//                   aria-label="Login/Signup menu"
//                 />
//                 <MenuList>
//                   <MenuItem icon={<Icon as={FiLogIn} />} as={Link} to="/LoginPage">
//                     Login
//                   </MenuItem>
//                   <MenuItem icon={<Icon as={FiUser} />} as={Link} to="/SignupPage">
//                     Sign Up
//                   </MenuItem>
//                 </MenuList>
//               </Menu>
//             ) : (
//               <Menu>
//                 <MenuButton
//                   as={IconButton}
//                   icon={<Icon as={FiUser} color={isDarkMode ? "white" : "gray.700"} boxSize={6} />}
//                   variant="ghost"
//                   _hover={{ color: "blue.500" }}
//                   aria-label="Account menu"
//                 />
//                 <MenuList>
//                   <MenuItem icon={<Icon as={FiSettings} />} as={Link} to="/AccountPage">
//                     My Account
//                   </MenuItem>
//                   {isAdmin &&
//                     <MenuItem icon={<Icon as={AiFillSchedule} />} as={Link} to="/Admin">
//                       Admin Dashboard
//                     </MenuItem>
//                   }
//                   <MenuItem icon={<Icon as={AiFillSchedule} />} as={Link} to="/forum">
//                     Join sneaker Forum
//                   </MenuItem>

//                   <MenuItem icon={<Icon as={AiFillSchedule} />} as={Link} to="/secondhand">
//                     Second Hand Sneakers sale
//                   </MenuItem>
//                   <MenuDivider />
//                   <MenuItem icon={<Icon as={FiLogOut} />} onClick={handleLogout}>
//                     Logout
//                   </MenuItem>
//                 </MenuList>
//               </Menu>
//             )}
//           </HStack>
//         </Flex>
//       </Flex>

//       {isOpen ? (
//         <Box
//           pb={4}
//           display={{ md: "none" }}
//           bg={isDarkMode ? "gray.800" : "white"}
//           borderTop="1px solid"
//           borderColor={isDarkMode ? "gray.600" : "gray.200"}
//         >
//           <VStack as="nav" spacing={4} pt={4}>
//             <Box w="100%" position="relative">
//               <InputGroup>
//                 <InputLeftElement pointerEvents="none">
//                   <Icon as={FiSearch} color="gray.400" />
//                 </InputLeftElement>
//                 <Input
//                   placeholder="Search for sneakers..."
//                   bg={isDarkMode ? "gray.700" : "white"}
//                   color={isDarkMode ? "white" : "gray.800"}
//                   value={searchValue}
//                   onChange={handleSearchChange}
//                   borderRadius="full"
//                   _focus={{
//                     boxShadow: "0 0 0 1px #3182ce",
//                     borderColor: "blue.500",
//                   }}
//                 />
//                 {searchValue && (
//                   <InputRightElement>
//                     <IconButton
//                       size="sm"
//                       icon={<FiX />}
//                       variant="ghost"
//                       onClick={clearSearch}
//                       aria-label="Clear search"
//                     />
//                   </InputRightElement>
//                 )}
//               </InputGroup>
//             </Box>

//             {/* Mobile Menu Items */}
//             <HStack spacing={4} w="100%" justify="center">
//               <Link to="/ProductListingPage">
//                 <Button
//                   variant="ghost"
//                   color={isDarkMode ? "white" : "gray.700"}
//                   _hover={{ color: "blue.500" }}
//                   leftIcon={<Icon as={FiCompass} />}
//                 >
//                   Explore
//                 </Button>
//               </Link>
//               <Link to="/WishlistPage">
//                 <Button
//                   variant="ghost"
//                   color={isDarkMode ? "white" : "gray.700"}
//                   _hover={{ color: "pink.500" }}
//                   leftIcon={<Icon as={FiHeart} />}
//                 >
//                   Wishlist
//                 </Button>
//               </Link>
//               <Link to="/CartPage">
//                 <Button
//                   variant="ghost"
//                   color={isDarkMode ? "white" : "gray.700"}
//                   _hover={{ color: "green.500" }}
//                   leftIcon={<Icon as={FiShoppingCart} />}
//                 >
//                   Cart
//                 </Button>
//               </Link>
//             </HStack>

//             {/* Theme Toggle for Mobile */}
//             <Button
//               variant="ghost"
//               color={isDarkMode ? "white" : "gray.700"}
//               _hover={{ color: isDarkMode ? "yellow.400" : "purple.500" }}
//               leftIcon={<Icon as={isDarkMode ? FiSun : FiMoon} />}
//               onClick={toggleTheme}
//             >
//               {isDarkMode ? "Light Mode" : "Dark Mode"}
//             </Button>

//             {/* Donate for Mobile */}
//             <Button
//               variant="ghost"
//               color={isDarkMode ? "white" : "gray.700"}
//               _hover={{ color: "green.500" }}
//               leftIcon={<Icon as={FiGift} />}
//               onClick={() => {
//                 // For mobile, we'll show a simplified version or redirect
//                 toast({
//                   title: "Donate Feature",
//                   description: "Please use the desktop version for full donation options",
//                   status: "info",
//                   duration: 3000,
//                   isClosable: true,
//                 });
//               }}
//             >
//               Donate
//             </Button>

//             {/* Auth Section */}
//             {!token ? (
//               <VStack spacing={2} w="100%">
//                 <Link to="/LoginPage" w="100%">
//                   <Button
//                     variant="ghost"
//                     color={isDarkMode ? "white" : "gray.700"}
//                     _hover={{ color: "blue.500" }}
//                     leftIcon={<Icon as={FiLogIn} />}
//                     w="100%"
//                   >
//                     Login
//                   </Button>
//                 </Link>
//                 <Link to="/SignupPage" w="100%">
//                   <Button
//                     variant="ghost"
//                     color={isDarkMode ? "white" : "gray.700"}
//                     _hover={{ color: "blue.500" }}
//                     leftIcon={<Icon as={FiUser} />}
//                     w="100%"
//                   >
//                     Sign Up
//                   </Button>
//                 </Link>
//               </VStack>
//             ) : (
//               <VStack spacing={2} w="100%">
//                 <Link to="/AccountPage" w="100%">
//                   <Button
//                     variant="ghost"
//                     color={isDarkMode ? "white" : "gray.700"}
//                     _hover={{ color: "blue.500" }}
//                     leftIcon={<Icon as={FiSettings} />}
//                     w="100%"
//                   >
//                     My Account
//                   </Button>
//                 </Link>
//                 <Link to="/AddressManagement" w="100%">
//                   <Button
//                     variant="ghost"
//                     color={isDarkMode ? "white" : "gray.700"}
//                     _hover={{ color: "blue.500" }}
//                     leftIcon={<Icon as={FiMapPin} />}
//                     w="100%"
//                   >
//                     Address Management
//                   </Button>
//                 </Link>
//                 <Button
//                   variant="ghost"
//                   color={isDarkMode ? "white" : "gray.700"}
//                   _hover={{ color: "red.500" }}
//                   onClick={handleLogout}
//                   leftIcon={<Icon as={FiLogOut} />}
//                   w="100%"
//                 >
//                   Logout
//                 </Button>
//               </VStack>
//             )}
//           </VStack>
//         </Box>
//       ) : null}
//     </Box>
//   );
// }

// export default Header;


import { React, useState } from "../../Utils/CustomUtils";
import {
  useCartContext,
  useFilterContext,
  useWishlistContext,
  useThemeContext,
  useNotificationContext,
  useLoginContext,
} from "../../Context/AllContextIndex";
import {
  Box,
  Flex,
  HStack,
  IconButton,
  Button,
  Input,
  InputGroup,
  InputRightElement,
  useDisclosure,
  Icon,
  Text,
  Badge,
  VStack,
  InputLeftElement,
  useToast,
  Tooltip,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverBody,
  List,
  ListItem,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
} from "@chakra-ui/react";
import {
  FiSearch,
  FiShoppingCart,
  FiHeart,
  FiUser,
  FiLogIn,
  FiMenu,
  FiX,
  FiTrendingUp,
  FiMapPin,
  FiSettings,
  FiLogOut,
  FiBell,
  FiSun,
  FiMoon,
  FiCompass,
  FiGift,
} from "react-icons/fi";
import { AiFillSchedule } from "react-icons/ai";
import { Link as RouterLink } from "react-router-dom";
import Notifications from "../Others/Notifications";

function Header() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { cart } = useCartContext();
  const { wish } = useWishlistContext();
  const { dispatch } = useFilterContext();
  const { isDarkMode, toggleTheme } = useThemeContext();
  const { notificationState } = useNotificationContext();
  const { unreadCount, notifications } = notificationState;
  const { loginData } = useLoginContext();
  const token = window.localStorage.getItem("token");
  const toast = useToast();
  const [searchValue, setSearchValue] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const isAdmin = loginData?.role === "admin";

  const searchSuggestions = [
    "Nike Air Max",
    "Adidas Ultraboost",
    "Running Shoes",
    "Basketball Shoes",
    "Formal Shoes",
    "Sneakers",
    "Sports Shoes",
  ];

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchValue(value);
    dispatch({ type: "SEARCHBAR", payload: value });
    if (value.length > 2) {
      toast({
        title: "Searching...",
        description: `Found products matching "${value}"`,
        status: "info",
        duration: 2000,
        isClosable: true,
        position: "top-right",
      });
    }
  };

  const handleSearchSuggestion = (suggestion) => {
    setSearchValue(suggestion);
    dispatch({ type: "SEARCHBAR", payload: suggestion });
    setIsSearchFocused(false);
    toast({
      title: "Search Applied",
      description: `Searching for "${suggestion}"`,
      status: "success",
      duration: 2000,
      isClosable: true,
      position: "top-right",
    });
  };

  const clearSearch = () => {
    setSearchValue("");
    dispatch({ type: "SEARCHBAR", payload: "" });
    setIsSearchFocused(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast({
      title: "Logged out successfully",
      status: "success",
      duration: 2000,
      isClosable: true,
    });
    window.location.reload();
  };

  return (
    <Box
      bg={isDarkMode ? "gray.800" : "white"}
      px={{ base: 4, md: 6 }}
      py={2}
      shadow="md"
      position="fixed"
      top="0"
      w="100%"
      zIndex="1000"
      borderBottom="1px solid"
      borderColor={isDarkMode ? "gray.600" : "gray.200"}
      transition="all 0.3s ease"
    >
      <Flex h={{ base: 16, md: 20 }} alignItems="center" justifyContent="space-between" gap={4}>
        <IconButton
          size="md"
          icon={isOpen ? <FiX /> : <FiMenu />}
          aria-label="Toggle Menu"
          display={{ md: "none" }}
          onClick={isOpen ? onClose : onOpen}
          colorScheme="gray"
          variant="ghost"
          borderRadius="full"
        />
        <HStack spacing={{ base: 4, md: 8 }} alignItems="center">
          <RouterLink to="/">
            <Text
              fontSize={{ base: "lg", md: "xl" }}
              fontWeight="bold"
              color={isDarkMode ? "white" : "gray.800"}
              _hover={{ color: isDarkMode ? "blue.300" : "blue.600" }}
              transition="color 0.3s ease"
            >
              Sneaker-Connect
            </Text>
          </RouterLink>
          <HStack as="nav" spacing={4} display={{ base: "none", md: "flex" }}>
            <Box position="relative" w={{ base: "full", md: "400px" }}>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <Icon as={FiSearch} color="gray.400" boxSize={5} />
                </InputLeftElement>
                <Input
                  placeholder="Search sneakers, brands, or categories..."
                  bg={isDarkMode ? "gray.700" : "white"}
                  value={searchValue}
                  onChange={handleSearchChange}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                  borderRadius="full"
                  border="1px solid"
                  borderColor={isDarkMode ? "gray.600" : "gray.200"}
                  _focus={{
                    borderColor: "blue.500",
                    boxShadow: "0 0 0 2px rgba(49, 130, 206, 0.2)",
                  }}
                  _hover={{ bg: isDarkMode ? "gray.600" : "gray.50" }}
                  fontSize="sm"
                />
                {searchValue && (
                  <InputRightElement>
                    <Tooltip label="Clear search" hasArrow>
                      <IconButton
                        size="sm"
                        icon={<FiX />}
                        variant="ghost"
                        onClick={clearSearch}
                        aria-label="Clear search"
                        borderRadius="full"
                      />
                    </Tooltip>
                  </InputRightElement>
                )}
              </InputGroup>
              {isSearchFocused && searchValue.length > 0 && (
                <Box
                  position="absolute"
                  top="100%"
                  left="0"
                  right="0"
                  bg={isDarkMode ? "gray.700" : "white"}
                  borderRadius="lg"
                  boxShadow="lg"
                  border="1px solid"
                  borderColor={isDarkMode ? "gray.600" : "gray.200"}
                  zIndex="20"
                  mt={2}
                  maxH="200px"
                  overflowY="auto"
                >
                  <List spacing={0}>
                    {searchSuggestions
                      .filter((suggestion) =>
                        suggestion.toLowerCase().includes(searchValue.toLowerCase())
                      )
                      .slice(0, 5)
                      .map((suggestion, index) => (
                        <ListItem
                          key={index}
                          px={4}
                          py={2}
                          cursor="pointer"
                          _hover={{ bg: isDarkMode ? "gray.600" : "gray.100" }}
                          onClick={() => handleSearchSuggestion(suggestion)}
                        >
                          <Flex align="center" gap={2}>
                            <Icon as={FiTrendingUp} color="blue.500" boxSize={4} />
                            <Text fontSize="sm" color={isDarkMode ? "white" : "gray.700"}>
                              {suggestion}
                            </Text>
                          </Flex>
                        </ListItem>
                      ))}
                  </List>
                </Box>
              )}
            </Box>
            <Button
              as={RouterLink}
              to="/forum"
              colorScheme="blue"
              variant="ghost"
              fontSize="sm"
              fontWeight="medium"
              borderRadius="full"
              px={4}
            >
              Sneaker Forum
            </Button>
          </HStack>
        </HStack>
        <HStack spacing={{ base: 2, md: 4 }} alignItems="center">
          <Tooltip label="Explore Products" hasArrow>
            <Box as={RouterLink} to="/ProductListingPage">
              <Icon
                as={FiCompass}
                color={isDarkMode ? "white" : "gray.700"}
                boxSize={6}
                _hover={{ color: "blue.500" }}
                transition="color 0.3s ease"
                cursor="pointer"
              />
            </Box>
          </Tooltip>
          <Tooltip label="Wishlist" hasArrow>
            <Box as={RouterLink} to="/WishlistPage">
              <Flex position="relative">
                <Icon
                  as={FiHeart}
                  color={isDarkMode ? "white" : "gray.700"}
                  boxSize={6}
                  _hover={{ color: "pink.500" }}
                  transition="color 0.3s ease"
                  cursor="pointer"
                />
                {wish.length > 0 && (
                  <Badge
                    position="absolute"
                    top="-2px"
                    right="-2px"
                    bg="red.500"
                    rounded="full"
                    px={1.5}
                    py={0.5}
                    fontSize="xs"
                    color="white"
                  >
                    {wish.length}
                  </Badge>
                )}
              </Flex>
            </Box>
          </Tooltip>
          <Tooltip label="Shopping Cart" hasArrow>
            <Box as={RouterLink} to="/CartPage">
              <Flex position="relative">
                <Icon
                  as={FiShoppingCart}
                  color={isDarkMode ? "white" : "gray.700"}
                  boxSize={6}
                  _hover={{ color: "green.500" }}
                  transition="color 0.3s ease"
                  cursor="pointer"
                />
                {cart.length > 0 && (
                  <Badge
                    position="absolute"
                    top="-2px"
                    right="-2px"
                    bg="red.500"
                    rounded="full"
                    px={1.5}
                    py={0.5}
                    fontSize="xs"
                    color="white"
                  >
                    {cart.length}
                  </Badge>
                )}
              </Flex>
            </Box>
          </Tooltip>
          <Tooltip label="Notifications & News" hasArrow>
            <Popover placement="bottom-end">
              <PopoverTrigger>
                <Box position="relative">
                  <Icon
                    as={FiBell}
                    color={isDarkMode ? "white" : "gray.700"}
                    boxSize={6}
                    _hover={{ color: "orange.500" }}
                    transition="color 0.3s ease"
                    cursor="pointer"
                  />
                  {notifications?.length > 0 && (
                    <Badge
                      position="absolute"
                      top="-2px"
                      right="-2px"
                      bg={unreadCount > 0 ? "orange.500" : "gray.500"}
                      rounded="full"
                      px={1.5}
                      py={0.5}
                      fontSize="xs"
                      color="white"
                    >
                      {unreadCount > 0 ? `${unreadCount}/${notifications.length}` : notifications.length}
                    </Badge>
                  )}
                </Box>
              </PopoverTrigger>
              <PopoverContent w={{ base: "90vw", md: "350px" }} p={0} borderRadius="lg">
                <PopoverBody p={0}>
                  <Notifications />
                </PopoverBody>
              </PopoverContent>
            </Popover>
          </Tooltip>
          <Tooltip
            label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            hasArrow
          >
            <IconButton
              icon={<Icon as={isDarkMode ? FiSun : FiMoon} boxSize={6} />}
              variant="ghost"
              color={isDarkMode ? "white" : "gray.700"}
              _hover={{ color: isDarkMode ? "yellow.400" : "purple.500" }}
              onClick={toggleTheme}
              borderRadius="full"
              aria-label="Toggle theme"
            />
          </Tooltip>
          <Menu>
            <MenuButton
              as={IconButton}
              icon={<Icon as={FiUser} boxSize={6} />}
              variant="ghost"
              color={isDarkMode ? "white" : "gray.700"}
              _hover={{ color: "blue.500" }}
              borderRadius="full"
              aria-label="Account menu"
            />
            <MenuList borderRadius="lg" shadow="lg" p={2}>
              {!token ? (
                <>
                  <MenuItem
                    as={RouterLink}
                    to="/LoginPage"
                    icon={<Icon as={FiLogIn} />}
                    fontSize="sm"
                    borderRadius="md"
                    _hover={{ bg: isDarkMode ? "gray.600" : "gray.100" }}
                  >
                    Login
                  </MenuItem>
                  <MenuItem
                    as={RouterLink}
                    to="/SignupPage"
                    icon={<Icon as={FiUser} />}
                    fontSize="sm"
                    borderRadius="md"
                    _hover={{ bg: isDarkMode ? "gray.600" : "gray.100" }}
                  >
                    Sign Up
                  </MenuItem>
                </>
              ) : (
                <>
                  <MenuItem
                    as={RouterLink}
                    to="/AccountPage"
                    icon={<Icon as={FiSettings} />}
                    fontSize="sm"
                    borderRadius="md"
                    _hover={{ bg: isDarkMode ? "gray.600" : "gray.100" }}
                  >
                    My Account
                  </MenuItem>
                  {isAdmin && (
                    <MenuItem
                      as={RouterLink}
                      to="/Admin"
                      icon={<Icon as={AiFillSchedule} />}
                      fontSize="sm"
                      borderRadius="md"
                      _hover={{ bg: isDarkMode ? "gray.600" : "gray.100" }}
                    >
                      Admin Dashboard
                    </MenuItem>
                  )}
                  <MenuItem
                    as={RouterLink}
                    to="/forum"
                    icon={<Icon as={AiFillSchedule} />}
                    fontSize="sm"
                    borderRadius="md"
                    _hover={{ bg: isDarkMode ? "gray.600" : "gray.100" }}
                  >
                    Join Sneaker Forum
                  </MenuItem>
                  <MenuItem
                    as={RouterLink}
                    to="/secondhand"
                    icon={<Icon as={AiFillSchedule} />}
                    fontSize="sm"
                    borderRadius="md"
                    _hover={{ bg: isDarkMode ? "gray.600" : "gray.100" }}
                  >
                    Second Hand Sneakers
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem
                    icon={<Icon as={FiLogOut} />}
                    onClick={handleLogout}
                    fontSize="sm"
                    borderRadius="md"
                    _hover={{ bg: isDarkMode ? "gray.600" : "gray.100" }}
                  >
                    Logout
                  </MenuItem>
                </>
              )}
            </MenuList>
          </Menu>
        </HStack>
      </Flex>
      {isOpen && (
        <Box
          pb={4}
          display={{ md: "none" }}
          bg={isDarkMode ? "gray.800" : "white"}
          borderTop="1px solid"
          borderColor={isDarkMode ? "gray.600" : "gray.200"}
          mt={2}
        >
          <VStack as="nav" spacing={3} p={4}>
            <Box w="100%">
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <Icon as={FiSearch} color="gray.400" boxSize={5} />
                </InputLeftElement>
                <Input
                  placeholder="Search sneakers..."
                  bg={isDarkMode ? "gray.700" : "white"}
                  color={isDarkMode ? "white" : "gray.800"}
                  value={searchValue}
                  onChange={handleSearchChange}
                  borderRadius="full"
                  border="1px solid"
                  borderColor={isDarkMode ? "gray.600" : "gray.200"}
                  _focus={{
                    borderColor: "blue.500",
                    boxShadow: "0 0 0 2px rgba(49, 130, 206, 0.2)",
                  }}
                  fontSize="sm"
                />
                {searchValue && (
                  <InputRightElement>
                    <IconButton
                      size="sm"
                      icon={<FiX />}
                      variant="ghost"
                      onClick={clearSearch}
                      aria-label="Clear search"
                      borderRadius="full"
                    />
                  </InputRightElement>
                )}
              </InputGroup>
            </Box>
            <HStack spacing={4} w="100%" justify="center">
              <Button
                as={RouterLink}
                to="/ProductListingPage"
                variant="ghost"
                color={isDarkMode ? "white" : "gray.700"}
                _hover={{ color: "blue.500" }}
                leftIcon={<Icon as={FiCompass} />}
                fontSize="sm"
                w="full"
                justifyContent="flex-start"
              >
                Explore
              </Button>
              <Button
                as={RouterLink}
                to="/WishlistPage"
                variant="ghost"
                color={isDarkMode ? "white" : "gray.700"}
                _hover={{ color: "pink.500" }}
                leftIcon={<Icon as={FiHeart} />}
                fontSize="sm"
                w="full"
                justifyContent="flex-start"
              >
                Wishlist
              </Button>
              <Button
                as={RouterLink}
                to="/CartPage"
                variant="ghost"
                color={isDarkMode ? "white" : "gray.700"}
                _hover={{ color: "green.500" }}
                leftIcon={<Icon as={FiShoppingCart} />}
                fontSize="sm"
                w="full"
                justifyContent="flex-start"
              >
                Cart
              </Button>
            </HStack>
            <Button
              variant="ghost"
              color={isDarkMode ? "white" : "gray.700"}
              _hover={{ color: isDarkMode ? "yellow.400" : "purple.500" }}
              leftIcon={<Icon as={isDarkMode ? FiSun : FiMoon} />}
              onClick={toggleTheme}
              fontSize="sm"
              w="full"
              justifyContent="flex-start"
            >
              {isDarkMode ? "Light Mode" : "Dark Mode"}
            </Button>
            <Button
              variant="ghost"
              color={isDarkMode ? "white" : "gray.700"}
              _hover={{ color: "green.500" }}
              leftIcon={<Icon as={FiGift} />}
              fontSize="sm"
              w="full"
              justifyContent="flex-start"
              onClick={() => {
                toast({
                  title: "Donate Feature",
                  description: "Please use the desktop version for full donation options",
                  status: "info",
                  duration: 3000,
                  isClosable: true,
                });
              }}
            >
              Donate
            </Button>
            {!token ? (
              <VStack spacing={2} w="100%">
                <Button
                  as={RouterLink}
                  to="/LoginPage"
                  variant="ghost"
                  color={isDarkMode ? "white" : "gray.700"}
                  _hover={{ color: "blue.500" }}
                  leftIcon={<Icon as={FiLogIn} />}
                  fontSize="sm"
                  w="full"
                  justifyContent="flex-start"
                >
                  Login
                </Button>
                <Button
                  as={RouterLink}
                  to="/SignupPage"
                  variant="ghost"
                  color={isDarkMode ? "white" : "gray.700"}
                  _hover={{ color: "blue.500" }}
                  leftIcon={<Icon as={FiUser} />}
                  fontSize="sm"
                  w="full"
                  justifyContent="flex-start"
                >
                  Sign Up
                </Button>
              </VStack>
            ) : (
              <VStack spacing={2} w="100%">
                <Button
                  as={RouterLink}
                  to="/AccountPage"
                  variant="ghost"
                  color={isDarkMode ? "white" : "gray.700"}
                  _hover={{ color: "blue.500" }}
                  leftIcon={<Icon as={FiSettings} />}
                  fontSize="sm"
                  w="full"
                  justifyContent="flex-start"
                >
                  My Account
                </Button>
                <Button
                  as={RouterLink}
                  to="/AddressManagement"
                  variant="ghost"
                  color={isDarkMode ? "white" : "gray.700"}
                  _hover={{ color: "blue.500" }}
                  leftIcon={<Icon as={FiMapPin} />}
                  fontSize="sm"
                  w="full"
                  justifyContent="flex-start"
                >
                  Address Management
                </Button>
                <Button
                  variant="ghost"
                  color={isDarkMode ? "white" : "gray.700"}
                  _hover={{ color: "red.500" }}
                  leftIcon={<Icon as={FiLogOut} />}
                  onClick={handleLogout}
                  fontSize="sm"
                  w="full"
                  justifyContent="flex-start"
                >
                  Logout
                </Button>
              </VStack>
            )}
          </VStack>
        </Box>
      )}
    </Box>
  );
}

export default Header;