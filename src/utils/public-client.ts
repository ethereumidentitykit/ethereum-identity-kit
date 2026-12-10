import { createPublicClient, http, type Chain, type PublicClient, type Transport } from 'viem'
import { getPublicClient } from 'wagmi/actions'
import type { Config } from 'wagmi'
import { chains } from '../constants/chains'

/**
 * Returns a public client for `chainId` that uses the host app's wagmi config, so reads go through the
 * transports the app configured (its RPC providers, fallbacks and batching) instead of viem's default
 * public RPC for the chain (e.g. mainnet.base.org), which is heavily rate limited.
 *
 * Falls back to a standalone client on the chain's default RPC if the host config doesn't include the chain.
 */
export const getHostPublicClient = (config: Config, chainId: number): PublicClient<Transport, Chain> => {
  const hostClient = getPublicClient(config, { chainId })
  // wagmi types the client with the host's specific chains (incl. OP-stack formatters); widen it to a
  // generic chain client, which is all the callers here need.
  if (hostClient) return hostClient as unknown as PublicClient<Transport, Chain>

  const chain: Chain | undefined = chains.find((item) => item.id === chainId)
  // Same outcome as before for unknown chains: a client without a chain has no default RPC to call.
  if (!chain) throw new Error(`No public client available for chain ${chainId}`)

  return createPublicClient({ chain, transport: http() })
}
