import { React, toast, axios } from "../Utils/CustomUtils";

// ===================== FORUM POST SERVICES =====================

// Create a new forum post
export const createForumPost = async (postData, dispatch) => {
  try {
    const formData = new FormData();
    formData.append('content', postData.content);
    if (postData.image) {
      formData.append('image', postData.image);
    }

    const response = await axios({
      method: "POST",
      url: "/api/forum/posts",
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    toast.success("Forum post created successfully");
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else if (error.response?.status === 400) {
      const errors = error.response?.data?.errors;
      if (errors && errors.length > 0) {
        toast.error(errors[0].msg);
      } else {
        toast.error("Invalid post data");
      }
    } else {
      toast.error("Failed to create forum post");
    }
    console.log(error);
    throw error;
  }
};

// Get all forum posts with pagination
export const getForumPosts = async (page = 1, limit = 10) => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/forum/posts?page=${page}&limit=${limit}`,
    });

    return response.data;
  } catch (error) {
    toast.error("Failed to load forum posts");
    console.log(error);
    return { success: false, data: { posts: [], pagination: {} } };
  }
};

// Get a single forum post
export const getForumPost = async (postId) => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/forum/posts/${postId}`,
    });

    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      toast.error("Forum post not found");
    } else {
      toast.error("Failed to load forum post");
    }
    console.log(error);
    throw error;
  }
};

// Update a forum post
export const updateForumPost = async (postId, postData) => {
  try {
    const formData = new FormData();
    if (postData.content) {
      formData.append('content', postData.content);
    }
    if (postData.image) {
      formData.append('image', postData.image);
    }

    const response = await axios({
      method: "PUT",
      url: `/api/forum/posts/${postId}`,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    toast.success("Forum post updated successfully");
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else if (error.response?.status === 403) {
      toast.error("Not authorized to update this post");
    } else if (error.response?.status === 404) {
      toast.error("Forum post not found");
    } else {
      toast.error("Failed to update forum post");
    }
    console.log(error);
    throw error;
  }
};

// Delete a forum post
export const deleteForumPost = async (postId) => {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/forum/posts/${postId}`,
    });

    toast.success("Forum post deleted successfully");
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else if (error.response?.status === 403) {
      toast.error("Not authorized to delete this post");
    } else if (error.response?.status === 404) {
      toast.error("Forum post not found");
    } else {
      toast.error("Failed to delete forum post");
    }
    console.log(error);
    throw error;
  }
};

// ===================== COMMENT SERVICES =====================

// Add a comment to a post
export const addForumComment = async (postId, commentText) => {
  try {
    const response = await axios({
      method: "POST",
      url: `/api/forum/posts/${postId}/comments`,
      data: { comment: commentText },
    });

    toast.success("Comment added successfully");
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else if (error.response?.status === 404) {
      toast.error("Forum post not found");
    } else if (error.response?.status === 400) {
      const errors = error.response?.data?.errors;
      if (errors && errors.length > 0) {
        toast.error(errors[0].msg);
      } else {
        toast.error("Invalid comment data");
      }
    } else {
      toast.error("Failed to add comment");
    }
    console.log(error);
    throw error;
  }
};

// Get all comments for a post
export const getForumComments = async (postId, page = 1, limit = 20) => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/forum/posts/${postId}/comments?page=${page}&limit=${limit}`,
    });

    return response.data;
  } catch (error) {
    toast.error("Failed to load comments");
    console.log(error);
    return { success: false, data: { comments: [], pagination: {} } };
  }
};

// Update a comment
export const updateForumComment = async (commentId, commentText) => {
  try {
    const response = await axios({
      method: "PUT",
      url: `/api/forum/comments/${commentId}`,
      data: { comment: commentText },
    });

    toast.success("Comment updated successfully");
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else if (error.response?.status === 403) {
      toast.error("Not authorized to update this comment");
    } else if (error.response?.status === 404) {
      toast.error("Comment not found");
    } else {
      toast.error("Failed to update comment");
    }
    console.log(error);
    throw error;
  }
};

// Delete a comment
export const deleteForumComment = async (commentId) => {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/forum/comments/${commentId}`,
    });

    toast.success("Comment deleted successfully");
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else if (error.response?.status === 403) {
      toast.error("Not authorized to delete this comment");
    } else if (error.response?.status === 404) {
      toast.error("Comment not found");
    } else {
      toast.error("Failed to delete comment");
    }
    console.log(error);
    throw error;
  }
};

// ===================== LIKE SERVICES =====================

// Toggle like on a post (like/unlike)
export const toggleForumPostLike = async (postId) => {
  try {
    const response = await axios({
      method: "POST",
      url: `/api/forum/posts/${postId}/like`,
    });

    const { liked } = response.data.data;
    toast.success(liked ? "Post liked" : "Post unliked");
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else if (error.response?.status === 404) {
      toast.error("Forum post not found");
    } else {
      toast.error("Failed to toggle like");
    }
    console.log(error);
    throw error;
  }
};

// Get all likes for a post
export const getForumPostLikes = async (postId) => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/forum/posts/${postId}/likes`,
    });

    return response.data;
  } catch (error) {
    toast.error("Failed to load likes");
    console.log(error);
    return { success: false, data: { likes: [], likeCount: 0 } };
  }
};

