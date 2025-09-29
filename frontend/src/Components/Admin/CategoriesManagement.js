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
  Spacer,
  TreeView,
  TreeItem
} from '@chakra-ui/react';
import { FiEdit, FiTrash2, FiPlus, FiFolder, FiFolderOpen } from 'react-icons/fi';
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  transformCategoriesForSelect,
  getCategoryBreadcrumb
} from '../../Services/CategoriesService';

function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [flatCategories, setFlatCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleteCategoryId, setDeleteCategoryId] = useState(null);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelRef = React.useRef();
  const toast = useToast();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    parentId: ''
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const hierarchicalData = await getAllCategories(null);
      const flatData = transformCategoriesForSelect(hierarchicalData, true);
      setCategories(hierarchicalData);
      setFlatCategories(flatData);
    } catch (error) {
      console.error('Failed to load categories:', error);
      toast({
        title: "Error",
        description: "Failed to load categories",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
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

  const handleSubmit = async () => {
    try {
      const categoryData = {
        title: formData.title.trim(),
        description: formData.description?.trim() || null,
        parentId: formData.parentId || null
      };

      if (selectedCategory) {
        await updateCategory(selectedCategory.id, categoryData, null);
        toast({
          title: "Success",
          description: "Category updated successfully!",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      } else {
        await createCategory(categoryData, null);
        toast({
          title: "Success",
          description: "Category created successfully!",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }
      
      await loadCategories();
      onClose();
      resetForm();
    } catch (error) {
      console.error('Failed to save category:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save category",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setFormData({
      title: category.title || '',
      description: category.description || '',
      parentId: category.parentId || ''
    });
    onOpen();
  };

  const handleDelete = async () => {
    try {
      await deleteCategory(deleteCategoryId, null);
      await loadCategories();
      onDeleteClose();
      setDeleteCategoryId(null);
      toast({
        title: "Success",
        description: "Category deleted successfully!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Failed to delete category:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete category",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const resetForm = () => {
    setSelectedCategory(null);
    setFormData({
      title: '',
      description: '',
      parentId: ''
    });
  };

  const openCreateModal = () => {
    resetForm();
    onOpen();
  };

  const renderCategoryTree = (categoryList, level = 0) => {
    return categoryList.map((category) => (
      <React.Fragment key={category.id}>
        <Tr>
          <Td pl={level * 8 + 4}>
            <HStack>
              {level > 0 && <Box w={2} h={2} bg="gray.400" borderRadius="full" />}
              <Text fontWeight={level === 0 ? "bold" : "normal"}>
                {category.title}
              </Text>
            </HStack>
          </Td>
          <Td>
            <Text fontSize="sm" color="gray.600" noOfLines={2}>
              {category.description || 'No description'}
            </Text>
          </Td>
          <Td>
            <Badge colorScheme={category.parentId ? 'blue' : 'purple'}>
              {category.parentId ? 'Subcategory' : 'Parent'}
            </Badge>
          </Td>
          <Td>
            <Badge colorScheme="green" variant="outline">
              {category._count?.products || 0} products
            </Badge>
          </Td>
          <Td>
            <HStack spacing={2}>
              <IconButton
                icon={<FiEdit />}
                size="sm"
                colorScheme="blue"
                onClick={() => handleEdit(category)}
                aria-label="Edit category"
              />
              <IconButton
                icon={<FiTrash2 />}
                size="sm"
                colorScheme="red"
                onClick={() => {
                  setDeleteCategoryId(category.id);
                  onDeleteOpen();
                }}
                aria-label="Delete category"
                isDisabled={category._count?.products > 0}
              />
            </HStack>
          </Td>
        </Tr>
        {category.children && category.children.length > 0 && 
          renderCategoryTree(category.children, level + 1)
        }
      </React.Fragment>
    ));
  };

  if (loading) {
    return (
      <Box p={8} textAlign="center">
        <Text>Loading categories...</Text>
      </Box>
    );
  }

  return (
    <Box>
      <Flex mb={6} align="center">
        <Text fontSize="xl" fontWeight="bold">Category Management</Text>
        <Spacer />
        <Button leftIcon={<FiPlus />} colorScheme="teal" onClick={openCreateModal}>
          Add New Category
        </Button>
      </Flex>

      <Box overflowX="auto">
        <Table variant="simple">
          <Thead>
            <Tr>
              <Th>Category Name</Th>
              <Th>Description</Th>
              <Th>Type</Th>
              <Th>Products</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {renderCategoryTree(categories)}
          </Tbody>
        </Table>
      </Box>

      {categories.length === 0 && (
        <Box textAlign="center" py={10}>
          <Text color="gray.500" fontSize="lg">
            No categories found. Create your first category to get started.
          </Text>
        </Box>
      )}

      {/* Category Form Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {selectedCategory ? 'Edit Category' : 'Add New Category'}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Category Title</FormLabel>
                <Input
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter category title"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Description</FormLabel>
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Enter category description (optional)"
                  rows={3}
                />
              </FormControl>

              <FormControl>
                <FormLabel>Parent Category</FormLabel>
                <Select
                  value={formData.parentId}
                  onChange={(e) => handleInputChange('parentId', e.target.value)}
                  placeholder="Select parent category (optional)"
                >
                  {categories
                    .filter(cat => !selectedCategory || cat.id !== selectedCategory.id)
                    .map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.title}
                      </option>
                    ))}
                </Select>
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Leave empty to create a main category
                </Text>
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button 
              colorScheme="teal" 
              onClick={handleSubmit}
              isDisabled={!formData.title.trim()}
            >
              {selectedCategory ? 'Update' : 'Create'}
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
              Delete Category
            </AlertDialogHeader>

            <AlertDialogBody>
              Are you sure you want to delete this category? This action cannot be undone.
              {flatCategories.find(cat => cat.value === deleteCategoryId)?._count?.products > 0 && (
                <Text color="red.500" mt={2} fontSize="sm">
                  Warning: This category has products associated with it.
                </Text>
              )}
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

export default CategoryManagement;