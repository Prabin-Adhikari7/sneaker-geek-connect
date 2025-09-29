
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header, Footer } from '../Components/AllComponentIndex';
import {
  Box,
  Heading,
  Button,
  Textarea,
  Input,
  Image,
  VStack,
  HStack,
  Text,
  Spinner,
  useToast,
  Collapse,
  IconButton,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Skeleton,
  Avatar,
  useColorModeValue,
  useBreakpointValue,
  Flex,
} from '@chakra-ui/react';
import { EditIcon, DeleteIcon } from '@chakra-ui/icons';
import {
  getForumPosts,
  createForumPost,
  updateForumPost,
  deleteForumPost,
  addForumComment,
  getForumComments,
  updateForumComment,
  deleteForumComment,
  toggleForumPostLike
} from '../Services/ForumService.js';
import {
  useLoginContext,
} from "../Context/AllContextIndex.js";

function ForumPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const [commentingPostId, setCommentingPostId] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState({});
  const [liking, setLiking] = useState({});
  const [editingPost, setEditingPost] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [editImage, setEditImage] = useState(null);
  const [deletingPost, setDeletingPost] = useState(null);
  const [editingComment, setEditingComment] = useState(null);
  const [editCommentText, setEditCommentText] = useState('');
  const [deletingComment, setDeletingComment] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { loginData } = useLoginContext();

  const userId = loginData?.id;
  const isAuthenticated = userId !== undefined;

  const bgColor = useColorModeValue("white", "gray.800");
  const textColor = useColorModeValue("gray.800", "white");
  const mutedTextColor = useColorModeValue("gray.600", "gray.400");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const sectionBg = useColorModeValue("gray.50", "gray.700");
  const hoverBg = useColorModeValue("gray.100", "gray.600");
  const containerMaxW = useBreakpointValue({ base: "full", md: "3xl" });
  const padding = useBreakpointValue({ base: 4, md: 6 });

  // Authentication guard function
  const requireAuth = (action, callback) => {
    if (!isAuthenticated) {
      toast({
        title: `Please login to ${action}`,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      navigate('/LoginPage');
      return;
    }
    callback();
  };

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const response = await getForumPosts();
      if (response.success) {
        setPosts(response.data.posts);
      }
    } catch (err) {
      toast({ title: 'Failed to load forum posts', status: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    requireAuth('create posts', async () => {
      if (!content.trim()) {
        toast({ title: 'Please enter some content', status: 'warning' });
        return;
      }
      setSubmitting(true);
      try {
        const postData = { content, image };
        await createForumPost(postData);
        setContent('');
        setImage(null);
        fetchPosts();
      } catch (err) {
      } finally {
        setSubmitting(false);
      }
    });
  };

  const handleShowComments = (postId) => {
    if (!comments[postId]) fetchComments(postId);
    setCommentingPostId(commentingPostId === postId ? null : postId);
  };

  const fetchComments = async (postId) => {
    try {
      const response = await getForumComments(postId);
      if (response.success) {
        setComments(prev => ({ ...prev, [postId]: response.data.comments }));
      }
    } catch (err) {
      toast({ title: 'Failed to load comments', status: 'error' });
    }
  };

  const handleLike = async (postId) => {
    requireAuth('like posts', async () => {
      setLiking(prev => ({ ...prev, [postId]: true }));
      try {
        const response = await toggleForumPostLike(postId);
        if (response.success) {
          setPosts(prev => prev.map(post =>
            post.id === postId
              ? {
                  ...post,
                  _count: {
                    ...post._count,
                    likes: response.data.likeCount
                  }
                }
              : post
          ));
        }
      } catch (err) {
      } finally {
        setLiking(prev => ({ ...prev, [postId]: false }));
      }
    });
  };

  const handleEditPost = (post) => {
    setEditingPost(post.id);
    setEditContent(post.content);
    onOpen();
  };

  const handleUpdatePost = async () => {
    if (!editContent.trim()) {
      toast({ title: 'Please enter some content', status: 'warning' });
      return;
    }
    try {
      const postData = { content: editContent };
      if (editImage) postData.image = editImage;
      await updateForumPost(editingPost, postData);
      setEditingPost(null);
      setEditContent('');
      setEditImage(null);
      onClose();
      fetchPosts();
    } catch (err) {
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    setDeletingPost(postId);
    try {
      await deleteForumPost(postId);
      fetchPosts();
    } catch (err) {
    } finally {
      setDeletingPost(null);
    }
  };

  const handleAddComment = async (postId) => {
    requireAuth('comment', async () => {
      if (!commentText.trim()) {
        toast({ title: 'Please enter a comment', status: 'warning' });
        return;
      }
      try {
        await addForumComment(postId, commentText);
        setCommentText('');
        fetchComments(postId);
      } catch (err) {
      }
    });
  };

  const handleEditComment = (comment) => {
    setEditingComment(comment.id);
    setEditCommentText(comment.comment);
  };

  const handleUpdateComment = async () => {
    if (!editCommentText.trim()) {
      toast({ title: 'Please enter some text', status: 'warning' });
      return;
    }
    try {
      await updateForumComment(editingComment, editCommentText);
      setEditingComment(null);
      setEditCommentText('');
      const postId = Object.keys(comments).find(id =>
        comments[id].some(c => c.id === editingComment)
      );
      if (postId) fetchComments(postId);
    } catch (err) {
    }
  };

  const handleDeleteComment = async (commentId, postId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;
    setDeletingComment(commentId);
    try {
      await deleteForumComment(commentId);
      fetchComments(postId);
    } catch (err) {
    } finally {
      setDeletingComment(null);
    }
  };

  return (
    <>
      <Header />
      <Box maxW={containerMaxW} mx="auto" mt={"6rem"} p={padding}>
        <Heading mb={6} textAlign="center" color="teal.600" fontWeight="semibold" size={{ base: "lg", md: "xl" }}>
          Sneaker Forum
        </Heading>
        
        {/* Post creation form - visible to all but functional only for authenticated users */}
        <Box
          as="form"
          onSubmit={handlePost}
          mb={8}
          p={padding}
          borderWidth={1}
          borderRadius="lg"
          bg={sectionBg}
          boxShadow="sm"
          borderColor={borderColor}
          opacity={!isAuthenticated ? 0.7 : 1}
        >
          <Textarea
            placeholder={isAuthenticated ? "Share your thoughts..." : "Please login to share your thoughts..."}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            mb={3}
            isRequired
            borderColor={borderColor}
            _focus={{ borderColor: "blue.400", boxShadow: "0 0 0 2px rgba(49, 130, 206, 0.2)" }}
            readOnly={!isAuthenticated}
          />
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            mb={3}
            borderColor={borderColor}
            disabled={!isAuthenticated}
          />
          <Button 
            type="submit" 
            colorScheme="teal" 
            isLoading={submitting} 
            width="full" 
            borderRadius="lg" 
            fontWeight="medium"
          >
            {isAuthenticated ? 'Post' : 'Login to Post'}
          </Button>
        </Box>

        {loading ? (
          <Flex justify="center" align="center" minH="60vh">
            <Spinner size="xl" color="teal.500" thickness="4px" speed="0.65s" />
          </Flex>
        ) : (
          <VStack spacing={6} align="stretch">
            {posts.map((post) => (
              <Box
                key={post.id}
                p={4}
                borderWidth={1}
                borderRadius="lg"
                bg={bgColor}
                boxShadow="md"
                borderColor={borderColor}
                _hover={{ boxShadow: 'lg', transform: 'translateY(-4px)' }}
                transition="all 0.3s ease"
              >
                <HStack justifyContent="space-between" mb={3}>
                  <HStack spacing={3}>
                    <Avatar name={post.user?.firstName || 'User'} size={{ base: "xs", md: "sm" }} />
                    <Box>
                      <Text fontWeight="semibold" color={textColor}>
                        {post.user?.firstName
                          ? `${post.user.firstName}`
                          : post.user?.email || 'User'}
                      </Text>
                      <Text fontSize="xs" color={mutedTextColor}>
                        {new Date(post.createdAt).toLocaleString()}
                      </Text>
                    </Box>
                  </HStack>
                  {post.user?.id === userId && (
                    <HStack spacing={2}>
                      <IconButton
                        icon={<EditIcon />}
                        size="sm"
                        variant="ghost"
                        colorScheme="blue"
                        onClick={() => handleEditPost(post)}
                        title="Edit post"
                        borderRadius="full"
                      />
                      <IconButton
                        icon={<DeleteIcon />}
                        size="sm"
                        variant="ghost"
                        colorScheme="red"
                        onClick={() => handleDeletePost(post.id)}
                        isLoading={deletingPost === post.id}
                        title="Delete post"
                        borderRadius="full"
                      />
                    </HStack>
                  )}
                </HStack>
                <Text mb={3} color={textColor} fontSize="md">
                  {post.content}
                </Text>
                {post.image && (
                  <Box
                    borderRadius="lg"
                    overflow="hidden"
                    boxShadow="sm"
                    mb={3}
                    transition="transform 0.3s ease"
                    _hover={{ transform: 'scale(1.02)' }}
                  >
                    <Skeleton isLoaded={!!post.image}>
                      <Image
                        src={`http://localhost:5000/uploads/forum/${post.image}`}
                        alt="Post"
                        width="100%"
                        objectFit="cover"
                        maxH={{ base: "300px", md: "400px" }}
                        fallbackSrc="/default-placeholder.png"
                      />
                    </Skeleton>
                  </Box>
                )}
                <HStack spacing={4}>
                  <Button
                    leftIcon={<span>❤️</span>}
                    variant="outline"
                    colorScheme="pink"
                    size="sm"
                    isLoading={!!liking[post.id]}
                    onClick={() => handleLike(post.id)}
                    borderRadius="md"
                  >
                    {isAuthenticated ? 'Like' : 'Like'} ({post._count?.likes || 0})
                  </Button>
                  <Button
                    leftIcon={<span>💬</span>}
                    variant="outline"
                    colorScheme="blue"
                    size="sm"
                    onClick={() => handleShowComments(post.id)}
                    borderRadius="md"
                  >
                    Comments ({post._count?.comments || 0})
                  </Button>
                </HStack>
                <Collapse in={commentingPostId === post.id}>
                  <Box mt={4} p={4} bg={sectionBg} borderRadius="md" border="1px solid" borderColor={borderColor}>
                    <HStack mb={4}>
                      <Input
                        placeholder={isAuthenticated ? "Add a comment..." : "Login to add a comment..."}
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        size="sm"
                        borderColor={borderColor}
                        _focus={{ borderColor: "blue.400" }}
                        readOnly={!isAuthenticated}
                      />
                      <Button
                        size="sm"
                        colorScheme="blue"
                        onClick={() => handleAddComment(post.id)}
                        borderRadius="md"
                      >
                        {isAuthenticated ? 'Comment' : 'Login'}
                      </Button>
                    </HStack>
                    <VStack spacing={3} align="stretch">
                      {comments[post.id]?.map((comment) => (
                        <Box key={comment.id} p={3} bg={bgColor} borderRadius="md" border="1px solid" borderColor={borderColor}>
                          <HStack justify="space-between" mb={2}>
                            <HStack spacing={2}>
                              <Avatar name={comment.user?.firstName || 'User'} size="xs" />
                              <Text fontSize="sm" fontWeight="semibold" color={textColor}>
                                {comment.user?.firstName || comment.user?.email || 'User'}
                              </Text>
                              <Text fontSize="xs" color={mutedTextColor}>
                                {new Date(comment.createdAt).toLocaleString()}
                              </Text>
                            </HStack>
                            {comment.user?.id === userId && (
                              <HStack spacing={1}>
                                <IconButton
                                  icon={<EditIcon />}
                                  size="xs"
                                  variant="ghost"
                                  onClick={() => handleEditComment(comment)}
                                  borderRadius="full"
                                />
                                <IconButton
                                  icon={<DeleteIcon />}
                                  size="xs"
                                  variant="ghost"
                                  colorScheme="red"
                                  onClick={() => handleDeleteComment(comment.id, post.id)}
                                  isLoading={deletingComment === comment.id}
                                  borderRadius="full"
                                />
                              </HStack>
                            )}
                          </HStack>
                          {editingComment === comment.id ? (
                            <HStack spacing={2}>
                              <Input
                                value={editCommentText}
                                onChange={(e) => setEditCommentText(e.target.value)}
                                size="sm"
                                borderColor={borderColor}
                                _focus={{ borderColor: "blue.400" }}
                              />
                              <Button size="sm" onClick={handleUpdateComment} colorScheme="blue" borderRadius="md">
                                Save
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => setEditingComment(null)} borderRadius="md">
                                Cancel
                              </Button>
                            </HStack>
                          ) : (
                            <Text fontSize="sm" color={textColor}>
                              {comment.comment}
                            </Text>
                          )}
                        </Box>
                      ))}
                    </VStack>
                  </Box>
                </Collapse>
                <Modal isOpen={isOpen && editingPost === post.id} onClose={onClose} size={{ base: "full", md: "md" }}>
                  <ModalOverlay />
                  <ModalContent>
                    <ModalHeader>Edit Post</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                      <VStack spacing={4}>
                        <Textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          placeholder="Edit your post..."
                          borderColor={borderColor}
                          _focus={{ borderColor: "blue.400" }}
                        />
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setEditImage(e.target.files[0])}
                          borderColor={borderColor}
                        />
                      </VStack>
                    </ModalBody>
                    <ModalFooter>
                      <Button variant="ghost" mr={3} onClick={onClose} borderRadius="md">
                        Cancel
                      </Button>
                      <Button colorScheme="blue" onClick={handleUpdatePost} borderRadius="md">
                        Update Post
                      </Button>
                    </ModalFooter>
                  </ModalContent>
                </Modal>
              </Box>
            ))}
          </VStack>
        )}
      </Box>
      <Footer />
    </>
  );
}

export default ForumPage;