

// import {
//   Box,
//   Button,
//   FormControl,
//   FormLabel,
//   Input,
//   Heading,
//   Text,
//   VStack,
//   Link as ChakraLink,
//   useToast,
//   Container,
//   Modal,
//   ModalOverlay,
//   ModalContent,
//   ModalHeader,
//   ModalFooter,
//   ModalBody,
//   ModalCloseButton,
//   useDisclosure,
// } from "@chakra-ui/react";
// import {
//   Link,
//   useNavigate,
//   useLocation,
//   useEffect,
//   useState,
// } from "../../Utils/CustomUtils";
// import { useLoginContext } from "../../Context/AllContextIndex";
// import { loginHandler, forgotPasswordHandler } from "../../Services/AuthServices";

// function LoginInputs() {
//   const { dispatch } = useLoginContext();
//   const [formData, setFormData] = useState({
//     email: "",
//     password: "",
//   });
//   const [forgotEmail, setForgotEmail] = useState("");
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();
//   const location = useLocation();
//   const toast = useToast();
//   const { isOpen, onOpen, onClose } = useDisclosure();

//   // Handle input changes
//   const handleInputChange = (field, value) => {
//     setFormData(prev => ({
//       ...prev,
//       [field]: value
//     }));
//   };

//   async function submitLoginData(e) {
//     e.preventDefault();
//     setLoading(true);
    
//     try {
//       await loginHandler(formData.email, formData.password, dispatch);
      
//       // Check if there's a redirect destination from location state
//       const from = location.state?.from?.pathname || "/ProductListingPage";
//       navigate(from, { replace: true });
      
//       toast({
//         title: "Login Successful.",
//         description: "Welcome back!",
//         status: "success",
//         duration: 3000,
//         isClosable: true,
//       });
//     } catch (error) {
//       // Error handling is done in the auth service with toast notifications
//       console.error("Login failed:", error);
//     } finally {
//       setLoading(false);
//     }
//   }

//   async function handleForgotPassword(e) {
//     e.preventDefault();
//     if (!forgotEmail.trim()) {
//       toast({
//         title: "Email Required",
//         description: "Please enter your email address",
//         status: "warning",
//         duration: 3000,
//         isClosable: true,
//       });
//       return;
//     }

//     setLoading(true);
//     try {
//       await forgotPasswordHandler(forgotEmail);
//       setForgotEmail("");
//       onClose();
//     } catch (error) {
//       // Error handling is done in the auth service
//       console.error("Forgot password failed:", error);
//     } finally {
//       setLoading(false);
//     }
//   }

//   const [error, setError] = useState("");
//   const [isDisabled, setIsDisabled] = useState(true);

//   useEffect(() => {
//     if (formData.email.length > 0 && formData.password.length > 0) {
//       setError("");
//       setIsDisabled(false);
//     } else {
//       setError("All fields must be filled.");
//       setIsDisabled(true);
//     }
//   }, [formData.email, formData.password]);

//   return (
//     <>
//       <Container maxW="md" py={16} centerContent>
//         <Box
//           display="flex"
//           justifyContent="center"
//           alignItems="center"
//           h="100vh"
//           color="white"
//         >
//           <VStack
//             spacing={6}
//             p={8}
//             borderRadius="lg"
//             boxShadow="lg"
//             bg="gray.700"
//             w="sm"
//           >
//             <Heading>Log In</Heading>
//             <Text>Enter your credentials to get access to your account</Text>

//             <form onSubmit={submitLoginData} style={{ width: "100%" }}>
//               <VStack spacing={4}>
//                 <FormControl isRequired>
//                   <FormLabel>Email Address</FormLabel>
//                   <Input
//                     type="email"
//                     value={formData.email}
//                     onChange={(e) =>
//                       handleInputChange("email", e.target.value)
//                     }
//                     placeholder="Enter your email"
//                     bg="gray.700"
//                     borderColor="gray.600"
//                     _placeholder={{ color: "gray.400" }}
//                     focusBorderColor="teal.400"
//                   />
//                 </FormControl>

//                 <FormControl isRequired>
//                   <FormLabel>Password</FormLabel>
//                   <Input
//                     type="password"
//                     value={formData.password}
//                     onChange={(e) =>
//                       handleInputChange("password", e.target.value)
//                     }
//                     placeholder="Enter your password"
//                     bg="gray.700"
//                     borderColor="gray.600"
//                     _placeholder={{ color: "gray.400" }}
//                     focusBorderColor="teal.400"
//                   />
//                 </FormControl>

//                 {error && <Text color="red.400" fontSize="sm">{error}</Text>}

//                 <Button
//                   type="submit"
//                   colorScheme="teal"
//                   w="full"
//                   isLoading={loading}
//                   isDisabled={isDisabled}
//                 >
//                   Login
//                 </Button>
//               </VStack>
//             </form>

