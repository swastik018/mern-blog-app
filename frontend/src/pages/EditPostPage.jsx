import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { fetchPost, updatePost } from "../api/posts";
import PostForm from "../components/PostForm";

function EditPostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: post,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["post", id],
    queryFn: () => fetchPost(id),
  });

  const mutation = useMutation({
    mutationFn: updatePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["post", id] });
      navigate(`/posts/${id}`);
    },
  });

  const handleSubmit = (postData) => {
    mutation.mutate({ id, ...postData });
  };

  if (isLoading) return <div className="loading">Loading post...</div>;
  if (isError)
    return <div className="error">Error loading post: {error.message}</div>;
  if (!post) return <div className="error">Post not found</div>;

  return (
    <div className="form-container">
      <h1>Edit Post</h1>
      {mutation.isError && (
        <div className="error" style={{ padding: "10px", marginBottom: "16px" }}>
          Error: {mutation.error.response?.data?.message || mutation.error.message}
        </div>
      )}
      <PostForm
        initialData={post}
        onSubmit={handleSubmit}
        isLoading={mutation.isPending}
        buttonText="Update Post"
      />
    </div>
  );
}

export default EditPostPage;
