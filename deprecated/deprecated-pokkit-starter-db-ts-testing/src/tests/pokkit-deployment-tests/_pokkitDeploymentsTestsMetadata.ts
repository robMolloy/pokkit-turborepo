export const pokkitDbDeploymentsTestsMetadata = {
  pokkitDeploymentsPokkitDb: { portNumber: 18600, name: "pokkitDeploymentsPokkitDb" },
  pokkitDeploymentsViteDb: { portNumber: 18601, name: "pokkitDeploymentsViteDb" },
} as const satisfies { [k: string]: { portNumber: number; name: string } };
