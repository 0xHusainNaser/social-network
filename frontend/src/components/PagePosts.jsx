import { useState } from 'react'
import { CreatePost } from './CreatePost.jsx'
import { ViewPost } from './ViewPost.jsx'
export const PagePosts = () => {
    const [posts, setPosts] = useState([])
    return(
        <>
           <CreatePost posts={posts} setPosts={setPosts}/>
            <ViewPost posts={posts} setPosts={setPosts}/>
        </>
    )
}