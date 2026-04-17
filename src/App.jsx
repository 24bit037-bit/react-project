import React, { useState } from "react";
import "./App.css";

const Comment = ({ comment, onReply, onDelete, onEdit }) => {
  const [replyText, setReplyText] = useState("");
  const [showReply, setShowReply] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.text);

  const handleReply = () => {
    if (replyText.trim() === "") return;
    onReply(comment.id, replyText);
    setReplyText("");
    setShowReply(false);
  };

  const handleEdit = () => {
    if (editText.trim() === "") return;
    onEdit(comment.id, editText);
    setIsEditing(false);
  };

  return (
    <div className="comment">
      {isEditing ? (
        <div className="edit-box">
          <input
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
          />
          <button onClick={handleEdit}>Save</button>
        </div>
      ) : (
        <p>{comment.text}</p>
      )}

      <div className="actions">
        <button onClick={() => setShowReply(!showReply)}>Reply</button>
        <button onClick={() => setIsEditing(!isEditing)}>Edit</button>
        <button onClick={() => onDelete(comment.id)}>Delete</button>
      </div>

      {showReply && (
        <div className="reply-box">
          <input
            type="text"
            placeholder="Write a reply..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <button onClick={handleReply}>Post</button>
        </div>
      )}

      <div className="replies">
        {comment.replies.map((reply) => (
          <Comment
            key={reply.id}
            comment={reply}
            onReply={onReply}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");

  // Add  new comment
  const addComment = () => {
    if (text.trim() === "") return;
    const newComment = { id: Date.now(), text, replies: [] };
    setComments([newComment, ...comments]);
    setText("");
  };

  // Add reply (nested)
  const addReply = (id, replyText) => {
    const addReplyRecursive = (comments) =>
      comments.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            replies: [...c.replies, { id: Date.now(), text: replyText, replies: [] }],
          };
        }
        return { ...c, replies: addReplyRecursive(c.replies) };
      });

    setComments(addReplyRecursive(comments));
  };

  // Edit comment/reply
  const editComment = (id, newText) => {
    const editRecursive = (comments) =>
      comments.map((c) => {
        if (c.id === id) return { ...c, text: newText };
        return { ...c, replies: editRecursive(c.replies) };
      });

    setComments(editRecursive(comments));
  };

  // Delete comment/reply
  const deleteComment = (id) => {
    const deleteRecursive = (comments) =>
      comments
        .filter((c) => c.id !== id)
        .map((c) => ({ ...c, replies: deleteRecursive(c.replies) }));

    setComments(deleteRecursive(comments));
  };

  return (
    <div className="app">
      <h2>Comment System</h2>

      <div className="input-box">
        <input
          type="text"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button onClick={addComment}>Post</button>
      </div>

      <div className="comment-list">
        {comments.map((c) => (
          <Comment
            key={c.id}
            comment={c}
            onReply={addReply}
            onDelete={deleteComment}
            onEdit={editComment}
          />
        ))}
      </div>
    </div>
  );
}