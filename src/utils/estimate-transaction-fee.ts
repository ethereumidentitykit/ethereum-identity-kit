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
  const canonicalChain = chains.find((chain) => chain.id === chainId)
  const chain = hostClient?.chain ?? canonicalChain
  if (!chain) throw new Error(`No public client available for chain ${chainId}`)
  const client = hostClient ?? createClient({ chain, transport: http() })

  const contract = { account, address, abi, functionName, args }
  if (canonicalChain?.id === mainnet.id) return (await estimateContractGas(client, contract)) * gasPrice

  const gasPriceOracleAddress = hostClient?.chain.contracts?.gasPriceOracle
    ? undefined
    : canonicalChain?.contracts.gasPriceOracle.address
  return estimateContractTotalFee(client, { ...contract, gasPriceOracleAddress })
}
