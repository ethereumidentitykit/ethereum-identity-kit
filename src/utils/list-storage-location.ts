import { fromHex, getContract } from 'viem'
import { createPublicClient, http, type PublicClient } from 'viem'
import { DEFAULT_CHAIN } from '../constants/chains'
import { efpListRegistryAbi } from '../constants/abi'
import { coreEfpContracts } from '../constants/contracts'

/**
 * Get the list storage location from the list registry contract
 *
 * @param list - the list to get the storage location for
 * @param client - optional public client to read with (e.g. the host app's wagmi client for the default chain);
 *                 defaults to a standalone client on the chain's default public RPC
 * @returns the chain id and slot of the list storage location
 */
export const getListStorageLocation = async (list: string, client?: PublicClient) => {
  const listRegistryContract = getContract({
    address: coreEfpContracts.EFPListRegistry,
    abi: efpListRegistryAbi,
    client:
      client ??
      createPublicClient({
        chain: DEFAULT_CHAIN,
        transport: http(),
      }),
  })

  // List storage location - https://docs.efp.app/design/list-storage-location/
  const listStorageLocation = await listRegistryContract.read.getListStorageLocation([BigInt(list)])
  const listStorageLocationChainId = fromHex(`0x${listStorageLocation.slice(64, 70)}`, 'number')
  const slot = BigInt(`0x${listStorageLocation.slice(-64)}`)

  return {
    chainId: listStorageLocationChainId,
    slot,
  }
}
