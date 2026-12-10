export const userPermissionsMatrixTestsMetadata = {
  userPermissionsMatrixGlobalUserPermissionsCollectionCreate: {
    portNumber: 1710,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionCreate",
  },
  userPermissionsMatrixGlobalUserPermissionsCollectionCreateOwn: {
    portNumber: 1711,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionCreateOwn",
  },
  userPermissionsMatrixGlobalUserPermissionsCollectionDelete: {
    portNumber: 1712,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionDelete",
  },
  userPermissionsMatrixGlobalUserPermissionsCollectionDeleteOwn: {
    portNumber: 1713,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionDeleteOwn",
  },
  userPermissionsMatrixGlobalUserPermissionsCollectionList: {
    portNumber: 1714,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionList",
  },
  userPermissionsMatrixGlobalUserPermissionsCollectionListOwn: {
    portNumber: 1715,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionListOwn",
  },
  userPermissionsMatrixGlobalUserPermissionsCollectionUpdate: {
    portNumber: 1716,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionUpdate",
  },
  userPermissionsMatrixGlobalUserPermissionsCollectionUpdateOwn: {
    portNumber: 1717,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionUpdateOwn",
  },
  userPermissionsMatrixGlobalUserPermissionsCollectionView: {
    portNumber: 1718,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionView",
  },
  userPermissionsMatrixGlobalUserPermissionsCollectionViewOwn: {
    // 1719–1720 and 1723 are blocked by Node’s fetch (undici “bad port”); use 1721.
    portNumber: 1721,
    name: "userPermissionsMatrixGlobalUserPermissionsCollectionViewOwn",
  },
  userPermissionsMatrixUsersCollectionPermissions: {
    portNumber: 1726,
    name: "userPermissionsMatrixUsersCollectionPermissions",
  },
} as const satisfies { [k: string]: { portNumber: number; name: string } };