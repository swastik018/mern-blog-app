const Post = require("../models/Post");

// GET /api/posts - Get all posts
const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch posts", error: error.message });
  }
};

// GET /api/posts/:id - Get a single post
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch post", error: error.message });
  }
};

// POST /api/posts - Create a new post
const createPost = async (req, res) => {
  try {
    const { title, content, author, tags } = req.body;
    const post = new Post({ title, content, author, tags });
    const savedPost = await post.save();
    res.status(201).json(savedPost);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Validation error", error: error.message });
    }
    res.status(500).json({ message: "Failed to create post", error: error.message });
  }
};

// PUT /api/posts/:id - Update a post
const updatePost = async (req, res) => {
  try {
    const { title, content, author, tags } = req.body;
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { title, content, author, tags },
      { new: true, runValidators: true }
    );
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.status(200).json(post);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Validation error", error: error.message });
    }
    res.status(500).json({ message: "Failed to update post", error: error.message });
  }
};

// DELETE /api/posts/:id - Delete a post
const deletePost = async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete post", error: error.message });
  }
};

module.exports = { getAllPosts, getPostById, createPost, updatePost, deletePost };
