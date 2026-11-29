import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchPosts } from "../api/posts";
import PostCard from "../components/PostCard";

function HomePage() {
  const {
    data: posts,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPosts,
  });

  if (isLoading) return <div className="loading">Loading posts...</div>;
  if (isError)
    return <div className="error">Error loading posts: {error.message}</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Blog Posts</h1>
        <Link to="/create" className="btn btn-primary">
          + New Post
        </Link>
      </div>

      {posts && posts.length > 0 ? (
        posts.map((post) => <PostCard key={post._id} post={post} />)
      ) : (
        <div className="empty-state">
          <h2>No posts yet</h2>
          <p>Create your first blog post to get started!</p>
          <Link to="/create" className="btn btn-primary" style={{ marginTop: "16px" }}>
            Create Post
          </Link>
        </div>
      )}
    </div>
  );
}

export default HomePage;
