import { useState } from 'react'
import { CreatePost } from './CreatePost.jsx'
import { ViewPost } from './ViewPost.jsx'
export const PagePosts = ({user}) => {
    const [posts, setPosts] = useState([])
    return(
        <>
        {user && <CreatePost user={user} posts={posts} setPosts={setPosts}/>}
        <ViewPost user={user} posts={posts} setPosts={setPosts}/>
        </>
    )
}