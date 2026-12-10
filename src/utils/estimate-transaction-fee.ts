import { createClient, http, type Account } from 'viem'
import { estimateContractGas } from 'viem/actions'
import { mainnet } from 'viem/chains'
import { estimateContractTotalFee } from 'viem/op-stack'
import type { Config } from 'wagmi'
import { getClient } from 'wagmi/actions'
import { chains } from '../constants/chains'
import type { TransactionType } from '../types/transactions'

export async function estimateTransactionFee(
  config: Config,
  { chainId, address, abi, functionName, args }: TransactionType,
  account: Account,
  gasPrice = BigInt(0)
) {
  const hostClient = chainId === undefined ? undefined : getClient(config, { chainId })
  const chain = hostClient?.chain ?? chains.find((chain) => chain.id === chainId)
  if (!chain) throw new Error(`No public client available for chain ${chainId}`)
  const client = hostClient ?? createClient({ chain, transport: http() })

  const contract = { account, address, abi, functionName, args }
  if (chainId === mainnet.id) return (await estimateContractGas(client, contract)) * gasPrice
  return estimateContractTotalFee(client, contract)
}
