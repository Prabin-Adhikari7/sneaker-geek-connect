// import {
//   Box,
//   Container,
//   Flex,
//   Text,
//   Link,
//   Icon,
//   VStack,
//   Image,
// } from "@chakra-ui/react";
// import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";
// import logo from "../../image/SS.png";
// import React from "react";

// function Footer() {
//   return (
//     <Box
//       bg="gray.900"
//       color="gray.400"
//       py={6}
//       w="100%"
//       minH={"6rem"}
//       borderTop="1px solid"
//       borderColor="gray.700"
//       boxShadow="0 -4px 6px -1px rgba(0, 0, 0, 0.1)"
//     >
//       <Container maxW="container.xl">
//         <Flex
//           direction={{ base: "column", sm: "row" }}
//           justify="space-between"
//           align="center"
//           gap={4}
//         >
//           <Flex align="center" mb={{ base: 4, sm: 0 }}>
//             <Image 
//               src={logo} 
//               alt="Sneaker-Connect Logo" 
//               boxSize="45px" 
//               mr={3}
//               borderRadius="md"
//               objectFit="cover"
//               fallbackSrc="/default-avatar.png"
//             />
//             <Text fontSize="xl" fontWeight="bold" color="white">
//               Sneaker-Connect
//             </Text>
//           </Flex>

//           <Text fontSize="sm" textAlign="center">
//             © 2025 Sneaker-Connect —
//             <Link
//               href="https://www.linkedin.com/in/prabinadhikari2058/"
//               ml={1}
//               isExternal
//               color="blue.400"
//               _hover={{ color: "blue.300", textDecoration: "underline" }}
//             >
//               @PrabinAd
//             </Link>
//           </Text>

//           <Flex mt={{ base: 4, sm: 0 }} spacing={4} gap={4}>
//             <Link 
//               href="https://www.facebook.com/prabinLN/" 
//               isExternal
//               _hover={{ transform: "scale(1.1)", color: "blue.400" }}
//               transition="all 0.2s"
//             >
//               <Icon as={FaFacebook} w={5} h={5} />
//             </Link>
//             <Link 
//               href="https://www.facebook.com/prabinLN/" 
//               isExternal
//               _hover={{ transform: "scale(1.1)", color: "blue.400" }}
//               transition="all 0.2s"
//             >
//               <Icon as={FaTwitter} w={5} h={5} />
//             </Link>
//             <Link 
//               href="https://www.instagram.com/_prabin_ad/?fbclid=IwY2xjawLGU5lleHRuA2FlbQIxMABicmlkETA4bVRuZ3NCODRraHd5OTJIAR4TTFtUI2z9rhuA74D3l6jOF6fiB6Ec1-9XucRUCGrPsItT1nB0rf3oPta8aw_aem_NWc0tp2vDmzXTN2LxJlBlg#" 
//               isExternal
//               _hover={{ transform: "scale(1.1)", color: "pink.400" }}
//               transition="all 0.2s"
//             >
//               <Icon as={FaInstagram} w={5} h={5} />
//             </Link>
//             <Link
//               href="https://www.linkedin.com/in/prabinadhikari2058/"
//               isExternal
//               _hover={{ transform: "scale(1.1)", color: "blue.500" }}
//               transition="all 0.2s"
//             >
//               <Icon as={FaLinkedin} w={5} h={5} />
//             </Link>
//           </Flex>
//         </Flex>
//       </Container>
//     </Box>
//   );
// }

// export { Footer };


import {
  Box,
  Container,
  Flex,
  Text,
  Link,
  Icon,
  Image,
  HStack,
} from "@chakra-ui/react";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";
import logo from "../../image/SS.png";
import React from "react";

function Footer() {
  return (
    <Box
      bg="gray.900"
      color="gray.300"
      py={{ base: 8, md: 10 }}
      w="100%"
      borderTop="1px solid"
      borderColor="gray.700"
      boxShadow="0 -2px 8px rgba(0, 0, 0, 0.15)"
    >
      <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
        <Flex
          direction={{ base: "column", md: "row" }}
          justify="space-between"
          align="center"
          gap={{ base: 6, md: 4 }}
        >
          <Flex align="center" gap={3}>
            <Image
              src={logo}
              alt="Sneaker-Connect Logo"
              boxSize={{ base: "40px", md: "48px" }}
              borderRadius="lg"
              objectFit="cover"
              fallbackSrc="/default-avatar.png"
              transition="transform 0.3s ease"
              _hover={{ transform: "scale(1.05)" }}
            />
            <Text
              fontSize={{ base: "lg", md: "xl" }}
              fontWeight="semibold"
              color="white"
              letterSpacing="tight"
            >
              Sneaker-Connect
            </Text>
          </Flex>

          <Text
            fontSize={{ base: "xs", md: "sm" }}
            textAlign={{ base: "center", md: "left" }}
            color="gray.400"
          >
            © {new Date().getFullYear()} Sneaker-Connect —
            <Link
              href="https://www.linkedin.com/in/prabinadhikari2058/"
              isExternal
              color="blue.300"
              ml={1}
              fontWeight="medium"
              _hover={{ color: "blue.200", textDecoration: "underline" }}
              transition="color 0.2s ease"
            >
              @PrabinAd
            </Link>
          </Text>

          <HStack spacing={{ base: 3, md: 4 }}>
            {[
              { href: "https://www.facebook.com/prabinLN/", icon: FaFacebook, color: "blue.400" },
              { href: "https://www.twitter.com/", icon: FaTwitter, color: "blue.300" },
              {
                href: "https://www.instagram.com/_prabin_ad/?fbclid=IwY2xjawLGU5lleHRuA2FlbQIxMABicmlkETA4bVRuZ3NCODRraHd5OTJIAR4TTFtUI2z9rhuA74D3l6jOF6fiB6Ec1-9XucRUCGrPsItT1nB0rf3oPta8aw_aem_NWc0tp2vDmzXTN2LxJlBlg#",
                icon: FaInstagram,
                color: "pink.400",
              },
              { href: "https://www.linkedin.com/in/prabinadhikari2058/", icon: FaLinkedin, color: "blue.500" },
            ].map(({ href, icon, color }, index) => (
              <Link
                key={index}
                href={href}
                isExternal
                _hover={{ transform: "scale(1.15)", color }}
                transition="all 0.3s ease"
              >
                <Icon as={icon} boxSize={{ base: 5, md: 6 }} />
              </Link>
            ))}
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
}

export { Footer };