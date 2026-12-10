import { createClient, fromHex, http, type Client } from 'viem'
import { readContract } from 'viem/actions'
import { DEFAULT_CHAIN } from '../constants/chains'
import { efpListRegistryAbi } from '../constants/abi'
import { coreEfpContracts } from '../constants/contracts'

export const getListStorageLocation = async (
  list: string,
  client: Client = createClient({ chain: DEFAULT_CHAIN, transport: http() })
) => {
  const listStorageLocation = await readContract(client, {
    address: coreEfpContracts.EFPListRegistry,
    abi: efpListRegistryAbi,
    functionName: 'getListStorageLocation',
    args: [BigInt(list)],
  })

  // List storage location - https://docs.efp.app/design/list-storage-location/
  const listStorageLocationChainId = fromHex(`0x${listStorageLocation.slice(64, 70)}`, 'number')
  const slot = BigInt(`0x${listStorageLocation.slice(-64)}`)

  return {
    chainId: listStorageLocationChainId,
    slot,
  }
}