//             <VStack spacing={2}>
//               <Button
//                 variant="link"
//                 colorScheme="teal"
//                 fontSize="sm"
//                 onClick={onOpen}
//               >
//                 Forgot Password?
//               </Button>

//               <Text fontSize="sm">
//                 Don't have an account?{" "}
//                 <ChakraLink as={Link} to="/SignupPage" color="teal.300">
//                   Sign Up
//                 </ChakraLink>
//               </Text>
//             </VStack>
//           </VStack>
//         </Box>
//       </Container>

//       {/* Forgot Password Modal */}
//       <Modal isOpen={isOpen} onClose={onClose}>
//         <ModalOverlay />
//         <ModalContent bg="gray.700" color="white">
//           <ModalHeader>Reset Password</ModalHeader>
//           <ModalCloseButton />
//           <form onSubmit={handleForgotPassword}>
//             <ModalBody>
//               <Text mb={4} fontSize="sm" color="gray.300">
//                 Enter your email address and we'll send you a link to reset your password.
//               </Text>
//               <FormControl isRequired>
//                 <FormLabel>Email Address</FormLabel>
//                 <Input
//                   type="email"
//                   value={forgotEmail}
//                   onChange={(e) => setForgotEmail(e.target.value)}
//                   placeholder="Enter your email"
//                   bg="gray.600"
//                   borderColor="gray.500"
//                   _placeholder={{ color: "gray.400" }}
//                   focusBorderColor="teal.400"
//                 />
//               </FormControl>
//             </ModalBody>

//             <ModalFooter>
//               <Button variant="ghost" mr={3} onClick={onClose}>
//                 Cancel
//               </Button>
//               <Button
//                 colorScheme="teal"
//                 type="submit"
//                 isLoading={loading}
//                 isDisabled={!forgotEmail.trim()}
//               >
//                 Send Reset Link
//               </Button>
//             </ModalFooter>
//           </form>
//         </ModalContent>
//       </Modal>
//     </>
//   );
// }

// export default LoginInputs;


import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Heading,
  Text,
  VStack,
  Link as ChakraLink,
  useToast,
  Container,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Flex,
  Divider,
  useColorModeValue,
  InputGroup,
  InputLeftElement,
  Icon,
} from "@chakra-ui/react";
import {
  Link,
  useNavigate,
  useLocation,
  useEffect,
  useState,
} from "../../Utils/CustomUtils";
import { useLoginContext } from "../../Context/AllContextIndex";
import { loginHandler, forgotPasswordHandler } from "../../Services/AuthServices";
import { EmailIcon, LockIcon } from "@chakra-ui/icons";

