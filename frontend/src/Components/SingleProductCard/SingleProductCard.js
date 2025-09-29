
import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import {
  useWishlistContext,
  useCartContext,
  useProductContext,
  useLoginContext,
} from "../../Context/AllContextIndex";
import { Rating } from "../AllComponentIndex";

import {
  Box,
  Text,
  Image,
  Button,
  IconButton,
  Heading,
  Badge,
  VStack,
  HStack,
  Textarea,
  Select as ChakraSelect,
  Card,
  Divider,
  Tooltip,
  Skeleton,
  SkeletonText,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useBreakpointValue,
  Container,
  Grid,
  GridItem,
  SimpleGrid,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  AspectRatio,
  useColorModeValue,
  Icon,
  Avatar,
  Progress,
  keyframes,
} from "@chakra-ui/react";
import {
  AiOutlineHeart,
  AiFillHeart,
  AiOutlineShoppingCart,
  AiOutlineMinus,
  AiOutlinePlus,
  AiOutlineCheckCircle,
} from "react-icons/ai";
import { FaStar, FaStarHalfAlt, FaRegStar, FaTag, FaShare, FaRuler } from "react-icons/fa";
import { MdVerified, MdLocalShipping, MdSecurity } from "react-icons/md";
import { BiSupport } from "react-icons/bi";
import { addToCartWithOptions, removeFromCart, loadUserCart } from "../../Services/CartServices";
import { addToWishlist, deleteWishList } from "../../Services/WishlistServices";
import {
  toast
} from "../../Utils/CustomUtils.js";

