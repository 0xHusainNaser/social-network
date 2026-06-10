import Skeleton from '@mui/material/Skeleton'

const PostSkeleton = () => {
  return (
    <div className="post-card">
      <div className="post-userInfo">
        {/* Profile picture */}
        <Skeleton variant="circular" width={50} height={50} />

        {/* Username + Date */}
        <div className="post-middle">
          <Skeleton variant="text" width={100} height={25} />
          <Skeleton variant="text" width={70} height={20} />
        </div>

        {/* Menu button */}
        <div className="post-menu-wrapper">
          <Skeleton variant="circular" width={25} height={25} />
        </div>
      </div>

      {/* Body */}
      <Skeleton variant="text" width="100%" />
      <Skeleton variant="text" width="95%" />
      <Skeleton variant="text" width="70%" />

      {/* Optional image */}
      <Skeleton
        variant="rounded"
        width="100%"
        height={300}
        sx={{
          mt: 1,
          mb: 1,
          borderRadius: '12px'
        }}
      />

      {/* Reactions */}
      <div className="reactions">
        <Skeleton variant="rounded" width={70} height={34} />
        <Skeleton variant="rounded" width={70} height={34} />
      </div>
    </div>
  )
}

export default PostSkeleton
