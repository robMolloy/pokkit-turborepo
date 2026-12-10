export const pokkitDbBlogTestsMetadata = {
  pokkitDbBlogPostsCollectionCreate: {
    portNumber: 18500,
    name: "pokkitDbBlogPostsCollectionCreate",
  },
  pokkitDbBlogPostsCollectionDelete: {
    portNumber: 18501,
    name: "pokkitDbBlogPostsCollectionDelete",
  },
  pokkitDbBlogPostsCollectionList: {
    portNumber: 18502,
    name: "pokkitDbBlogPostsCollectionList",
  },
  pokkitDbBlogPostsCollectionUpdate: {
    portNumber: 18503,
    name: "pokkitDbBlogPostsCollectionUpdate",
  },
  pokkitDbBlogPostsCollectionView: {
    portNumber: 18504,
    name: "pokkitDbBlogPostsCollectionView",
  },
  pokkitDbBlogPostImagesCollectionCreate: {
    portNumber: 18505,
    name: "pokkitDbBlogPostImagesCollectionCreate",
  },
  pokkitDbBlogPostImagesCollectionDelete: {
    portNumber: 18506,
    name: "pokkitDbBlogPostImagesCollectionDelete",
  },
  pokkitDbBlogPostImagesCollectionList: {
    portNumber: 18507,
    name: "pokkitDbBlogPostImagesCollectionList",
  },
  pokkitDbBlogPostImagesCollectionUpdate: {
    portNumber: 18508,
    name: "pokkitDbBlogPostImagesCollectionUpdate",
  },
  pokkitDbBlogPostImagesCollectionView: {
    portNumber: 18509,
    name: "pokkitDbBlogPostImagesCollectionView",
  },
} as const satisfies { [k: string]: { portNumber: number; name: string } };