// Animation keyframes
const fadeInUp = keyframes`
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

function SingleProductCard() {
  const { wish, dispatch: wishDispatch } = useWishlistContext();
  const { cart, dispatch: cartDispatch } = useCartContext();
  const { dispatch: productDispatch } = useProductContext();
  const loginContext = useLoginContext();

  const navigate = useNavigate();

  // Product states
  const [singleProduct, setSingleProduct] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Selection states
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Action states
  const [addingToCart, setAddingToCart] = useState(false);
  const [updatingWishlist, setUpdatingWishlist] = useState(false);

  const user = loginContext ? loginContext.user : null;
  const { id } = useParams();
  const isMobile = useBreakpointValue({ base: true, md: false });
  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");

  const {
    _id,
    inStock,
    mainImage,
    images = [],
    title,
    rating,
    price,
    originalPrice,
    description,
    sizes,
    colors,
    category,
    brand,
    features = [],
    specifications = {},
    discount = 0,
    soldCount = 0,
    totalStock = 0,
  } = singleProduct;

  // Calculate discount percentage
  const discountPercentage = originalPrice && price
    ? Math.round(((parseFloat(originalPrice) - parseFloat(price)) / parseFloat(originalPrice)) * 100)
    : discount;

  // All product images including main image
  const allImages = [mainImage, ...images].filter(Boolean);

  // Fetch single product
  const getProductById = async (productId) => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`/api/products/${productId}`);
      if (res.data?.success && res.data.data?.product) {
        setSingleProduct(res.data.data.product);
      } else {
        setError("Product not found.");
      }
    } catch (err) {
      console.error("Error fetching product:", err);
      setError("Product not found or server error.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch reviews
  const fetchReviews = async () => {
    setReviewLoading(true);
    setReviewError("");
    try {
      const res = await axios.get(`/api/products/${id}/reviews`);
      if (res.data?.success && res.data.data?.reviews) {
        setReviews(res.data.data.reviews);
      } else {
        setReviewError("No reviews found.");
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
      setReviewError("Failed to load reviews.");
    } finally {
      setReviewLoading(false);
    }
  };

  // Initialize data on mount
  useEffect(() => {
    if (id) {
      getProductById(id);
      fetchReviews();
    }
  }, [id]);



  // Load cart data on component mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadUserCart(cartDispatch);
    }
  }, [cartDispatch]);

  // Set default size and color when product loads
  useEffect(() => {
    if (singleProduct.sizes?.length > 0 && !selectedSize) {
      setSelectedSize(singleProduct.sizes[0].size);
    }
    if (singleProduct.colors?.length > 0 && !selectedColor) {
      setSelectedColor(singleProduct.colors[0].name);
    }
  }, [singleProduct, selectedSize, selectedColor]);

  // Helper functions
  const isInCart = () => {
    return cart.some((item) =>
      (item.productId === _id || item.product?.id === _id)
    );
  };

  const isInWishlist = () => wish.some((w) => w._id === _id || w.productId === _id);

  const token = localStorage.getItem('token');


  const handleAddToCart = async () => {
    if (!token) {
      toast.error("Please login to add to cart.");
      navigate("/LoginPage");
      return;

    }

    if (!inStock) {
      toast.warning("Product is out of stock.");
      return;
    }

    setAddingToCart(true);
    try {
      await addToCartWithOptions(id, {
        quantity: quantity,
        size: selectedSize || sizes?.[0]?.size || 'M',
        color: selectedColor || colors?.[0]?.name || 'Default'
      }, cartDispatch);
    } catch (error) {
      console.error("Error adding to cart:", error);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleRemoveFromCart = async () => {
    setAddingToCart(true);
    try {
      const cartItem = cart.find(item =>
        item.productId === _id || item.product?.id === _id
      );

      if (cartItem) {
        await removeFromCart(cartItem.id, cartDispatch);
      }
    } catch (error) {
      console.error("Error removing from cart:", error);
    } finally {
      setAddingToCart(false);
    }
  };

  // Wishlist handlers
 const handleWishlistToggle = async () => {
  if (!token) {
    toast.error("Please login to add to wishlist.");
    navigate("/LoginPage");
    return;
  }
  
  setUpdatingWishlist(true);
  try {
    if (isInWishlist()) {
      await deleteWishList(singleProduct.id, wishDispatch);
      toast.success(`${title} has been removed from your wishlist.`);
    } else {
      await addToWishlist(singleProduct, wishDispatch);
      toast.success(`${title} has been added to your wishlist.`);
    }
  } catch (error) {
    console.error("Error updating wishlist:", error);
    toast.error("Failed to update wishlist. Please try again.");
  } finally {
    setUpdatingWishlist(false);
  }
};

 

const handleReviewSubmit = async (e) => {
  e.preventDefault();

  if (!localStorage.getItem("token")) {
    toast.error("Please login to submit a review."); // Changed this line
    return;
  }

  if (!reviewText.trim()) {
    toast.error("Please write a review before submitting."); // Changed this line
    return;
  }

  setSubmittingReview(true);
  try {
    const response = await axios.post(
      `/api/products/${id}/reviews`,
      {
        rating: reviewRating,
        comment: reviewText.trim(),
      },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    // Add the new review to the local state immediately
    const newReview = response.data.data?.review || {
      id: Date.now(), // temporary ID
      rating: reviewRating,
      comment: reviewText.trim(),
      user: user, // from your loginContext
      createdAt: new Date().toISOString(),
    };

    setReviews(prevReviews => [newReview, ...prevReviews]);

    // Update the product rating if the API returns updated product data
    if (response.data.data?.updatedProduct) {
      setSingleProduct(prev => ({
        ...prev,
        rating: response.data.data.updatedProduct.rating
      }));
    } else {
      // Calculate new rating locally if API doesn't return it
      const newTotalRating = (rating * reviews.length + reviewRating) / (reviews.length + 1);
      setSingleProduct(prev => ({
        ...prev,
        rating: parseFloat(newTotalRating.toFixed(1))
      }));
    }

    setReviewText("");
    setReviewRating(5);

    toast.success("Thank you for your review!"); // Changed this line
  } catch (err) {
    console.error("Error submitting review:", err);
    toast.error(err.response?.data?.error || "Failed to submit review."); // Changed this line
  } finally {
    setSubmittingReview(false);
  }
};

  // Rating breakdown component
  const RatingBreakdown = () => {
    const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      const rating = Math.floor(review.rating);
      if (ratingCounts[rating] !== undefined) {
        ratingCounts[rating]++;
      }
    });

    return (
      <VStack spacing={3} align="stretch">
        {[5, 4, 3, 2, 1].map(star => (
          <HStack key={star} spacing={3}>
            <HStack spacing={1} minW="60px">
              <Text fontSize="sm" fontWeight="semibold">{star}</Text>
              <Icon as={FaStar} color="yellow.400" boxSize={3} />
            </HStack>
            <Progress
              value={reviews.length ? (ratingCounts[star] / reviews.length) * 100 : 0}
              colorScheme="yellow"
              size="sm"
              flex="1"
              borderRadius="full"
            />
            <Text fontSize="sm" color="gray.600" minW="30px">
              {ratingCounts[star]}
            </Text>
          </HStack>
        ))}
      </VStack>
    );
  };

  // Loading skeleton
  if (loading) {
    return (
      <Box bg={bgColor} minH="100vh" py={8}>
        <Container maxW="7xl">
          <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={8}>
            <GridItem>
              <Skeleton height="600px" borderRadius="2xl" />
            </GridItem>
            <GridItem>
              <VStack spacing={4} align="stretch">
                <SkeletonText noOfLines={8} spacing={4} />
                <Skeleton height="60px" />
                <Skeleton height="60px" />
              </VStack>
            </GridItem>
          </Grid>
        </Container>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box bg={bgColor} minH="100vh" py={8}>
        <Container maxW="4xl">
          <Alert status="error" borderRadius="2xl" p={8}>
            <AlertIcon boxSize={8} />
            <Box>
              <AlertTitle fontSize="xl" mb={2}>Product Not Found!</AlertTitle>
              <AlertDescription fontSize="lg">{error}</AlertDescription>
            </Box>
          </Alert>
        </Container>
      </Box>
    );
  }

  return (
    <Box bg={bgColor} minH="100vh" py={8}>
      <Container maxW="7xl">
        {/* Breadcrumb */}
        <HStack spacing={2} mb={6} fontSize="sm" color="gray.600">
          <Text>Home</Text>
          <Text>/</Text>
          <Text>{category}</Text>
          <Text>/</Text>
          <Text color="gray.900" fontWeight="semibold">{title}</Text>
        </HStack>


        <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={8} mb={12}>
          {/* Product Images */}
          <GridItem>
            <Card bg={cardBg} borderRadius="2xl" overflow="hidden" boxShadow="xl" animation={`${fadeInUp} 0.6s ease-out`}>
              {/* Discount Badge */}
              {discountPercentage > 0 && (
                <Badge
                  position="absolute"
                  top={4}
                  left={4}
                  bg="red.500"
                  color="white"
                  px={3}
                  py={2}
                  borderRadius="full"
                  fontSize="sm"
                  fontWeight="bold"
                  zIndex={2}
                  animation={`${pulse} 2s infinite`}
                >
                  -{discountPercentage}% OFF
                </Badge>
              )}

              {/* Main Image */}
              <AspectRatio ratio={1}>
                <Image
                  src={
                    allImages[selectedImageIndex]
                      ? allImages[selectedImageIndex].startsWith("http")
                        ? allImages[selectedImageIndex]
                        : `http://localhost:5000/uploads/${allImages[selectedImageIndex]}`
                      : "/default-placeholder.png"
                  }
                  alt={title}
                  objectFit="cover"
                  transition="transform 0.3s ease"
                  _hover={{ transform: "scale(1.05)" }}
                />
              </AspectRatio>

              {/* Image Thumbnails */}
              {allImages.length > 1 && (
                <HStack p={4} spacing={2} overflowX="auto">
                  {allImages.map((img, index) => (
                    <Box
                      key={index}
                      cursor="pointer"
                      onClick={() => setSelectedImageIndex(index)}
                      border={selectedImageIndex === index ? "2px solid" : "1px solid"}
                      borderColor={selectedImageIndex === index ? "red.500" : "gray.200"}
                      borderRadius="lg"
                      overflow="hidden"
                      minW="80px"
                      h="80px"
                    >
                      <Image
                        src={
                          img.startsWith("http")
                            ? img
                            : `http://localhost:5000/uploads/${img}`
                        }
                        alt={`${title} ${index + 1}`}
                        w="100%"
                        h="100%"
                        objectFit="cover"
                      />
                    </Box>
                  ))}
                </HStack>
              )}
            </Card>
          </GridItem>

          {/* Product Details */}
          <GridItem>
            <VStack
              spacing={6}
              align="stretch"
              animation={`${fadeInUp} 0.6s ease-out 0.2s both`}
            >
              {/* Header */}
              <Box>
                {brand && (
                  <Text color="gray.600" fontSize="md" mb={2} fontWeight="semibold">
                    {brand}
                  </Text>
                )}
                <Heading size="xl" mb={4} color="gray.900" lineHeight="shorter">
                  {title}
                </Heading>

                {/* Rating and Reviews */}
                <HStack spacing={4} mb={4}>
                  <HStack spacing={2}>
                    <Rating rating={rating} />
                    <Text fontWeight="bold" fontSize="lg">
                      {rating}
                    </Text>
                  </HStack>
                  <Text color="gray.600">
                    ({reviews.length} Reviews)
                  </Text>
                  {soldCount > 0 && (
                    <Badge colorScheme="orange" fontSize="xs">
                      {soldCount} sold
                    </Badge>
                  )}
                </HStack>
              </Box>

              {/* Price Section */}
              <Card bg="gray.50" p={6} borderRadius="xl">
                <VStack spacing={4} align="stretch">
                  <HStack justify="space-between" align="center">
                    <VStack align="start" spacing={1}>
                      <HStack spacing={3}>
                        <Text fontWeight="black" fontSize="3xl" color="green.600">
                          ₹{parseInt(price).toLocaleString()}
                        </Text>
                        {originalPrice && parseFloat(originalPrice) > parseFloat(price) && (
                          <Text
                            fontSize="xl"
                            color="gray.500"
                            textDecoration="line-through"
                          >
                            ₹{parseInt(originalPrice).toLocaleString()}
                          </Text>
                        )}
                      </HStack>
                      {discountPercentage > 0 && (
                        <Text fontSize="sm" color="green.600" fontWeight="bold">
                          You save ₹{(parseFloat(originalPrice || price) - parseFloat(price)).toLocaleString()}
                        </Text>
                      )}
                    </VStack>

                    <Badge
                      colorScheme={inStock ? "green" : "red"}
                      fontSize="md"
                      px={4}
                      py={2}
                      borderRadius="full"
                    >
                      {inStock ? "In Stock" : "Out of Stock"}
                    </Badge>
                  </HStack>

                  {/* Stock Progress */}
                  {totalStock > 0 && (
                    <Box>
                      <HStack justify="space-between" mb={2}>
                        <Text fontSize="sm" color="gray.600">
                          Stock Level
                        </Text>
                        <Text fontSize="sm" fontWeight="semibold">
                          {totalStock - soldCount} left
                        </Text>
                      </HStack>
                      <Progress
                        value={((totalStock - soldCount) / totalStock) * 100}
                        colorScheme="green"
                        size="sm"
                        borderRadius="full"
                      />
                    </Box>
                  )}
                </VStack>
              </Card>

              {/* Description */}
              <Text fontSize="lg" color="gray.700" lineHeight="tall">
                {description}
              </Text>

              {/* Product Options */}
              <VStack spacing={4} align="stretch">
                {/* Size Selection */}
                {sizes && sizes.length > 0 && (
                  <Box>
                    <Text fontWeight="bold" mb={3} fontSize="lg">
                      Size: <Text as="span" color="red.500">{selectedSize}</Text>
                    </Text>
                    <SimpleGrid columns={4} spacing={2}>
                      {sizes.map((size) => (
                        <Button
                          key={size.size}
                          variant={selectedSize === size.size ? "solid" : "outline"}
                          colorScheme={selectedSize === size.size ? "red" : "gray"}
                          onClick={() => setSelectedSize(size.size)}
                          size="lg"
                          fontWeight="bold"
                        >
                          {size.size}
                        </Button>
                      ))}
                    </SimpleGrid>
                  </Box>
                )}

                {/* Color Selection */}
                {colors && colors.length > 0 && (
                  <Box>
                    <Text fontWeight="bold" mb={3} fontSize="lg">
                      Color: <Text as="span" color="red.500">{selectedColor}</Text>
                    </Text>
                    <HStack spacing={2}>
                      {colors.map((color) => (
                        <Tooltip key={color.name} label={color.name}>
                          <Box
                            w="50px"
                            h="50px"
                            bg={color.hex || color.name.toLowerCase()}
                            borderRadius="lg"
                            cursor="pointer"
                            border={selectedColor === color.name ? "3px solid" : "1px solid"}
                            borderColor={selectedColor === color.name ? "red.500" : "gray.300"}
                            onClick={() => setSelectedColor(color.name)}
                            transition="all 0.2s"
                            _hover={{ transform: "scale(1.1)" }}
                          />
                        </Tooltip>
                      ))}
                    </HStack>
                  </Box>
                )}

                {/* Quantity Selection */}
                <Box>
                  <Text fontWeight="bold" mb={3} fontSize="lg">
                    Quantity
                  </Text>
                  <HStack spacing={0} maxW="160px">
                    <IconButton
                      icon={<AiOutlineMinus />}
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      isDisabled={quantity <= 1}
                      variant="outline"
                      borderRightRadius={0}
                      size="lg"
                    />
                    <Box
                      px={6}
                      py={3}
                      border="1px solid"
                      borderColor="gray.200"
                      bg="white"
                      textAlign="center"
                      fontSize="lg"
                      fontWeight="bold"
                      minW="80px"
                    >
                      {quantity}
                    </Box>
                    <IconButton
                      icon={<AiOutlinePlus />}
                      onClick={() => setQuantity(quantity + 1)}
                      variant="outline"
                      borderLeftRadius={0}
                      size="lg"
                    />
                  </HStack>
                </Box>
              </VStack>

              {/* Action Buttons */}
              <VStack spacing={4} pt={4}>
                {/* Add to Cart Button */}
                {isInCart() ? (
                  <Button
                    colorScheme="red"
                    size="xl"
                    leftIcon={<AiOutlineShoppingCart />}
                    onClick={handleRemoveFromCart}
                    isLoading={addingToCart}
                    loadingText="Removing..."
                    w="full"
                    h="60px"
                    fontSize="lg"
                    fontWeight="bold"
                    _hover={{ transform: "translateY(-2px)", boxShadow: "xl" }}
                    transition="all 0.3s"
                  >
                    Remove from Cart
                  </Button>
                ) : (
                  <Button
                    colorScheme="red"
                    size="xl"
                    leftIcon={<AiOutlineShoppingCart />}
                    onClick={handleAddToCart}
                    isDisabled={!inStock}
                    isLoading={addingToCart}
                    loadingText="Adding..."
                    w="full"
                    h="60px"
                    fontSize="lg"
                    fontWeight="bold"
                    bg="linear-gradient(135deg, #e53e3e 0%, #c53030 100%)"
                    _hover={{
                      bg: "linear-gradient(135deg, #c53030 0%, #9c2727 100%)",
                      transform: "translateY(-2px)",
                      boxShadow: "xl"
                    }}
                    transition="all 0.3s"
                  >
                    Add to Cart
                  </Button>
                )}

                {/* Wishlist Button */}
                <Button
                  leftIcon={isInWishlist() ? <AiFillHeart /> : <AiOutlineHeart />}
                  colorScheme={isInWishlist() ? "red" : "gray"}
                  variant={isInWishlist() ? "solid" : "outline"}
                  onClick={handleWishlistToggle}
                  isLoading={updatingWishlist}
                  loadingText={isInWishlist() ? "Removing..." : "Adding..."}
                  size="lg"
                  w="full"
                  h="50px"
                  fontSize="md"
                  fontWeight="bold"
                  _hover={{ transform: "translateY(-2px)" }}
                  transition="all 0.3s"
                >
                  {isInWishlist() ? "Remove from Wishlist" : "Add to Wishlist"}
                </Button>
              </VStack>


            </VStack>
          </GridItem>
        </Grid>

        {/* Product Information Tabs */}
        <Card bg={cardBg} borderRadius="2xl" boxShadow="xl" p={0} overflow="hidden">
          <Tabs variant="enclosed" colorScheme="red">
            <TabList bg="gray.50" px={6}>
              <Tab fontWeight="bold" fontSize="lg">Reviews ({reviews.length})</Tab>
            </TabList>

            <TabPanels>
              {/* Reviews Tab */}
              <TabPanel p={8}>
                <Grid templateColumns={{ base: "1fr", lg: "1fr 2fr" }} gap={8}>
                  {/* Rating Summary */}
                  <GridItem>
                    <Card bg="gray.50" p={6} borderRadius="xl">
                      <VStack spacing={4}>
                        <VStack spacing={2}>
                          <Text fontSize="4xl" fontWeight="black" color="yellow.500">
                            {rating}
                          </Text>
                          <Rating rating={rating} size={6} />
                          <Text color="gray.600">
                            Based on {reviews.length} reviews
                          </Text>
                        </VStack>
                        <Divider />
                        <RatingBreakdown />
                      </VStack>
                    </Card>
                  </GridItem>

                  {/* Reviews List */}
                  <GridItem>
                    <VStack spacing={6} align="stretch">
                      {/* Review Form */}
                      {localStorage.getItem("token") && (
                        <Card bg="blue.50" p={6} borderRadius="xl">
                          <VStack spacing={4} align="stretch">
                            <Text fontSize="lg" fontWeight="bold">
                              Write a Review
                            </Text>
                            <Box
                              as="form"
                              onSubmit={handleReviewSubmit}
                            >
                              <VStack spacing={4} align="stretch">
                                <HStack>
                                  <Text fontWeight="semibold">Rating:</Text>
                                  <HStack spacing={1}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Icon
                                        key={star}
                                        as={FaStar}
                                        color={star <= reviewRating ? "yellow.400" : "gray.300"}
                                        cursor="pointer"
                                        onClick={() => setReviewRating(star)}
                                        boxSize={6}
                                        _hover={{ color: "yellow.500" }}
                                      />
                                    ))}
                                  </HStack>
                                </HStack>

                                <Textarea
                                  value={reviewText}
                                  onChange={(e) => setReviewText(e.target.value)}
                                  placeholder="Share your experience with this product..."
                                  rows={4}
                                  bg="white"
                                  borderColor="gray.300"
                                  _focus={{ borderColor: "red.500", boxShadow: "0 0 0 1px red.500" }}
                                  borderRadius="lg"
                                />

                                <Button
                                  type="submit"
                                  colorScheme="red"
                                  isLoading={submittingReview}
                                  loadingText="Submitting..."
                                  size="lg"
                                  fontWeight="bold"
                                  _hover={{ transform: "translateY(-2px)", boxShadow: "lg" }}
                                  transition="all 0.3s"
                                >
                                  Submit Review
                                </Button>
                              </VStack>
                            </Box>
                          </VStack>
                        </Card>
                      )}

                      {/* Reviews List */}
                      {reviewLoading ? (
                        <VStack spacing={4}>
                          {[1, 2, 3].map((i) => (
                            <Card key={i} w="full" p={6} borderRadius="xl">
                              <SkeletonText noOfLines={4} spacing="3" skeletonHeight="3" />
                            </Card>
                          ))}
                        </VStack>
                      ) : reviewError ? (
                        <Alert status="info" borderRadius="xl" bg="blue.50">
                          <AlertIcon />
                          <AlertDescription fontSize="lg">{reviewError}</AlertDescription>
                        </Alert>
                      ) : reviews.length === 0 ? (
                        <Card bg="gray.50" p={12} borderRadius="xl" textAlign="center">
                          <VStack spacing={4}>
                            <Icon as={FaStar} boxSize={12} color="gray.400" />
                            <Text fontSize="xl" fontWeight="bold" color="gray.600">
                              No reviews yet
                            </Text>
                            <Text color="gray.500">
                              Be the first to share your experience with this product!
                            </Text>
                          </VStack>
                        </Card>
                      ) : (
                        <VStack spacing={4} align="stretch">
                          {reviews.map((review) => (
                            <Card
                              key={review.id}
                              p={6}
                              borderRadius="xl"
                              bg="white"
                              border="1px solid"
                              borderColor="gray.100"
                              transition="all 0.3s"
                              _hover={{
                                borderColor: "red.200",
                                transform: "translateY(-2px)",
                                boxShadow: "lg"
                              }}
                            >
                              <VStack spacing={4} align="stretch">
                                <HStack justify="space-between">
                                  <HStack spacing={3}>
                                    <Avatar
                                      size="md"
                                      name={review.user ? `${review.user.firstName} : ${review.user.lastName}` : "Anonymous User"}
                                      bg="red.500"
                                    />
                                    <VStack align="start" spacing={1}>
                                      <Text fontWeight="bold" fontSize="lg">
                                        <Text fontWeight="bold" color="gray.800">
                                          {review.user ? (
                                            <Box as="span">{`${review.user.firstName} ${review.user.lastName}`}</Box>
                                          ) : (
                                            "Anonymous User"
                                          )}
                                        </Text>
                                      </Text>
                                      <HStack spacing={2}>
                                        <HStack spacing={1}>
                                          {[1, 2, 3, 4, 5].map((star) => (
                                            <Icon
                                              key={star}
                                              as={FaStar}
                                              color={star <= review.rating ? "yellow.400" : "gray.300"}
                                              boxSize={4}
                                            />
                                          ))}
                                        </HStack>
                                        <Badge colorScheme="green" fontSize="xs">
                                          Verified Purchase
                                        </Badge>
                                      </HStack>
                                    </VStack>
                                  </HStack>
                                  <Text fontSize="sm" color="gray.500">
                                    {new Date(review.createdAt).toLocaleDateString("en-US", {
                                      year: "numeric",
                                      month: "long",
                                      day: "numeric",
                                    })}
                                  </Text>
                                </HStack>

                                <Text color="gray.700" lineHeight="tall" fontSize="md">
                                  {review.comment}
                                </Text>
                              </VStack>
                            </Card>
                          ))}
                        </VStack>
                      )}

                      {!localStorage.getItem("token") && (
                        <Alert status="info" borderRadius="xl" bg="blue.50">
                          <AlertIcon />
                          <AlertDescription fontSize="lg">
                            Please{" "}
                            <Text as="span" fontWeight="bold" color="red.600">
                              login
                            </Text>{" "}
                            to write a review.
                          </AlertDescription>
                        </Alert>
                      )}
                    </VStack>
                  </GridItem>
                </Grid>
              </TabPanel>

            </TabPanels>
          </Tabs>
        </Card>


        {/* Custom CSS for animations */}
        <style jsx>{`
          @keyframes fadeInUp {
            from { transform: translateY(30px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
        `}</style>
      </Container>
    </Box>
  );
}

export default SingleProductCard;