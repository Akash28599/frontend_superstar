import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { MdComment } from "react-icons/md";
import LoadingSpinner from "../Common/LoadingSpinner";
import { API_CONFIG } from "../../common/config";

const RecentBlogs = ({ id, }) => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();
    const type = location.pathname.includes('/blog') ? 'blog' : 'story';
    useEffect(() => {
        const fetchPosts = async () => {
            setLoading(true);
            try {
                const url =
                    `${API_CONFIG.BASE_URL}/api/blogs` +
                    `?fields[0]=blog_title` +
                    `&fields[1]=sub_title` +
                    `&fields[2]=user_name` +
                    `&fields[3]=post_date` +
                    `&fields[4]=short_display_description` +
                    `&fields[5]=read_time` +
                    `&fields[6]=views` +
                    `&fields[7]=likes` +
                    `&fields[8]=comments` +
                    `&populate=blog_thumbail` +
                    `&pagination[limit]=3` +
                    `&filters[documentId][$ne]=${id}` +
                    `&filters[sub_title][${type === 'story' ? '$eq' : '$ne'}]=story` +
                    `&sort=post_date:desc`;

                const response = await fetch(url);
                const data = await response.json();
                setPosts(data?.data || []);
            } catch (error) {
                console.error("Error fetching recents:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchPosts();
    }, [id, type]);

    const [likedPosts, setLikedPosts] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('liked_posts') || '[]');
        } catch {
            return [];
        }
    });

    const handleLike = async (e, post) => {
        e.stopPropagation();

        const isLiked = likedPosts.includes(post.documentId);
        const newLikes = isLiked ? (post.likes - 1) : ((post.likes || 0) + 1);
        
        // Update local liked state
        const newLikedPosts = isLiked 
            ? likedPosts.filter(id => id !== post.documentId)
            : [...likedPosts, post.documentId];

        setLikedPosts(newLikedPosts);
        localStorage.setItem('liked_posts', JSON.stringify(newLikedPosts));

        // Optimistic update UI
        setPosts(currentPosts =>
            currentPosts.map(p =>
                p.documentId === post.documentId ? { ...p, likes: newLikes < 0 ? 0 : newLikes } : p
            )
        );

        try {
            await fetch(`${API_CONFIG.BASE_URL}/api/blogs/${post.documentId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    data: {
                        likes: newLikes < 0 ? 0 : newLikes
                    }
                })
            });
        } catch (error) {
            console.error("Error liking post:", error);
        }
    };

    const BlogCard = ({ post }) => {
        const {
            blog_title,
            views,
            comments,
            likes,
            documentId,
            blog_thumbail,
        } = post;

        const imageUrl = blog_thumbail?.url;

        return (
            <div
                onClick={() => {
                    navigate(type === 'story' ? `/stories/${documentId}` : `/blog/${documentId}`);
                    window.scrollTo({ top: 0, left: 0 });
                }}

                className="
          cursor-pointer
          bg-white
          rounded-lg
          shadow-sm
          hover:shadow-md
          transition
          flex
          flex-col
          overflow-hidden
          h-full
        "
            >
                <div className="w-full bg-gray-100 overflow-hidden">
                    {imageUrl && (
                        <img
                            src={imageUrl}
                            alt={blog_title}
                            className="w-full h-40 object-cover"
                        />
                    )}
                </div>

                <div className="p-4 flex flex-col justify-between flex-1">
                    <h4 className="font-semibold text-lg line-clamp-2 text-left">
                        {blog_title}
                    </h4>

                    <div className="mt-3 flex justify-between text-xs text-gray-600">
                        <div className="flex gap-3">
                            <span className="flex items-center gap-1">
                                <MdOutlineRemoveRedEye size={20} /> {views}
                            </span>
                            <span className="flex items-center gap-1">
                                <MdComment size={20} /> {comments}
                            </span>
                        </div>

                        <span 
                            className="flex items-center gap-1 hover:text-red-500 transition-colors cursor-pointer p-1 rounded-full hover:bg-red-50"
                            onClick={(e) => handleLike(e, post)}
                        >
                            {likedPosts.includes(post.documentId) ? (
                                <FaHeart size={20} className="text-red-500" />
                            ) : (
                                <FaRegHeart size={20} className="text-red-500" />
                            )}
                             {likes}
                        </span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-2xl">{type === "blog" ? 'Recent Blogs' : "Recent Stories"}</h3>
                <h3 className="font-semibold cursor-pointer hover:underline text-kelloggs-red"
                    onClick={() => {
                        window.scrollTo({ top: 0, left: 0 })
                        type === "blog" ? navigate('/blog') : navigate('/stories')
                    }
                    }
                >
                    See All
                </h3>
            </div>
            {loading && <LoadingSpinner />}

            {!loading && (
                <div
                    className="
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            gap-6
            mt-4
          "
                >
                    {posts.map((post) => (
                        <BlogCard key={post.id} post={post} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default RecentBlogs;
