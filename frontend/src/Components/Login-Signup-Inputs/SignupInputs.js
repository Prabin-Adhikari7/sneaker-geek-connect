

// import {
//   Box,
//   Button,
//   Container,
//   FormControl,
//   FormLabel,
//   Input,
//   Stack,
//   Text,
//   useToast,
//   VStack,
//   Heading,
// } from "@chakra-ui/react";
// import { useNavigate } from "../../Utils/CustomUtils";
// import { useLoginContext } from "../../Context/AllContextIndex";
// import { signUpHandler } from "../../Services/AuthServices";
// import { useEffect, useState } from "react";

// function SignupInputs() {
//   const { dispatch } = useLoginContext();
//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     password: "",
//     phone: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();
//   const toast = useToast();

//   // Handle input changes
//   const handleInputChange = (field, value) => {
//     setFormData(prev => ({
//       ...prev,
//       [field]: value
//     }));
//   };

//   async function submitSignUpData(e) {
//     e.preventDefault();
//     setLoading(true);
    
//     try {
//       // Use signUpHandler with the required parameters
//       await signUpHandler(
//         formData.firstName + " " + formData.lastName, // name (combining first and last)
//         formData.phone, // number
//         formData.email, // email
//         formData.password // password
//       );
      
//       navigate("/LoginPage");
//       toast({
//         title: "Signup Successful.",
//         description: "You've been successfully signed up.",
//         status: "success",
//         duration: 5000,
//         isClosable: true,
//       });
//     } catch (error) {
//       // Error handling is done in the auth service with toast notifications
//       console.error("Signup failed:", error);
//       toast({
//         title: "Signup Failed.",
//         description: error.message || "Something went wrong.",
//         status: "error",
//         duration: 5000,
//         isClosable: true,
//       });
//     } finally {
//       setLoading(false);
//     }
//   }

//   const [error, setError] = useState("");
//   const [isDisabled, setIsDisabled] = useState(true);

//   // Validate all required fields
//   useEffect(() => {
//     const { firstName, lastName, email, password, phone } = formData;
//     if (
//       firstName.trim() &&
//       lastName.trim() &&
//       email.trim() &&
//       password.trim() &&
//       phone.trim()
//     ) {
//       setError("");
//       setIsDisabled(false);
//     } else {
//       setError("All fields must be filled.");
//       setIsDisabled(true);
//     }
//   }, [formData]);

//   return (
//     <Container maxW="md" py={16} centerContent>
//       <Box
//         display="flex"
//         justifyContent="center"
//         alignItems="center"
//         h="100vh"
//         color="white"
//       >
//         <VStack
//           spacing={6}
//           p={8}
//           borderRadius="lg"
//           boxShadow="lg"
//           bg="gray.700"
//           w="sm"
//         >
//           <Heading mb={6} textAlign="center" size="lg">
//             Sign Up
//           </Heading>
//           <form onSubmit={submitSignUpData}>
//             <Stack spacing={4}>
//               <FormControl isRequired>
//                 <FormLabel>First Name</FormLabel>
//                 <Input
//                   type="text"
//                   value={formData.firstName}
//                   onChange={(e) =>
//                     handleInputChange("firstName", e.target.value)
//                   }
//                   placeholder="Enter your first name"
//                   bg="gray.700"
//                   borderColor="gray.600"
//                   _placeholder={{ color: "gray.400" }}
//                   focusBorderColor="blue.400"
//                 />
//               </FormControl>

//               <FormControl isRequired>
//                 <FormLabel>Last Name</FormLabel>
//                 <Input
//                   type="text"
//                   value={formData.lastName}
//                   onChange={(e) =>
//                     handleInputChange("lastName", e.target.value)
//                   }
//                   placeholder="Enter your last name"
//                   bg="gray.700"
//                   borderColor="gray.600"
//                   _placeholder={{ color: "gray.400" }}
//                   focusBorderColor="blue.400"
//                 />
//               </FormControl>

