


import { React, Link } from "../../Utils/CustomUtils";
import {
  Box,
  Flex,
  Heading,
  Text,
  Button,
  Image,
  Stack,
  Container,
  VStack,
  Badge,
  useBreakpointValue,
  Divider,
  HStack,
  Icon,
  Grid,
  GridItem,
  AspectRatio,
  keyframes,
} from "@chakra-ui/react";
import { StarIcon, ArrowForwardIcon } from "@chakra-ui/icons";

// Animation keyframes
const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

const slideIn = keyframes`
  from { transform: translateX(-100px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const fadeInUp = keyframes`
  from { transform: translateY(50px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

function Hero() {
  const headingSize = useBreakpointValue({ base: "3xl", md: "4xl", lg: "6xl" });
  const textSize = useBreakpointValue({ base: "md", md: "lg", lg: "xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 8, lg: 12 });
  const heroHeight = useBreakpointValue({ base: "100vh", md: "100vh" });



  return (
    <Box
      position="relative"
      minH={heroHeight}
      bg="linear-gradient(135deg, #0f0f23 0%, #1a1a2e 25%, #16213e 50%, #0f3460 100%)"
      overflow="hidden"
    >
      {/* Animated Background Elements */}
      <Box
        position="absolute"
        top="0"
        left="0"
        right="0"
        bottom="0"
        opacity="0.1"
        backgroundImage="radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)"
        backgroundSize="50px 50px"
        animation={`${float} 20s ease-in-out infinite`}
      />

      {/* Floating Geometric Shapes */}
      <Box
        position="absolute"
        top="15%"
        right="10%"
        width="100px"
        height="100px"
        borderRadius="50%"
        bg="linear-gradient(45deg, #ff6b6b, #ee5a24)"
        opacity="0.2"
        animation={`${float} 6s ease-in-out infinite`}
        filter="blur(1px)"
      />

      <Box
        position="absolute"
        top="60%"
        left="5%"
        width="60px"
        height="60px"
        borderRadius="20px"
        bg="linear-gradient(45deg, #4834d4, #686de0)"
        opacity="0.3"
        animation={`${float} 8s ease-in-out infinite reverse`}
        filter="blur(1px)"
      />

      <Box
        position="absolute"
        bottom="20%"
        right="20%"
        width="80px"
        height="80px"
        borderRadius="10px"
        bg="linear-gradient(45deg, #feca57, #ff9ff3)"
        opacity="0.2"
        animation={`${pulse} 4s ease-in-out infinite`}
        transform="rotate(45deg)"
        filter="blur(1px)"
      />

      <Container maxW="7xl" px={containerPadding} position="relative" zIndex={1}>
        <Grid
          templateColumns={{ base: "1fr", lg: "1fr 1fr" }}
          gap={8}
          minH={heroHeight}
          alignItems="center"
        >
          {/* Left Content */}
          <GridItem>
            <VStack
              align={{ base: "center", lg: "flex-start" }}
              spacing={8}
              textAlign={{ base: "center", lg: "left" }}
              animation={`${slideIn} 1s ease-out`}
            >
              {/* Top Badge */}
              <HStack spacing={4} flexWrap="wrap" justify={{ base: "center", lg: "flex-start" }}>
                <Badge
                  bg="linear-gradient(45deg, #ff6b6b, #ee5a24)"
                  color="white"
                  px={4}
                  py={2}
                  borderRadius="full"
                  fontSize="sm"
                  fontWeight="bold"
                  textTransform="uppercase"
                  letterSpacing="wider"
                  animation={`${pulse} 2s ease-in-out infinite`}
                >
                  🔥 Hot Deal Alert
                </Badge>

                <Badge
                  bg="rgba(255,255,255,0.1)"
                  color="white"
                  border="1px solid rgba(255,255,255,0.2)"
                  px={3}
                  py={2}
                  borderRadius="full"
                  fontSize="xs"
                  fontWeight="semibold"
                  backdropFilter="blur(10px)"
                >
                  Free Shipping Worldwide 🌍
                </Badge>
              </HStack>

              {/* Main Heading */}
              <VStack spacing={4} align={{ base: "center", lg: "flex-start" }}>
                <Heading
                  as="h1"
                  fontSize={headingSize}
                  fontWeight="900"
                  color="white"
                  lineHeight="shorter"
                  letterSpacing="tight"
                  textShadow="0 4px 20px rgba(0,0,0,0.3)"
                >
                  Step Into
                  <Text
                    as="span"
                    bgGradient="linear(to-r, #ff6b6b, #feca57, #ff9ff3)"
                    bgClip="text"
                    display="block"
                    animation={`${pulse} 3s ease-in-out infinite`}
                  >
                    Sneaker Paradise
                  </Text>
                </Heading>

                <Text
                  fontSize={textSize}
                  color="rgba(255,255,255,0.9)"
                  maxW={{ base: "100%", lg: "600px" }}
                  lineHeight="tall"
                  fontWeight="400"
                  textShadow="0 2px 10px rgba(0,0,0,0.3)"
                >
                  Discover the world's most coveted sneakers. From limited editions to
                  everyday classics, we've got the kicks that define your style and
                  elevate your game.
                </Text>
              </VStack>

              {/* Live Stats */}
              <HStack
                spacing={8}
                divider={<Divider orientation="vertical" h="50px" borderColor="whiteAlpha.300" />}
                flexWrap="wrap"
                justify={{ base: "center", lg: "flex-start" }}
                animation={`${fadeInUp} 1.2s ease-out`}
              >
                <VStack spacing={1}>
                  <Text fontSize="3xl" fontWeight="black" color="#ff6b6b">
                    500+
                  </Text>
                  <Text fontSize="sm" color="whiteAlpha.800" textAlign="center">
                    Premium Brands
                  </Text>
                </VStack>
                <VStack spacing={1}>
                  <Text fontSize="3xl" fontWeight="black" color="#feca57">
                    50K+
                  </Text>
                  <Text fontSize="sm" color="whiteAlpha.800" textAlign="center">
                    Happy Customers
                  </Text>
                </VStack>
                <VStack spacing={1}>
                  <HStack spacing={1}>
                    <Text fontSize="3xl" fontWeight="black" color="#48c9b0">
                      4.9
                    </Text>
                    <Icon as={StarIcon} color="#feca57" boxSize={6} />
                  </HStack>
                  <Text fontSize="sm" color="whiteAlpha.800" textAlign="center">
                    Customer Rating
                  </Text>
                </VStack>
              </HStack>

              {/* Action Buttons */}
              <Stack
                direction={{ base: "column", sm: "row" }}
                spacing={4}
                w="100%"
                maxW="500px"
                animation={`${fadeInUp} 1.4s ease-out`}
              >
                <Button
                  as={Link}
                  to="/ProductListingPage"
                  size="lg"
                  bg="linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)"
                  color="white"
                  _hover={{
                    bg: "linear-gradient(135deg, #ee5a24 0%, #c44404 100%)",
                    transform: "translateY(-3px)",
                    boxShadow: "0 15px 35px rgba(238, 90, 36, 0.4)",
                  }}
                  _active={{ transform: "translateY(0)" }}
                  transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                  borderRadius="full"
                  px={10}
                  py={6}
                  fontWeight="bold"
                  fontSize="lg"
                  rightIcon={<ArrowForwardIcon />}
                  position="relative"
                  overflow="hidden"
                  _before={{
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: "-100%",
                    width: "100%",
                    height: "100%",
                    background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)",
                    transition: "left 0.5s",
                    _hover: {
                      left: "100%",
                    }
                  }}
                >
                  Shop Collection
                </Button>

               
              </Stack>

            </VStack>
          </GridItem>

          {/* Right Content - Hero Image */}
          <GridItem>
            <Box
              position="relative"
              animation={`${fadeInUp} 1s ease-out 0.3s both`}
            >
              {/* Main Hero Image Container */}
              <Box
                position="relative"
                maxW="600px"
                mx="auto"
                transform="rotate(2deg)"
                transition="all 0.5s cubic-bezier(0.4, 0, 0.2, 1)"
                _hover={{
                  transform: "rotate(0deg) scale(1.02)",
                }}
              >
                {/* Glow Effect Behind Image */}
                <Box
                  position="absolute"
                  top="50%"
                  left="50%"
                  transform="translate(-50%, -50%)"
                  width="130%"
                  height="130%"
                  borderRadius="50%"
                  bg="radial-gradient(circle, rgba(255, 107, 107, 0.4) 0%, rgba(254, 202, 87, 0.2) 50%, transparent 70%)"
                  filter="blur(60px)"
                  animation={`${pulse} 4s ease-in-out infinite`}
                />

                {/* Main Image */}
                <AspectRatio ratio={16 / 10}>
                  <Box
                    borderRadius="3xl"
                    overflow="hidden"
                    boxShadow="0 25px 60px -12px rgba(0, 0, 0, 0.6)"
                    position="relative"
                  >
                    <Image
                      src="https://media.gq.com/photos/60d21930430ae505071c3806/16:9/w_1920,c_limit/SNEAKER_GUIDE_OPENER.jpg"
                      alt="Premium Sneakers Collection"
                      width="100%"
                      height="100%"
                      objectFit="cover"
                      filter="brightness(1.1) contrast(1.1)"
                    />

                    {/* Image Overlay */}
                    <Box
                      position="absolute"
                      top="0"
                      left="0"
                      right="0"
                      bottom="0"
                      bg="linear-gradient(45deg, rgba(255,107,107,0.1) 0%, rgba(254,202,87,0.1) 100%)"
                    />
                  </Box>
                </AspectRatio>

                {/* Floating Product Cards */}
                <Box
                  position="absolute"
                  top="15%"
                  left="-8%"
                  bg="rgba(255,255,255,0.95)"
                  backdropFilter="blur(20px)"
                  borderRadius="2xl"
                  p={4}
                  minW="160px"
                  border="1px solid rgba(255,255,255,0.2)"
                  boxShadow="0 15px 35px rgba(0,0,0,0.1)"
                  animation={`${float} 6s ease-in-out infinite`}
                >
                  <HStack spacing={3}>
                    <Box
                      w="40px"
                      h="40px"
                      borderRadius="lg"
                      bg="linear-gradient(45deg, #ff6b6b, #ee5a24)"
                    />
                    <VStack align="start" spacing={1}>
                      <Text fontSize="sm" fontWeight="bold" color="gray.800">
                        New Arrival
                      </Text>
                      <Text fontSize="xs" color="gray.600">
                        Jordan Retro
                      </Text>
                      <Text fontSize="sm" fontWeight="bold" color="green.600">
                        ₹12,999
                      </Text>
                    </VStack>
                  </HStack>
                </Box>

                <Box
                  position="absolute"
                  bottom="20%"
                  right="-5%"
                  bg="rgba(255,255,255,0.95)"
                  backdropFilter="blur(20px)"
                  borderRadius="2xl"
                  p={4}
                  border="1px solid rgba(255,255,255,0.2)"
                  boxShadow="0 15px 35px rgba(0,0,0,0.1)"
                  animation={`${float} 8s ease-in-out infinite reverse`}
                >
                  <VStack spacing={2}>
                    <Badge colorScheme="green" borderRadius="full" px={3}>
                      ✅ In Stock
                    </Badge>
                    <Text fontSize="sm" fontWeight="bold" color="gray.800" textAlign="center">
                      Fast Delivery
                    </Text>
                    <Text fontSize="xs" color="gray.600" textAlign="center">
                      Within 24 Hours
                    </Text>
                  </VStack>
                </Box>

                {/* Discount Badge */}
                <Box
                  position="absolute"
                  top="-10px"
                  right="-10px"
                  bg="linear-gradient(45deg, #ff6b6b, #ee5a24)"
                  color="white"
                  borderRadius="full"
                  w="80px"
                  h="80px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  boxShadow="0 10px 25px rgba(238, 90, 36, 0.4)"
                  animation={`${pulse} 2s ease-in-out infinite`}
                  fontSize="sm"
                  fontWeight="bold"
                  textAlign="center"
                  border="4px solid white"
                >
                  UP TO<br />70% OFF
                </Box>
              </Box>
            </Box>
          </GridItem>
        </Grid>

        {/* Bottom Scroll Indicator */}
        <Box
          position="absolute"
          bottom="30px"
          left="50%"
          transform="translateX(-50%)"
          animation={`${float} 3s ease-in-out infinite`}
        >
          <VStack spacing={2} opacity="0.7">
            <Text color="whiteAlpha.700" fontSize="xs" fontWeight="semibold">
              SCROLL TO EXPLORE
            </Text>
            <Box
              w="2px"
              h="30px"
              bg="linear-gradient(to bottom, #ff6b6b, transparent)"
              borderRadius="full"
            />
          </VStack>
        </Box>
      </Container>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes slideIn {
          from { transform: translateX(-100px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeInUp {
          from { transform: translateY(50px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </Box>
  );
}

export { Hero };