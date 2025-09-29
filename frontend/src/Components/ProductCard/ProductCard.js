


import React, { useEffect } from "react";
import {
  Box,
  Image,
  Badge,
  Button,
  Text,
  Flex,
  Stack,
  Icon,
} from "@chakra-ui/react";
import {
  AiOutlineStar,
  AiOutlineShoppingCart,
  AiFillHeart,
  AiOutlineHeart,
} from "react-icons/ai";
import { Link } from "react-router-dom";
import {
  useWishlistContext,
  useCartContext,
  useProductContext,
} from "../../Context/AllContextIndex";
import {
  addToCart,
  removeFromCart,
  loadUserCart,
} from "../../Services/CartServices";
import {
  addToWishlist,
  deleteWishList,
  loadUserWishlist,
} from "../../Services/WishlistServices";
import { toast } from "../../Utils/CustomUtils";

function ProductCard({ productCardData, isWish = false }) {
  // Handle both _id and id formats
  const productData = productCardData.product || productCardData;
  const productId = productData._id || productData.id;
  const { mainImage, title, price, rating, inStock } = productData;

  const { wish, dispatch: wishlistDispatch } = useWishlistContext();
  const { cart, dispatch: cartDispatch } = useCartContext();
  const { dispatch: productDispatch } = useProductContext();

  const token = localStorage.getItem("token");


  // Load cart and wishlist data when component mounts or token changes
  useEffect(() => {
    if (token) {
      loadUserCart(cartDispatch);
      loadUserWishlist(wishlistDispatch);
    }
  }, [token, cartDispatch, wishlistDispatch]);

  // Check if product is in cart - handle both _id and id formats
  const isInCart = cart.some((prod) => {
    const cartProductId = prod._id || prod.id;
    return cartProductId === productId;
  });


  // Check if product is in wishlist
  const isInWishlist = wish.some((wishItem) => {
    return wishItem.productId === productId ||
      wishItem._id === productId ||
      wishItem.id === productId;
  });

  const handleAddToCart = async () => {
    if (!token) {
      toast.error("Please login first to add items to cart");
      return;
    }

    try {
      await addToCart(productData, cartDispatch);
      await loadUserCart(cartDispatch); // Refresh cart data
      toast.success("Product added to cart!");
    } catch (error) {
      toast.error("Failed to add product to cart");
      console.error("Add to cart error:", error);
    }
  };

  const handleRemoveFromCart = async () => {
    if (!token) {
      toast.error("Please login first");
      return;
    }

    try {
      await removeFromCart(productId, cartDispatch);
      await loadUserCart(cartDispatch); // Refresh cart data
      toast.success("Product removed from cart!");
    } catch (error) {
      toast.error("Failed to remove product from cart");
      console.error("Remove from cart error:", error);
    }
  };

  const handleAddToWishlist = async () => {
    if (!token) {
      toast.error("Please login first to add items to wishlist");
      return;
    }

    try {
      await addToWishlist(productData, wishlistDispatch);
      await loadUserWishlist(wishlistDispatch); // Refresh wishlist data
      toast.success("Product added to wishlist!");
    } catch (error) {
      toast.error("Failed to add product to wishlist");
      console.error("Add to wishlist error:", error);
    }
  };

  const handleRemoveFromWishlist = async () => {
    if (!token) {
      toast.error("Please login first");
      return;
    }

    try {
      await deleteWishList(productId, wishlistDispatch);
      await loadUserWishlist(wishlistDispatch); // Refresh wishlist data
      toast.success("Product removed from wishlist!");
    } catch (error) {
      toast.error("Failed to remove product from wishlist");
      console.error("Remove from wishlist error:", error);
    }
  };

  return (
    <Box
      maxW="sm"
      height="22rem"
      borderWidth="1px"
      borderRadius="lg"
      overflow="hidden"
      boxShadow="md"
      p={2}
      color="white"
      m={2}
      cursor="pointer"
      display="flex"
      flexDirection="column"
      justifyContent="space-around"
      bg="gray.800"
      transition="transform 0.2s"
      _hover={{ transform: "scale(1.05)" }}
    >
      <Image
        src={
          mainImage && mainImage.startsWith("http")
            ? mainImage
            : `http://localhost:5000/uploads/${mainImage}`
        }
        alt={title}
        borderRadius="md"
        height="120px"
        objectFit="cover"
      />

      <Box p="4">
        <Flex justify="space-between" align="baseline">
          <Badge
            borderRadius="full"
            px="2"
            colorScheme={inStock ? "green" : "red"}
          >
            {inStock ? "In Stock" : "Out of Stock"}
          </Badge>
        </Flex>

        <Link to={`/Productdetails/${productId}`}>
          <Text mt="2" fontWeight="bold" fontSize="lg">
            {title}
          </Text>
        </Link>

        <Flex mt="2" align="center" justify="space-between">
          <Text fontSize="lg" fontWeight="semibold">
            ₹{price ?? 0}
          </Text>
          <Flex align="center">
            <Icon as={AiOutlineStar} color="yellow.400" />
            <Text ml="1" fontSize="sm">
              {rating ?? 0}
            </Text>
          </Flex>
        </Flex>

        <Stack mt="4" spacing={3}>
          {/* Cart Button */}
          {isInCart ? (
            <Button
              colorScheme="red"
              onClick={handleRemoveFromCart}
              leftIcon={<AiOutlineShoppingCart />}
              size="sm"
              variant="solid"
            >
              Remove from Cart
            </Button>
          ) : (
            <Button
              colorScheme="teal"
              onClick={handleAddToCart}
              leftIcon={<AiOutlineShoppingCart />}
              size="sm"
              variant="solid"
            >
              Add to Cart
            </Button>
          )}

          {/* Wishlist Button */}
          {isWish || isInWishlist ? (
            <Button
              colorScheme="red"
              onClick={handleRemoveFromWishlist}
              leftIcon={<AiFillHeart />}
              size="sm"
              variant="solid"
            >
              Remove from Wishlist
            </Button>
          ) : (
            <Button
              colorScheme="white"
              onClick={handleAddToWishlist}
              leftIcon={<AiOutlineHeart />}
              size="sm"
              variant="outline"
            >
              Add to Wishlist
            </Button>
          )}


        </Stack>
      </Box>
    </Box>
  );
}

export default ProductCard;