//               <FormControl isRequired>
//                 <FormLabel>Email</FormLabel>
//                 <Input
//                   type="email"
//                   value={formData.email}
//                   onChange={(e) =>
//                     handleInputChange("email", e.target.value)
//                   }
//                   placeholder="Enter your email"
//                   bg="gray.700"
//                   borderColor="gray.600"
//                   _placeholder={{ color: "gray.400" }}
//                   focusBorderColor="blue.400"
//                 />
//               </FormControl>

//               <FormControl isRequired>
//                 <FormLabel>Password</FormLabel>
//                 <Input
//                   type="password"
//                   value={formData.password}
//                   onChange={(e) =>
//                     handleInputChange("password", e.target.value)
//                   }
//                   placeholder="Enter your password"
//                   bg="gray.700"
//                   borderColor="gray.600"
//                   _placeholder={{ color: "gray.400" }}
//                   focusBorderColor="blue.400"
//                 />
//               </FormControl>

//               <FormControl isRequired>
//                 <FormLabel>Phone</FormLabel>
//                 <Input
//                   type="tel"
//                   value={formData.phone}
//                   onChange={(e) =>
//                     handleInputChange("phone", e.target.value)
//                   }
//                   placeholder="Enter your phone number"
//                   bg="gray.700"
//                   borderColor="gray.600"
//                   _placeholder={{ color: "gray.400" }}
//                   focusBorderColor="blue.400"
//                 />
//               </FormControl>

//               {error && (
//                 <Text color="red.300" fontSize="sm">
//                   {error}
//                 </Text>
//               )}

//               <Button
//                 mt={4}
//                 colorScheme="blue"
//                 type="submit"
//                 isLoading={loading}
//                 isDisabled={isDisabled}
//               >
//                 Sign Up
//               </Button>
//             </Stack>
//           </form>
//           <Text mt={4} textAlign="center">
//             Already have an account?{" "}
//             <Button
//               variant="link"
//               colorScheme="blue"
//               onClick={() => navigate("/LoginPage")}
//             >
//               Login
//             </Button>
//           </Text>
//         </VStack>
//       </Box>
//     </Container>
//   );
// }

// export default SignupInputs;


import {
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  Input,
  Stack,
  Text,
  useToast,
  VStack,
  Heading,
  Flex,
  Divider,
  useColorModeValue,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
} from "@chakra-ui/react";
import { useNavigate } from "../../Utils/CustomUtils";
import { useLoginContext } from "../../Context/AllContextIndex";
import { signUpHandler } from "../../Services/AuthServices";
import { useEffect, useState } from "react";
import { EmailIcon, LockIcon, PhoneIcon } from "@chakra-ui/icons";
import { FaUser } from "react-icons/fa";

