import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPost } from "../api/posts";
import PostForm from "../components/PostForm";

function CreatePostPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      navigate("/");
    },
  });

  const handleSubmit = (postData) => {
    mutation.mutate(postData);
  };

  return (
    <div className="form-container">
      <h1>Create New Post</h1>
      {mutation.isError && (
        <div className="error" style={{ padding: "10px", marginBottom: "16px" }}>
          Error: {mutation.error.response?.data?.message || mutation.error.message}
        </div>
      )}
      <PostForm
        onSubmit={handleSubmit}
        isLoading={mutation.isPending}
        buttonText="Create Post"
      />
    </div>
  );
}

export default CreatePostPage;
