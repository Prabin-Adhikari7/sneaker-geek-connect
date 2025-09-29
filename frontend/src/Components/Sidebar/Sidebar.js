

import { useState, useEffect } from "react";
import { useFilterContext } from "../../Context/AllContextIndex";
import { Rating } from "../AllComponentIndex";
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormLabel,
  Input,
  Text,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  VStack,
  HStack,
  Badge,
  IconButton,
  Divider,
  InputGroup,
  InputLeftElement,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
  useColorModeValue,
  Switch,
  Select,
  Container,
  Heading,
  useBreakpointValue,
  Flex
} from "@chakra-ui/react";
import { SearchIcon, CloseIcon, StarIcon } from "@chakra-ui/icons";
import { useCatagoriesFilterContext } from "../../Context/AllContextIndex";

function Sidebar({ onClose }) {
  const { state, dispatch } = useFilterContext();
  const { categories } = useCatagoriesFilterContext();
  const { rating, stock, category = {}, search, priceRange } = state;
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);
  const [sortOrder, setSortOrder] = useState("lowToHigh");
  const [localPriceRange, setLocalPriceRange] = useState([
    priceRange?.min || 1000,
    priceRange?.max || 20000,
  ]);


  const containerPadding = useBreakpointValue({ base: 4, lg: 6 });
  const spacing = useBreakpointValue({ base: 3, lg: 4 });
  const bgColor = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const textColor = useColorModeValue("gray.800", "white");
  const mutedTextColor = useColorModeValue("gray.600", "gray.400");
  const inputBg = useColorModeValue("gray.50", "gray.700");
  const sectionBg = useColorModeValue("gray.50", "gray.700");
  const hoverBg = useColorModeValue("gray.100", "gray.600");
  const bgExpanded = useColorModeValue("blue.50", "blue.900");

  useEffect(() => {
    if (priceRange) {
      setLocalPriceRange([priceRange.min, priceRange.max]);
    }
  }, [priceRange]);

  useEffect(() => {
    let count = 0;
    if (search?.trim()) count++;
    if (rating > 0) count++;
    if (stock) count++;
    if (priceRange && (priceRange.min > 1000 || priceRange.max < 20000)) count++;
    Object.values(category).forEach((value) => {
      if (value) count++;
    });
    setActiveFiltersCount(count);
  }, [search, rating, stock, priceRange, category]);

  const clearStateHandler = () => {
    dispatch({ type: "CLEAR_ALL" });
    setLocalPriceRange([1000, 20000]);
    setSortOrder("lowToHigh");
  };

  const clearSearch = () => {
    dispatch({ type: "SEARCHBAR", payload: "" });
  };

  const handlePriceRangeChange = (val) => {
    setLocalPriceRange(val);
    dispatch({ type: "PRICE_RANGE", payload: { min: val[0], max: val[1] } });
  };

  const handleSortChange = (value) => {
    setSortOrder(value);
    dispatch({
      type: "SORT",
      payload: value === "lowToHigh" ? true : false,
    });
  };

  const categoryGroups = categories.map(parentCategory => ({
    title: parentCategory.title,
    icon: "📦",
    items: parentCategory.children ? parentCategory.children.map(child => ({
      key: child.id.toString(),
      label: child.title,
      categoryId: child.id
    })) : [{
      key: parentCategory.id.toString(),
      label: parentCategory.title,
      categoryId: parentCategory.id
    }]
  }));


  return (
    <Box
      height="100%"
      overflowY="auto"
      bg={bgColor}
      css={{
        "&::-webkit-scrollbar": {
          width: "6px",
        },
        "&::-webkit-scrollbar-track": {
          background: "transparent",
        },
        "&::-webkit-scrollbar-thumb": {
          background: useColorModeValue("#CBD5E0", "#4A5568"),
          borderRadius: "4px",
        },
        "&::-webkit-scrollbar-thumb:hover": {
          background: useColorModeValue("#A0AEC0", "#2D3748"),
        },
      }}
    >
      <Container maxW="full" p={containerPadding}>
        <Box mb={6} pt={2}>
          <Flex align="center" justify="space-between" mb={4}>
            <Heading size="md" color={textColor} fontWeight="semibold">
              Filters & Sort
            </Heading>
            {activeFiltersCount > 0 && (
              <Badge
                colorScheme="blue"
                variant="solid"
                borderRadius="full"
                px={3}
                py={1}
                fontSize="xs"
                fontWeight="medium"
              >
                {activeFiltersCount}
              </Badge>
            )}
          </Flex>
          {activeFiltersCount > 0 && (
            <Text fontSize="xs" color={mutedTextColor}>
              {activeFiltersCount} filter{activeFiltersCount > 1 ? "s" : ""} applied
            </Text>
          )}
        </Box>
        <VStack spacing={spacing} align="stretch">
          <Box bg={sectionBg} p={4} borderRadius="lg" border="1px solid" borderColor={borderColor}>
            <FormControl>
              <FormLabel fontSize="sm" fontWeight="semibold" color={textColor} mb={3}>
                🔍 Search Products
              </FormLabel>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <SearchIcon color={mutedTextColor} boxSize={4} />
                </InputLeftElement>
                <Input
                  placeholder="Search by name, brand, category..."
                  value={search || ""}
                  onChange={(e) => dispatch({ type: "SEARCHBAR", payload: e.target.value })}
                  borderRadius="lg"
                  bg={inputBg}
                  border="1px solid"
                  borderColor={borderColor}
                  _focus={{
                    bg: inputBg,
                    borderColor: "blue.400",
                    boxShadow: "0 0 0 2px rgba(49, 130, 206, 0.2)",
                  }}
                  _placeholder={{ color: mutedTextColor }}
                  fontSize="sm"
                />
              </InputGroup>
              {search?.trim() && (
                <Flex justify="space-between" align="center" mt={3}>
                  <Text fontSize="xs" color={mutedTextColor}>
                    Searching: "{search}"
                  </Text>
                  <IconButton
                    size="xs"
                    variant="ghost"
                    icon={<CloseIcon />}
                    onClick={clearSearch}
                    colorScheme="red"
                    borderRadius="full"
                  />
                </Flex>
              )}
            </FormControl>
          </Box>
          <Box bg={sectionBg} p={4} borderRadius="lg" border="1px solid" borderColor={borderColor}>
            <FormControl>
              <FormLabel fontSize="sm" fontWeight="semibold" color={textColor} mb={3}>
                📊 Sort Products
              </FormLabel>
              <Select
                value={sortOrder}
                onChange={(e) => handleSortChange(e.target.value)}
                borderRadius="lg"
                bg={inputBg}
                border="1px solid"
                borderColor={borderColor}
                _focus={{
                  bg: inputBg,
                  borderColor: "blue.400",
                  boxShadow: "0 0 0 2px rgba(49, 130, 206, 0.2)",
                }}
                fontSize="sm"
              >
                <option value="lowToHigh">💰 Price: Low to High</option>
                <option value="highToLow">💎 Price: High to Low</option>
              </Select>
            </FormControl>
          </Box>
          <Box bg={sectionBg} p={4} borderRadius="lg" border="1px solid" borderColor={borderColor}>
            <FormControl>
              <FormLabel fontSize="sm" fontWeight="semibold" color={textColor} mb={4}>
                💵 Price Range
              </FormLabel>
              <Box px={2} py={2}>
                <RangeSlider
                  value={localPriceRange}
                  min={1000}
                  max={20000}
                  step={500}
                  onChange={handlePriceRangeChange}
                  colorScheme="blue"
                >
                  <RangeSliderTrack bg={borderColor} h={2}>
                    <RangeSliderFilledTrack bg="blue.400" />
                  </RangeSliderTrack>
                  <RangeSliderThumb index={0} boxSize={4} bg="blue.400" />
                  <RangeSliderThumb index={1} boxSize={4} bg="blue.400" />
                </RangeSlider>
                <Flex justify="space-between" mt={3}>
                  <Badge variant="outline" colorScheme="blue" fontSize="xs" px={3} py={1}>
                    ₹{localPriceRange[0].toLocaleString()}
                  </Badge>
                  <Badge variant="outline" colorScheme="blue" fontSize="xs" px={3} py={1}>
                    ₹{localPriceRange[1].toLocaleString()}
                  </Badge>
                </Flex>
              </Box>
            </FormControl>
          </Box>
          <Box bg={sectionBg} p={4} borderRadius="lg" border="1px solid" borderColor={borderColor}>
            <FormControl>
              <FormLabel fontSize="sm" fontWeight="semibold" color={textColor} mb={3}>
                ⭐ Minimum Rating
              </FormLabel>
              <VStack align="start" spacing={3}>
                <Rating
                  rating={rating}
                  onClick={(i) => dispatch({ type: "RATING", payload: i + 1 })}
                  className="cursor-pointer"
                />
                {rating > 0 && (
                  <HStack
                    spacing={2}
                    p={2}
                    bg={sectionBg}
                    borderRadius="md"
                    w="full"
                    border="1px solid"
                    borderColor={borderColor}
                  >
                    <StarIcon color="yellow.400" boxSize={3} />
                    <Text fontSize="xs" color={textColor} flex={1}>
                      {rating} star{rating > 1 ? "s" : ""} & above
                    </Text>
                    <IconButton
                      size="xs"
                      variant="ghost"
                      icon={<CloseIcon />}
                      onClick={() => dispatch({ type: "RATING", payload: 0 })}
                      colorScheme="red"
                      borderRadius="full"
                    />
                  </HStack>
                )}
              </VStack>
            </FormControl>
          </Box>
          <Box bg={sectionBg} p={4} borderRadius="lg" border="1px solid" borderColor={borderColor}>
            <FormLabel fontSize="sm" fontWeight="semibold" color={textColor} mb={3}>
              🏷️ Categories
            </FormLabel>
            <Accordion allowMultiple defaultIndex={[0]} variant="unstyled">
              {categoryGroups.map((group, groupIndex) => {
                const activeCount = group.items.filter((item) => category[item.key]).length;
                return (
                  <AccordionItem key={group.title} border="none" mb={2}>
                    <AccordionButton
                      px={3}
                      py={3}
                      borderRadius="lg"
                      bg={bgColor}
                      _hover={{ bg: hoverBg }}
                      _expanded={{ bg: bgExpanded }}
                      border="1px solid"
                      borderColor={borderColor}
                      transition="all 0.2s ease"
                    >
                      <HStack flex="1" justify="space-between">
                        <HStack spacing={3}>
                          <Text fontSize="lg">{group.icon}</Text>
                          <Text fontSize="sm" fontWeight="medium" color={textColor}>
                            {group.title}
                          </Text>
                          {activeCount > 0 && (
                            <Badge
                              colorScheme="blue"
                              variant="solid"
                              borderRadius="full"
                              px={2}
                              py={0.5}
                              fontSize="xs"
                            >
                              {activeCount}
                            </Badge>
                          )}
                        </HStack>
                        <AccordionIcon color={mutedTextColor} />
                      </HStack>
                    </AccordionButton>
                    <AccordionPanel px={3} pb={3} pt={2}>
                      <VStack align="stretch" spacing={2}>
                        {group.items.map((item) => (
                          <Checkbox
                            key={item.key}
                            onChange={() => dispatch({
                              type: "CATEGORY_TOGGLE",
                              payload: { categoryId: item.categoryId.toString() }
                            })}
                            isChecked={category[item.categoryId.toString()]}
                            colorScheme="blue"
                            px={3}
                            py={2}
                            borderRadius="md"
                            _hover={{ bg: hoverBg }}
                            size="md"
                            fontSize="sm"
                          >
                            <Text fontSize="sm" color={textColor} fontWeight="medium">
                              {item.label}
                            </Text>
                          </Checkbox>
                        ))}
                      </VStack>
                    </AccordionPanel>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </Box>
          <Box bg={sectionBg} p={4} borderRadius="lg" border="1px solid" borderColor={borderColor}>
            <FormControl>
              <Flex justify="space-between" align="center" mb={2}>
                <VStack align="start" spacing={1}>
                  <Text fontSize="sm" fontWeight="semibold" color={textColor}>
                    📦 Availability
                  </Text>
                  <Text fontSize="xs" color={mutedTextColor}>
                    Show only in-stock items
                  </Text>
                </VStack>
                <Switch
                  isChecked={stock}
                  onChange={(e) => dispatch({ type: "STOCK", payload: e.target.checked })}
                  colorScheme="blue"
                  size="md"
                />
              </Flex>
            </FormControl>
          </Box>
          <Box pt={4}>
            <VStack spacing={3}>
              <Button
                colorScheme="red"
                variant="outline"
                onClick={clearStateHandler}
                width="full"
                size="md"
                isDisabled={activeFiltersCount === 0}
                leftIcon={<CloseIcon />}
                borderRadius="lg"
                fontWeight="medium"
                py={6}
              >
                Clear All Filters
              </Button>
              {onClose && (
                <Button
                  colorScheme="blue"
                  onClick={onClose}
                  width="full"
                  size="md"
                  borderRadius="lg"
                  fontWeight="medium"
                  py={6}
                  display={{ base: "block", lg: "none" }}
                >
                  Apply Filters
                </Button>
              )}
            </VStack>
          </Box>
        </VStack>
      </Container>
    </Box>
  );
}

export { Sidebar };