function LoginInputs() {
  const { dispatch } = useLoginContext();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [forgotEmail, setForgotEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();

  // Color mode values for better theming
  const bgColor = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const inputBg = useColorModeValue("gray.50", "gray.700");
  const textColor = useColorModeValue("gray.600", "gray.300");

  // Handle input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  async function submitLoginData(e) {
    e.preventDefault();
    setLoading(true);
    
    try {
      await loginHandler(formData.email, formData.password, dispatch);
      
      // Check if there's a redirect destination from location state
      const from = location.state?.from?.pathname || "/ProductListingPage";
      navigate(from, { replace: true });
      
      toast({
        title: "Login Successful.",
        description: "Welcome back!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      // Error handling is done in the auth service with toast notifications
      console.error("Login failed:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(e) {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter your email address",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);
    try {
      await forgotPasswordHandler(forgotEmail);
      setForgotEmail("");
      onClose();
    } catch (error) {
      // Error handling is done in the auth service
      console.error("Forgot password failed:", error);
    } finally {
      setLoading(false);
    }
  }

  const [error, setError] = useState("");
  const [isDisabled, setIsDisabled] = useState(true);

  useEffect(() => {
    if (formData.email.length > 0 && formData.password.length > 0) {
      setError("");
      setIsDisabled(false);
    } else {
      setError("All fields must be filled.");
      setIsDisabled(true);
    }
  }, [formData.email, formData.password]);

  return (
    <>
      <Flex minH="100vh" align="center" justify="center" bg="gray.50" px={4}>
        <Container maxW="md" py={8}>
          <Box
            bg={bgColor}
            p={{ base: 6, md: 8 }}
            borderRadius="2xl"
            boxShadow="2xl"
            border="1px"
            borderColor={borderColor}
            w="full"
            maxW="md"
          >
            <VStack spacing={6} align="stretch">
              {/* Header */}
              <VStack spacing={3} textAlign="center">
                <Heading 
                  size="xl" 
                  color="gray.800"
                  fontWeight="bold"
                >
                  Welcome Back
                </Heading>
                <Text color={textColor} fontSize="sm">
                  Enter your credentials to access your account
                </Text>
              </VStack>

              <Divider />

              {/* Login Form */}
              <Box as="form" onSubmit={submitLoginData}>
                <VStack spacing={5}>
                  <FormControl isRequired>
                    <FormLabel 
                      fontSize="sm" 
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      Email Address
                    </FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <EmailIcon color="gray.400" />
                      </InputLeftElement>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          handleInputChange("email", e.target.value)
                        }
                        placeholder="Enter your email"
                        bg={inputBg}
                        border="2px"
                        borderColor="gray.200"
                        _hover={{ borderColor: "teal.300" }}
                        _focus={{ 
                          borderColor: "teal.500",
                          boxShadow: "0 0 0 1px teal.500"
                        }}
                        size="lg"
                        borderRadius="lg"
                      />
                    </InputGroup>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel 
                      fontSize="sm" 
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      Password
                    </FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <LockIcon color="gray.400" />
                      </InputLeftElement>
                      <Input
                        type="password"
                        value={formData.password}
                        onChange={(e) =>
                          handleInputChange("password", e.target.value)
                        }
                        placeholder="Enter your password"
                        bg={inputBg}
                        border="2px"
                        borderColor="gray.200"
                        _hover={{ borderColor: "teal.300" }}
                        _focus={{ 
                          borderColor: "teal.500",
                          boxShadow: "0 0 0 1px teal.500"
                        }}
                        size="lg"
                        borderRadius="lg"
                      />
                    </InputGroup>
                  </FormControl>

                  {error && (
                    <Box 
                      w="full" 
                      p={3} 
                      bg="red.50" 
                      borderRadius="md"
                      border="1px"
                      borderColor="red.200"
                    >
                      <Text color="red.600" fontSize="sm" fontWeight="medium">
                        {error}
                      </Text>
                    </Box>
                  )}

                  <Button
                    type="submit"
                    colorScheme="teal"
                    size="lg"
                    w="full"
                    isLoading={loading}
                    isDisabled={isDisabled}
                    borderRadius="lg"
                    fontWeight="semibold"
                    _hover={{ transform: "translateY(-1px)", boxShadow: "lg" }}
                    transition="all 0.2s"
                  >
                    Sign In
                  </Button>
                </VStack>
              </Box>

              <Divider />

              {/* Footer Actions */}
              <VStack spacing={4}>
                <Button
                  variant="link"
                  colorScheme="teal"
                  fontSize="sm"
                  fontWeight="semibold"
                  onClick={onOpen}
                  _hover={{ textDecoration: "none", color: "teal.600" }}
                >
                  Forgot your password?
                </Button>

                <Box textAlign="center">
                  <Text fontSize="sm" color={textColor}>
                    Don't have an account?{" "}
                    <ChakraLink 
                      as={Link} 
                      to="/SignupPage" 
                      color="teal.500"
                      fontWeight="semibold"
                      _hover={{ color: "teal.600", textDecoration: "none" }}
                    >
                      Create account
                    </ChakraLink>
                  </Text>
                </Box>
              </VStack>
            </VStack>
          </Box>
        </Container>
      </Flex>

      {/* Forgot Password Modal */}
      <Modal 
        isOpen={isOpen} 
        onClose={onClose} 
        size={{ base: "sm", md: "md" }}
        isCentered
      >
        <ModalOverlay bg="blackAlpha.600" backdropFilter="blur(4px)" />
        <ModalContent 
          bg={bgColor}
          mx={4}
          borderRadius="xl"
          boxShadow="2xl"
        >
          <ModalHeader>
            <Heading size="lg" color="gray.800">
              Reset Password
            </Heading>
          </ModalHeader>
          <ModalCloseButton />
          
          <Box as="form" onSubmit={handleForgotPassword}>
            <ModalBody pb={6}>
              <Text mb={6} fontSize="sm" color={textColor} lineHeight="tall">
                Enter your email address and we'll send you a secure link to reset your password.
              </Text>
              
              <FormControl isRequired>
                <FormLabel fontSize="sm" fontWeight="semibold" color="gray.700">
                  Email Address
                </FormLabel>
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <EmailIcon color="gray.400" />
                  </InputLeftElement>
                  <Input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your email"
                    bg={inputBg}
                    border="2px"
                    borderColor="gray.200"
                    _hover={{ borderColor: "teal.300" }}
                    _focus={{ 
                      borderColor: "teal.500",
                      boxShadow: "0 0 0 1px teal.500"
                    }}
                    size="lg"
                    borderRadius="lg"
                  />
                </InputGroup>
              </FormControl>
            </ModalBody>

            <ModalFooter gap={3}>
              <Button 
                variant="ghost" 
                onClick={onClose}
                borderRadius="lg"
              >
                Cancel
              </Button>
              <Button
                colorScheme="teal"
                type="submit"
                isLoading={loading}
                isDisabled={!forgotEmail.trim()}
                borderRadius="lg"
                fontWeight="semibold"
              >
                Send Reset Link
              </Button>
            </ModalFooter>
          </Box>
        </ModalContent>
      </Modal>
    </>
  );
}

export default LoginInputs;