function SignupInputs() {
  const { dispatch } = useLoginContext();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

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

  async function submitSignUpData(e) {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Use signUpHandler with the required parameters
      await signUpHandler(
        formData.firstName + " " + formData.lastName, // name (combining first and last)
        formData.phone, // number
        formData.email, // email
        formData.password // password
      );
      
      navigate("/LoginPage");
      toast({
        title: "Account Created Successfully!",
        description: "Welcome! You can now sign in to your account.",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
    } catch (error) {
      // Error handling is done in the auth service with toast notifications
      console.error("Signup failed:", error);
      toast({
        title: "Registration Failed",
        description: error.message || "Something went wrong. Please try again.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  }

  const [error, setError] = useState("");
  const [isDisabled, setIsDisabled] = useState(true);

  // Validate all required fields
  useEffect(() => {
    const { firstName, lastName, email, password, phone } = formData;
    if (
      firstName.trim() &&
      lastName.trim() &&
      email.trim() &&
      password.trim() &&
      phone.trim()
    ) {
      setError("");
      setIsDisabled(false);
    } else {
      setError("All fields must be filled.");
      setIsDisabled(true);
    }
  }, [formData]);

  return (
    <Flex minH="100vh" align="center" justify="center" bg="gray.50" px={4} py={8}>
      <Container maxW="lg">
        <Box
          bg={bgColor}
          p={{ base: 6, md: 8 }}
          borderRadius="2xl"
          boxShadow="2xl"
          border="1px"
          borderColor={borderColor}
          w="full"
          maxW="lg"
        >
          <VStack spacing={6} align="stretch">
            {/* Header */}
            <VStack spacing={3} textAlign="center">
              <Heading 
                size="xl" 
                color="gray.800"
                fontWeight="bold"
              >
                Create Account
              </Heading>
              <Text color={textColor} fontSize="sm">
                Join us today and start your journey
              </Text>
            </VStack>

            <Divider />

            {/* Signup Form */}
            <Box as="form" onSubmit={submitSignUpData}>
              <VStack spacing={5}>
                {/* Name Fields */}
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="full">
                  <FormControl isRequired>
                    <FormLabel 
                      fontSize="sm" 
                      fontWeight="semibold"
                      color="gray.700"
                    >
                      First Name
                    </FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <Box as={FaUser} color="gray.400" />
                      </InputLeftElement>
                      <Input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) =>
                          handleInputChange("firstName", e.target.value)
                        }
                        placeholder="First name"
                        bg={inputBg}
                        border="2px"
                        borderColor="gray.200"
                        _hover={{ borderColor: "blue.300" }}
                        _focus={{ 
                          borderColor: "blue.500",
                          boxShadow: "0 0 0 1px blue.500"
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
                      Last Name
                    </FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none">
                        <Box as={FaUser} color="gray.400" />
                      </InputLeftElement>
                      <Input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) =>
                          handleInputChange("lastName", e.target.value)
                        }
                        placeholder="Last name"
                        bg={inputBg}
                        border="2px"
                        borderColor="gray.200"
                        _hover={{ borderColor: "blue.300" }}
                        _focus={{ 
                          borderColor: "blue.500",
                          boxShadow: "0 0 0 1px blue.500"
                        }}
                        size="lg"
                        borderRadius="lg"
                      />
                    </InputGroup>
                  </FormControl>
                </SimpleGrid>

                {/* Email Field */}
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
                      _hover={{ borderColor: "blue.300" }}
                      _focus={{ 
                        borderColor: "blue.500",
                        boxShadow: "0 0 0 1px blue.500"
                      }}
                      size="lg"
                      borderRadius="lg"
                    />
                  </InputGroup>
                </FormControl>

                {/* Phone Field */}
                <FormControl isRequired>
                  <FormLabel 
                    fontSize="sm" 
                    fontWeight="semibold"
                    color="gray.700"
                  >
                    Phone Number
                  </FormLabel>
                  <InputGroup>
                    <InputLeftElement pointerEvents="none">
                      <PhoneIcon color="gray.400" />
                    </InputLeftElement>
                    <Input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        handleInputChange("phone", e.target.value)
                      }
                      placeholder="Enter your phone number"
                      bg={inputBg}
                      border="2px"
                      borderColor="gray.200"
                      _hover={{ borderColor: "blue.300" }}
                      _focus={{ 
                        borderColor: "blue.500",
                        boxShadow: "0 0 0 1px blue.500"
                      }}
                      size="lg"
                      borderRadius="lg"
                    />
                  </InputGroup>
                </FormControl>

                {/* Password Field */}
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
                      placeholder="Create a strong password"
                      bg={inputBg}
                      border="2px"
                      borderColor="gray.200"
                      _hover={{ borderColor: "blue.300" }}
                      _focus={{ 
                        borderColor: "blue.500",
                        boxShadow: "0 0 0 1px blue.500"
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
                  colorScheme="blue"
                  size="lg"
                  w="full"
                  isLoading={loading}
                  isDisabled={isDisabled}
                  borderRadius="lg"
                  fontWeight="semibold"
                  _hover={{ transform: "translateY(-1px)", boxShadow: "lg" }}
                  transition="all 0.2s"
                >
                  Create Account
                </Button>
              </VStack>
            </Box>

            <Divider />

            {/* Footer */}
            <Box textAlign="center">
              <Text fontSize="sm" color={textColor}>
                Already have an account?{" "}
                <Button
                  variant="link"
                  colorScheme="blue"
                  fontWeight="semibold"
                  onClick={() => navigate("/LoginPage")}
                  _hover={{ textDecoration: "none", color: "blue.600" }}
                >
                  Sign in here
                </Button>
              </Text>
            </Box>
          </VStack>
        </Box>
      </Container>
    </Flex>
  );
}

export default SignupInputs;