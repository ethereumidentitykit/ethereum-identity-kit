import { useState } from 'react'
import { useAccount } from 'wagmi'
import { useTransactions } from '../../../../../context'
import { useTranslation } from '../../../../../context/TranslationContext'
import { fetchAccount } from '../../../../../utils/api/fetch-account'
import { fetchFollowState, getPendingTxAddresses, isAddress, listOpAddListRecord } from '../../../../../utils'
import { DEFAULT_CHAIN, LIST_OP_LIMITS } from '../../../../../constants'
import { Address } from '../../../../../types'
import './ManualAdd.css'

const ManualAdd = () => {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { address: connectedAddress } = useAccount()
  const { addListOpsTransaction, selectedList, lists, pendingTxs, selectedChainId } = useTransactions()

  const handleAdd = async () => {
    if (!connectedAddress || isAdding) return

    setIsAdding(true)
    setError(null)

    try {
      const namesToSearch = search.split(/[,\s]+/).filter(Boolean)
      const pendingListOpAddresses = getPendingTxAddresses(pendingTxs)
      const failedNames: string[] = []
      const listOps = []

      for (const name of namesToSearch) {
        const isDirectAddress = isAddress(name)
        let address: Address | undefined
        try {
          address = isDirectAddress ? (name as Address) : (await fetchAccount(name))?.address
        } catch {
          failedNames.push(name)
          continue
        }

        if (!address) {
          setError(t('manualAdd.accountNotFound'))
          continue
        }

        if (pendingListOpAddresses.includes(address)) {
          setError(t('manualAdd.alreadyInCart'))
          continue
        }

        if (!isDirectAddress) {
          const followState = await fetchFollowState({
            lookupAddressOrName: address,
            connectedAddress,
            list: selectedList === 'new list' ? undefined : selectedList || lists?.primary_list,
            type: 'following',
          })

          if (followState?.state.follow) {
            setError(t('manualAdd.alreadyFollowing'))
            continue
          }
        }

        listOps.push(listOpAddListRecord(address))
      }

      const limit = LIST_OP_LIMITS[selectedChainId || DEFAULT_CHAIN.id]
      const chunkCount = Math.ceil(listOps.length / limit)
      for (let i = 0; i < chunkCount; i++) {
        addListOpsTransaction(listOps.slice(i * limit, (i + 1) * limit))
      }

      if (failedNames.length) setError(t('manualAdd.lookupFailed'))
      setSearch(failedNames.join(', '))
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="manual-add-outer-container">
      {error && <div className="manual-add-error">{error}</div>}
      <div className="manual-add-container">
        <input
          type="text"
          placeholder={t('search placeholder')}
          className="manual-add-input"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setError(null)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleAdd()
            }
          }}
        />
        <button className="manual-add-button" onClick={handleAdd}>
          {isAdding ? <div className="manual-add-loader" /> : t('manualAdd.add')}
        </button>
      </div>
    </div>
  )
}

export default ManualAdd