// Check if user liked a post
export const checkForumPostLikeStatus = async (postId) => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/forum/posts/${postId}/like/check`,
    });

    return response.data.data; // Returns { liked: boolean }
  } catch (error) {
    if (error.response?.status === 401) {
      // User not logged in, return false
      return { liked: false };
    }
    console.log(error);
    return { liked: false };
  }
};

// ===================== UTILITY FUNCTIONS =====================

// Load forum posts with state management
export const loadForumPosts = async (dispatch, page = 1, limit = 10) => {
  try {
    dispatch({ type: "FORUM_LOADING", payload: true });
    const result = await getForumPosts(page, limit);
    
    if (result.success) {
      dispatch({ type: "FORUM_POSTS_LOADED", payload: result.data });
    }
    
    dispatch({ type: "FORUM_LOADING", payload: false });
    return result;
  } catch (error) {
    dispatch({ type: "FORUM_LOADING", payload: false });
    dispatch({ type: "FORUM_ERROR", payload: "Failed to load forum posts" });
    return { success: false, data: { posts: [], pagination: {} } };
  }
};

// Load single post with comments and likes
export const loadForumPostWithDetails = async (postId, dispatch) => {
  try {
    dispatch({ type: "FORUM_POST_LOADING", payload: true });
    
    const [postResult, likesResult, likeStatusResult] = await Promise.all([
      getForumPost(postId),
      getForumPostLikes(postId),
      checkForumPostLikeStatus(postId).catch(() => ({ liked: false }))
    ]);

    if (postResult.success) {
      const postWithDetails = {
        ...postResult.data.post,
        likesData: likesResult.success ? likesResult.data : { likes: [], likeCount: 0 },
        userLiked: likeStatusResult.liked
      };
      
      dispatch({ type: "FORUM_POST_LOADED", payload: postWithDetails });
    }
    
    dispatch({ type: "FORUM_POST_LOADING", payload: false });
    return postResult;
  } catch (error) {
    dispatch({ type: "FORUM_POST_LOADING", payload: false });
    dispatch({ type: "FORUM_ERROR", payload: "Failed to load forum post" });
    throw error;
  }
};

// Refresh post likes and counts
export const refreshPostLikes = async (postId, dispatch) => {
  try {
    const [likesResult, likeStatusResult] = await Promise.all([
      getForumPostLikes(postId),
      checkForumPostLikeStatus(postId).catch(() => ({ liked: false }))
    ]);

    dispatch({
      type: "FORUM_POST_LIKES_UPDATED",
      payload: {
        postId,
        likes: likesResult.success ? likesResult.data.likes : [],
        likeCount: likesResult.success ? likesResult.data.likeCount : 0,
        userLiked: likeStatusResult.liked
      }
    });
  } catch (error) {
    console.log("Failed to refresh post likes:", error);
  }
};

// Handle post creation with state update
export const handleCreatePost = async (postData, dispatch) => {
  try {
    const result = await createForumPost(postData, dispatch);
    if (result.success) {
      dispatch({ type: "FORUM_POST_CREATED", payload: result.data.post });
      // Optionally reload posts to get updated list
      await loadForumPosts(dispatch);
    }
    return result;
  } catch (error) {
    throw error;
  }
};

// Handle comment submission with state update
export const handleAddComment = async (postId, commentText, dispatch) => {
  try {
    const result = await addForumComment(postId, commentText);
    if (result.success) {
      dispatch({
        type: "FORUM_COMMENT_ADDED",
        payload: {
          postId,
          comment: result.data.comment
        }
      });
    }
    return result;
  } catch (error) {
    throw error;
  }
};

// Handle like toggle with immediate UI update
export const handleToggleLike = async (postId, dispatch) => {
  try {
    // Optimistic update
    dispatch({ type: "FORUM_LIKE_OPTIMISTIC_TOGGLE", payload: { postId } });
    
    const result = await toggleForumPostLike(postId);
    
    if (result.success) {
      dispatch({
        type: "FORUM_LIKE_CONFIRMED",
        payload: {
          postId,
          liked: result.data.liked,
          likeCount: result.data.likeCount
        }
      });
    } else {
      // Revert optimistic update on failure
      dispatch({ type: "FORUM_LIKE_OPTIMISTIC_TOGGLE", payload: { postId } });
    }
    
    return result;
  } catch (error) {
    // Revert optimistic update on error
    dispatch({ type: "FORUM_LIKE_OPTIMISTIC_TOGGLE", payload: { postId } });
    throw error;
  }
};

// Batch operations for multiple posts
export const loadMultiplePostLikeStatus = async (postIds) => {
  try {
    const promises = postIds.map(id => checkForumPostLikeStatus(id).catch(() => ({ liked: false })));
    const results = await Promise.all(promises);
    
    return postIds.reduce((acc, postId, index) => {
      acc[postId] = results[index];
      return acc;
    }, {});
  } catch (error) {
    console.log("Failed to load multiple post like statuses:", error);
    return {};
  }
};