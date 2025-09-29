import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Image,
  Badge,
  IconButton,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  NumberInput,
  NumberInputField,
  Switch,
  VStack,
  HStack,
  Text,
  useToast,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  Flex,
  Spacer
} from '@chakra-ui/react';
import { FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';
import {
  getAdminProducts,
} from '../../Services/AdminServices';

import {
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../Services/ProductListingServices';

import { getAllCategories, transformCategoriesForSelect } from '../../Services/CategoriesService';

function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleteProductId, setDeleteProductId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelRef = React.useRef();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    originalPrice: '',
    discount: 0,
    categoryId: '',
    brand: '',
    manufacturedBy: '',
    mainImage: '',
    images: [],
    colors: [],
    sizes: [],
    totalStock: 0,
    features: [],
    specifications: {},
    tags: [],
    isFeatured: false,
    isNewArrival: false,
    isOnSale: false
  });

  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    const loadCategories = async () => {
      const categoryData = await getAllCategories(null);
      setCategories(categoryData);
      const options = transformCategoriesForSelect(categoryData);
      setCategoryOptions(options);
    };
    loadCategories();
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    loadProducts();
  }, [currentPage]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getAdminProducts(currentPage, 20);
      setProducts(data.data.products);
      setTotalPages(data.data.pagination.totalPages);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const dummyDispatch = () => { };
  const handleSubmit = async () => {
    try {

      const productData = {};

      Object.entries(formData).forEach(([key, value]) => {
        if (["colors", "sizes", "tags", "features", "specifications"].includes(key)) {
          productData[key] = value;
        } else if (["isFeatured", "isNewArrival", "isOnSale"].includes(key)) {
          // Convert boolean strings to actual booleans
          productData[key] = value === true || value === "true";
        } else if (["price", "originalPrice", "discount", "totalStock"].includes(key)) {
          // Convert numeric strings to numbers
          productData[key] = parseFloat(value) || 0;
        } else {
          productData[key] = value;
        }
      });

      if (imageFile) {
        productData.mainImage = imageFile;
      }

      console.log('Product data being sent:', productData);

      if (selectedProduct) {
        await updateProduct(selectedProduct.id, productData, dummyDispatch); // dispatch is null since you're not using global state
      } else {
        await createProduct(productData, dummyDispatch); // dispatch is null
      }
      await loadProducts();
      onClose();
      resetForm();
      setImageFile(null);
    } catch (error) {
      console.error('Failed to save product:', error);
    }
  };


  const handleEdit = (product) => {
    setSelectedProduct(product);
    setFormData({
      title: product.title || '',
      description: product.description || '',
      price: product.price || '',
      originalPrice: product.originalPrice || '',
      discount: product.discount || 0,
      categoryId: product.categoryId || '',
      brand: product.brand || '',
      manufacturedBy: product.manufacturedBy || '',
      mainImage: product.mainImage || '',
      images: product.images || [],
      colors: product.colors || [],
      sizes: product.sizes || [],
      totalStock: product.totalStock || 0,
      features: product.features || [],
      specifications: product.specifications || {},
      tags: product.tags || [],
      isFeatured: product.isFeatured || false,
      isNewArrival: product.isNewArrival || false,
      isOnSale: product.isOnSale || false
    });
    onOpen();
  };

  const handleDelete = async () => {
    try {
      await deleteProduct(deleteProductId, dummyDispatch);
      await loadProducts();
      onDeleteClose();
      setDeleteProductId(null);
    } catch (error) {
      console.error('Failed to delete product:', error);
    }
  };

  const resetForm = () => {
    setSelectedProduct(null);
    setFormData({
      title: '',
      description: '',
      price: '',
      originalPrice: '',
      discount: 0,
      categoryId: '',
      brand: '',
      manufacturedBy: '',
      mainImage: '',
      images: [],
      colors: [],
      sizes: [],
      totalStock: 0,
      features: [],
      specifications: {},
      tags: [],
      isFeatured: false,
      isNewArrival: false,
      isOnSale: false
    });
  };

  const openCreateModal = () => {
    resetForm();
    onOpen();
  };

  if (loading) {
    return (
      <Box p={8} textAlign="center">
        <Text>Loading products...</Text>
      </Box>
    );
  }



  return (
    <Box>
      <Flex mb={6} align="center">
        <Text fontSize="xl" fontWeight="bold">Product Management</Text>
        <Spacer />
        <Button leftIcon={<FiPlus />} colorScheme="teal" onClick={openCreateModal}>
          Add New Product
        </Button>
      </Flex>

      <Box overflowX="auto">
        <Table variant="simple">
          <Thead>
            <Tr>
              <Th>Image</Th>
              <Th>Title</Th>
              <Th>Brand</Th>
              <Th>Category</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {products.map((product) => (
              <Tr key={product.id}>
                <Td>
                  <Image
                    src={`http://localhost:5000/uploads/${product.mainImage}`}

                    alt={product.title}
                    boxSize="50px"
                    objectFit="cover"
                    borderRadius="md"
                  />
                </Td>
                <Td>
                  <Text fontWeight="medium" noOfLines={2}>
                    {product.title}
                  </Text>
                </Td>
                <Td>{product.brand}</Td>
                <Td>
                  <Badge colorScheme="blue">
                    {categoryOptions.find(cat => cat.value.toString() === product.categoryId?.toString())?.label || 'Unknown'}
                  </Badge>
                </Td>
                <Td>${product.price}</Td>
                <Td>
                  <Badge colorScheme={product.inStock ? 'green' : 'red'}>
                    {product.totalStock}
                  </Badge>
                </Td>
                <Td>
                  <VStack spacing={1} align="start">
                    {product.isFeatured && <Badge colorScheme="purple" size="sm">Featured</Badge>}
                    {product.isNewArrival && <Badge colorScheme="green" size="sm">New</Badge>}
                    {product.isOnSale && <Badge colorScheme="red" size="sm">Sale</Badge>}
                  </VStack>
                </Td>
                <Td>
                  <HStack spacing={2}>
                    <IconButton
                      icon={<FiEdit />}
                      size="sm"
                      colorScheme="blue"
                      onClick={() => handleEdit(product)}
                    />
                    <IconButton
                      icon={<FiTrash2 />}
                      size="sm"
                      colorScheme="red"
                      onClick={() => {
                        setDeleteProductId(product.id);
                        onDeleteOpen();
                      }}
                    />
                  </HStack>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>

      {/* Pagination */}
      <Flex mt={6} justify="center" align="center">
        <Button
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          mr={2}
        >
          Previous
        </Button>
        <Text mx={4}>
          Page {currentPage} of {totalPages}
        </Text>
        <Button
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
          ml={2}
        >
          Next
        </Button>
      </Flex>

      {/* Product Form Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {selectedProduct ? 'Edit Product' : 'Add New Product'}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Title</FormLabel>
                <Input
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Description</FormLabel>
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                />
              </FormControl>

              <HStack width="100%">
                <FormControl isRequired>
                  <FormLabel>Price</FormLabel>
                  <NumberInput
                    value={formData.price}
                    onChange={(value) => handleInputChange('price', value)}
                  >
                    <NumberInputField />
                  </NumberInput>
                </FormControl>

                <FormControl>
                  <FormLabel>Original Price</FormLabel>
                  <NumberInput
                    value={formData.originalPrice}
                    onChange={(value) => handleInputChange('originalPrice', value)}
                  >
                    <NumberInputField />
                  </NumberInput>
                </FormControl>
              </HStack>

              <HStack width="100%">
                <FormControl isRequired>
                  <FormLabel>Category</FormLabel>
                  <Select
                    value={formData.categoryId}
                    onChange={(e) => handleInputChange('categoryId', e.target.value)}
                  >
                    <option value="">Select Category</option>
                    {categoryOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Brand</FormLabel>
                  <Input
                    value={formData.brand}
                    onChange={(e) => handleInputChange('brand', e.target.value)}
                  />
                </FormControl>
              </HStack>

              <FormControl isRequired>
                <FormLabel>Manufacturer</FormLabel>
                <Input
                  value={formData.manufacturedBy}
                  onChange={(e) => handleInputChange('manufacturedBy', e.target.value)}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Main Image</FormLabel>
                <Input type="file" accept="image/*" onChange={handleFileChange} />
                {formData.mainImage && typeof formData.mainImage === 'string' && (
                  <Image src={formData.mainImage.startsWith('http') ? formData.mainImage : `/uploads/${formData.mainImage}`} alt="Product" boxSize="80px" mt={2} />
                )}
              </FormControl>

              <FormControl>
                <FormLabel>Total Stock</FormLabel>
                <NumberInput
                  value={formData.totalStock}
                  onChange={(value) => handleInputChange('totalStock', parseInt(value) || 0)}
                >
                  <NumberInputField />
                </NumberInput>
              </FormControl>

              <HStack width="100%" justify="space-between">
                <FormControl display="flex" alignItems="center">
                  <FormLabel mb="0">Featured</FormLabel>
                  <Switch
                    isChecked={formData.isFeatured}
                    onChange={(e) => handleInputChange('isFeatured', e.target.checked)}
                  />
                </FormControl>

                <FormControl display="flex" alignItems="center">
                  <FormLabel mb="0">New Arrival</FormLabel>
                  <Switch
                    isChecked={formData.isNewArrival}
                    onChange={(e) => handleInputChange('isNewArrival', e.target.checked)}
                  />
                </FormControl>

                <FormControl display="flex" alignItems="center">
                  <FormLabel mb="0">On Sale</FormLabel>
                  <Switch
                    isChecked={formData.isOnSale}
                    onChange={(e) => handleInputChange('isOnSale', e.target.checked)}
                  />
                </FormControl>
              </HStack>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="teal" onClick={handleSubmit}>
              {selectedProduct ? 'Update' : 'Create'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        isOpen={isDeleteOpen}
        leastDestructiveRef={cancelRef}
        onClose={onDeleteClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Delete Product
            </AlertDialogHeader>

            <AlertDialogBody>
              Are you sure you want to delete this product? This action cannot be undone.
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onDeleteClose}>
                Cancel
              </Button>
              <Button colorScheme="red" onClick={handleDelete} ml={3}>
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
}

export default ProductManagement;
